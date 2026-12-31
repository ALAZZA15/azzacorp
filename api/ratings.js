import { MongoClient } from "mongodb";

const ALLOWED_APPS = new Set(["ezprayer"]);
let mongoClientPromise;
let indexesPromise;

async function getCollections() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI belum dikonfigurasi.");
  }

  if (!mongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    mongoClientPromise = client.connect().catch((error) => {
      mongoClientPromise = undefined;
      throw error;
    });
  }

  const client = await mongoClientPromise;
  const db = client.db(process.env.MONGODB_DB || "azzacorp");
  const ratingsCollection = db.collection("app_ratings");
  const feedbackLogsCollection = db.collection("app_feedback_logs");

  if (!indexesPromise) {
    indexesPromise = Promise.all([
      ratingsCollection.createIndex({ appId: 1, createdAt: -1 }, { name: "app_ratings_lookup" }),
      feedbackLogsCollection.createIndex(
        { sentiment: 1, appId: 1, createdAt: -1 },
        { name: "app_feedback_logs_sentiment" },
      ),
    ]).catch((error) => {
      indexesPromise = undefined;
      throw error;
    });
  }
  await indexesPromise;

  return { ratingsCollection, feedbackLogsCollection };
}

function buildFallbackResponse(appId, name, rating, comment) {
  const hasNegativeWords =
    /\b(jelek|buruk|error|bug|crash|lemot|lambat|rusak|gagal|kecewa|parah|susah)\b/i.test(comment);
  const sentiment = rating <= 3 || hasNegativeWords ? "negative" : "positive";
  const displayName = name || "kak";

  const aiReply =
    sentiment === "positive"
      ? `Terima kasih ${displayName} sudah memberikan rating ${rating}/5 untuk ${appId}! Masukan positifmu sangat berarti bagi pengembangan Azza Corp.`
      : `Terima kasih ${displayName} atas masukan jujurnya (${rating}/5). Catatan ini sudah kami rekam untuk bahan perbaikan ${appId} di versi berikutnya.`;

  return { sentiment, aiReply };
}

async function generateAiReviewResponse({ appId, name, rating, comment }) {
  const fallback = buildFallbackResponse(appId, name, rating, comment);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fallback;
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const prompt = `Kamu adalah Azza AI, asisten resmi Azza Corporation di Azza Store.
Seseorang baru saja memberi rating untuk aplikasi "${appId}":
- Nama: ${name || "Anonim"}
- Bintang: ${rating}/5
- Komentar: ${comment ? `"${comment}"` : "(tidak ada komentar)"}

Tugasmu:
1. Tentukan sentimen ulasan ini: "positive" atau "negative" (jika bintang <= 3 atau komentar berisi keluhan/kritik/bug/ketidakpuasan, klasifikasikan sebagai "negative").
2. Tulis balasan singkat (1-3 kalimat, bahasa Indonesia yang ramah, tenang, dan profesional) untuk menanggapi ulasan tersebut. Jika positif, ucapkan terima kasih. Jika negatif, akui keluhannya dengan empati dan sampaikan bahwa catatan ini akan dipakai untuk peningkatan di versi selanjutnya.

Balas HANYA dengan JSON valid tanpa markdown code fence:
{"sentiment":"positive"|"negative","reply":"..."}`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 256,
        },
      }),
    });

    if (!res.ok) {
      return fallback;
    }

    const data = await res.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return fallback;
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const sentiment =
      parsed.sentiment === "negative" || parsed.sentiment === "positive"
        ? parsed.sentiment
        : fallback.sentiment;
    const aiReply =
      typeof parsed.reply === "string" && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : fallback.aiReply;

    return { sentiment, aiReply };
  } catch (error) {
    console.error("Failed to generate AI reply for rating:", error);
    return fallback;
  }
}

async function getSummaryForApp(ratingsCollection, appId) {
  const [stats] = await ratingsCollection
    .aggregate([
      { $match: { appId } },
      {
        $group: {
          _id: "$appId",
          averageRating: { $avg: "$rating" },
          totalRatings: { $sum: 1 },
        },
      },
    ])
    .toArray();

  const reviews = await ratingsCollection
    .find(
      { appId },
      {
        projection: {
          _id: 0,
          appId: 1,
          name: 1,
          rating: 1,
          comment: 1,
          sentiment: 1,
          aiReply: 1,
          createdAt: 1,
        },
      },
    )
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();

  return {
    appId,
    averageRating: stats ? Number(stats.averageRating.toFixed(1)) : 0,
    totalRatings: stats ? stats.totalRatings : 0,
    reviews,
  };
}

export default async function handler(req, res) {
  const appId = String(req.query?.appId || req.body?.appId || "ezprayer").toLowerCase();
  if (!ALLOWED_APPS.has(appId)) {
    return res.status(400).json({ error: "Aplikasi tidak dikenal." });
  }

  if (req.method === "GET") {
    try {
      const { ratingsCollection } = await getCollections();
      const summary = await getSummaryForApp(ratingsCollection, appId);
      return res.status(200).json(summary);
    } catch (error) {
      console.error("Failed to fetch app ratings:", error);
      return res.status(200).json({
        appId,
        averageRating: 0,
        totalRatings: 0,
        reviews: [],
        unavailable: true,
      });
    }
  }

  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const rating = Number(body?.rating);
      const rawName = typeof body?.name === "string" ? body.name.trim() : "";
      const rawComment = typeof body?.comment === "string" ? body.comment.trim() : "";

      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Rating harus berupa angka 1 sampai 5." });
      }
      if (rawName.length > 40) {
        return res.status(400).json({ error: "Nama maksimal 40 karakter." });
      }
      if (rawComment.length > 300) {
        return res.status(400).json({ error: "Ulasan maksimal 300 karakter." });
      }

      const reviewerName = rawName || "Anonim";
      const { sentiment, aiReply } = await generateAiReviewResponse({
        appId,
        name: reviewerName,
        rating,
        comment: rawComment,
      });

      const createdAt = new Date();
      const { ratingsCollection, feedbackLogsCollection } = await getCollections();

      await Promise.all([
        ratingsCollection.insertOne({
          appId,
          name: reviewerName,
          rating,
          comment: rawComment,
          sentiment,
          aiReply,
          createdAt,
        }),
        feedbackLogsCollection.insertOne({
          appId,
          name: reviewerName,
          rating,
          comment: rawComment,
          sentiment,
          aiReply,
          createdAt,
        }),
      ]);

      const summary = await getSummaryForApp(ratingsCollection, appId);
      return res.status(201).json(summary);
    } catch (error) {
      console.error("Failed to save app rating:", error);
      return res.status(503).json({
        error: "Gagal menyimpan rating. Coba lagi nanti.",
      });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed" });
}
