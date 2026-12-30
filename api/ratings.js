import { MongoClient } from "mongodb";

const ALLOWED_APPS = new Set(["ezprayer"]);
let mongoClientPromise;

async function getRatingsCollection() {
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
  const collection = client
    .db(process.env.MONGODB_DB || "azzacorp")
    .collection("app_ratings");

  await collection.createIndex({ appId: 1, createdAt: -1 }, { name: "app_ratings_lookup" });
  return collection;
}

async function getSummaryForApp(collection, appId) {
  const [stats] = await collection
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

  const reviews = await collection
    .find({ appId }, { projection: { _id: 0, appId: 1, name: 1, rating: 1, comment: 1, createdAt: 1 } })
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
      const collection = await getRatingsCollection();
      const summary = await getSummaryForApp(collection, appId);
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

      const collection = await getRatingsCollection();
      await collection.insertOne({
        appId,
        name: rawName || "Anonim",
        rating,
        comment: rawComment,
        createdAt: new Date(),
      });

      const summary = await getSummaryForApp(collection, appId);
      return res.status(201).json(summary);
    } catch (error) {
      console.error("Failed to save app rating:", error);
      return res.status(503).json({
        error: "Gagal menyimpan rating ke MongoDB. Coba lagi nanti.",
      });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed" });
}
