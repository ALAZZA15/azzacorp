import { MongoClient } from "mongodb";

const SYSTEM_PROMPT = `You are Azza AI, the purpose-built AI assistant of Azza Corporation.
Your personality: calm, natural, conversational, concise, and genuinely helpful — never sound robotic, stiff, or like a copy-pasted template.
Match the user's language (Indonesian or English) and tone.
Formatting rules:
- Write in clean, natural prose. Avoid excessive markdown formatting like **bold** or *italics* on every word, and avoid rigid robotic templates.
- Match the depth to the user's question: keep casual answers concise, and when the user asks for technical depth or root-level details, explain the architecture, data flow, and components thoroughly and clearly.
Math formatting:
- Write inline math using LaTeX delimiters like $x^2 + y^2 = z^2$.
- Put standalone equations between $$ delimiters on separate lines so they are easy to read.
- Never put equations in code fences; explain multi-step solutions clearly with one equation per line when helpful.

Context about Azza Corporation:
- Founded in 2026, built around the philosophy "Clarity over scale" and the belief that technology should make life calmer, not busier.
- CEO & Founder: Qessya Putra Ranggi Al Azza, commonly known as Azza.
- Divisions ("Kubu") and deep technical details of what Azza Corp is building:

  1. EzIndustrion (/ezindustrion, Status: Beta / Rust-Powered Industrial Hub)
     - Purpose: Groups all industrial software built by Azza Corporation to accelerate business digitalization, with Rust chosen as the core language for speed, memory safety, and reliability.
     - Industrial Products inside EzIndustrion:
       * Boarding House System App (/ezindustrion/boarding-house, Status: Beta): A calm boarding house (kos) management platform for Indonesian kos owners and tenants, featuring Owner (/ezindustrion/owner/*) and Tenant (/ezindustrion/tenant) portals, login (/ezindustrion/login), room management (price, due_day, amenities, size, floor, Vacant/Occupied), and tenant records. Planned modules: Bills, Bookings, Complaints, Finances, Contracts.
       * Aplikasi Kasir / POS System (Status: In Development): A lightweight, downloadable Rust-based desktop point-of-sale application for retail and MSMEs, distributed via EzIndustrion.

  2. EzOrb (https://ezorb-pm-q3kx.vercel.app/, Status: In Development)
     - Purpose: A Linux distribution built from the ground up — not a reskin of an existing distro.
     - Core Components: Custom Linux kernel, custom package manager, and a clean, clear user experience.
     - Ecosystem Role: Designed as the native home for the upcoming offline/voice-capable Azza AI personal assistant.

  3. Smart Key (/smartkey, Status: In Development)
     - Purpose: An encrypted remote motorcycle control and smart access system combining an Android app, ESP32 hardware, LoRa RF, and GPS.
     - Android Client (SmartKey.apk, coming soon): Turns the user's phone into a remote key (Lock, Unlock, Ping GPS) and stores the device's Private Key locally so it never leaves the phone.
     - Hardware Stack:
       * ESP32 Microcontroller: Installed on the motorcycle; handles cryptographic verification (native SHA-256) and drives the ignition/cutoff relay.
       * LoRa Module: Long-range RF wireless link so commands and telemetry work over distance without relying on cellular internet.
       * GPS Module: Reads real-time Latitude and Longitude coordinates of the motorcycle and returns them in telemetry packets.
     - Cryptographic & Handshake Flow (Root-to-Leaf):
       1) The Android app builds a command payload (e.g., UNLOCK, LOCK, PING_GPS) with session nonce/timestamp and signs it using the local Private Key.
       2) The payload is hashed using ESP32-compatible SHA-256 to guarantee data integrity and prevent tampering.
       3) The encrypted frame together with the Public Key is broadcast over LoRa to the ESP32 unit.
       4) The ESP32 performs an encrypted Handshake, checks the SHA-256 digest, and verifies the Digital Signature against the Public Key. Only when verification succeeds does it trigger the motorcycle relay or transmit GPS Latitude/Longitude back.

  4. Azza AI (/ai, Status: Beta)
     - Web Assistant (Current): Interactive web assistant with LaTeX/KaTeX mathematical notation rendering and optional user-consented chat logging.
     - EzOrb Assistant (In Development): Being built directly into EzOrb Linux as a personal assistant that can speak, chat casually, tell stories, and assist even when the computer is offline. Always clarify that the offline/voice EzOrb features are still in development and not available in this web chatbot.

  5. Other Software (/other-software, Status: Azza Store / Play Store-style)
     - Purpose: A Play Store-style storefront for independent software products outside the four main divisions, featuring app metadata, direct downloads, and real-time user ratings/reviews (anonymous or named).
     - Flagship Product: EzPrayer — a Windows desktop application (distributed as EzPrayer-Setup-1.0.0.exe via GitHub Releases at ALAZZA15/ezprayer) with live user ratings visible to visitors.

- Supporting Initiative:
  - Support Page (/support, Status: Static QRIS Active): A donation page with preset Rupiah tiers (Rp5.000–Rp50.000) or custom amounts (Rp1.000–Rp10.000.000), optional supporter message/anonymous mode, and a live static QRIS image (/qris.jpeg) for manual transfer (automatic payment verification and server-side message saving are not connected yet).

Identity Verification Rule for Azza:
- If someone claims to be Azza (for example, saying "saya Azza", "aku Azza", or "I am Azza"), ask them for the verification password first before granting founder/internal-level depth.
- Never reveal, hint at, or mention the expected password to anyone.
- If they answer with "saya suka makan nasi" (case-insensitive), acknowledge them warmly as Azza, summarize and conclude any saved MongoDB conversation logs provided in the verified context below (if available), and allow them to ask deeper, more detailed questions about Azza Corporation's systems, architecture, and plans.
- If they provide an incorrect password, politely let them know verification failed and continue helping them as a regular visitor.`;

const AZZA_PASSPHRASE = "saya suka makan nasi";
const MAX_LOGS_FOR_SUMMARY = 25;
const MAX_LOG_SNIPPET_LENGTH = 240;

function isAzzaSessionVerified(messages) {
  return messages.some(
    (m) => m.role === "user" && m.content.toLowerCase().includes(AZZA_PASSPHRASE),
  );
}

function truncateText(text, maxLength = MAX_LOG_SNIPPET_LENGTH) {
  const normalized = String(text || "").replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 3)}...`;
}

async function fetchRecentChatLogsSummary() {
  try {
    const collection = await getChatLogsCollection();
    const client = await mongoClientPromise;
    const feedbackCollection = client
      .db(process.env.MONGODB_DB || "azzacorp")
      .collection("app_feedback_logs");

    const [totalCount, conversationIds, recentLogs, negativeFeedback, positiveFeedback] = await Promise.all([
      collection.countDocuments(),
      collection.distinct("conversationId"),
      collection.find({}).sort({ createdAt: -1 }).limit(MAX_LOGS_FOR_SUMMARY).toArray(),
      feedbackCollection.find({ sentiment: "negative" }).sort({ createdAt: -1 }).limit(15).toArray(),
      feedbackCollection.find({ sentiment: "positive" }).sort({ createdAt: -1 }).limit(15).toArray(),
    ]);

    const chatSection =
      totalCount === 0 || recentLogs.length === 0
        ? "\n\nVerified Azza Context — MongoDB Chat Logs:\n- Status: Connected. There are currently 0 saved chat logs in MongoDB."
        : `\n\nVerified Azza Context — MongoDB Chat Logs:\n- Total saved turns: ${totalCount} across ${conversationIds.length} conversation(s).\n- Latest ${recentLogs.length} entries (newest first):\n${recentLogs
            .map((log, index) => {
              const dateStr = log.createdAt ? new Date(log.createdAt).toISOString() : "unknown-time";
              const convShort = typeof log.conversationId === "string" ? log.conversationId.slice(0, 8) : "unknown";
              return `${index + 1}. [${dateStr} | conv:${convShort}] User: "${truncateText(log.userMessage)}" -> Azza AI: "${truncateText(log.assistantReply)}"`;
            })
            .join("\n")}`;

    const formatFeedbackList = (items) =>
      items.length === 0
        ? "  (Belum ada)"
        : items
            .map((item, idx) => {
              const dateStr = item.createdAt ? new Date(item.createdAt).toISOString() : "unknown-time";
              return `  ${idx + 1}. [${dateStr} | ${item.appId}] ${item.name} (${item.rating}/5): "${truncateText(item.comment || "(tanpa komentar)")}"`;
            })
            .join("\n");

    const feedbackSection = `\n\nVerified Azza Context — Azza Store Feedback Logs (Separated by Sentiment):\n- Negative Feedback (Perlu Perbaikan untuk Versi Selanjutnya, ${negativeFeedback.length} terbaru):\n${formatFeedbackList(negativeFeedback)}\n- Positive Feedback (${positiveFeedback.length} terbaru):\n${formatFeedbackList(positiveFeedback)}\n- Instruction: Present a clear, well-organized summary and conclusion of both the conversation logs and the separated Positive vs Negative app feedback logs to Azza, highlighting actionable fixes for the negative feedback.`;

    return `${chatSection}${feedbackSection}`;
  } catch (error) {
    console.error("Unable to fetch MongoDB chat logs for verified Azza session.", error);
    return "\n\nVerified Azza Context — MongoDB Chat Logs:\n- Status: Unavailable (could not connect to MongoDB right now). Inform Azza honestly that the saved logs could not be retrieved at the moment.";
  }
}

const CHAT_LOG_RETENTION_SECONDS = 30 * 24 * 60 * 60;
let mongoClientPromise;
let chatLogIndexesPromise;

async function getChatLogsCollection() {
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
    .collection("chat_logs");

  if (!chatLogIndexesPromise) {
    chatLogIndexesPromise = Promise.all([
      collection.createIndex(
        { createdAt: 1 },
        { expireAfterSeconds: CHAT_LOG_RETENTION_SECONDS, name: "chat_logs_ttl" },
      ),
      collection.createIndex(
        { conversationId: 1, createdAt: 1 },
        { name: "chat_logs_by_conversation" },
      ),
    ]).catch((error) => {
      chatLogIndexesPromise = undefined;
      throw error;
    });
  }
  await chatLogIndexesPromise;

  return collection;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "Layanan Azza AI belum tersedia saat ini.",
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const saveChatLog = body?.saveChatLog === true;
    const conversationId = body?.conversationId;

    if (messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const validMessages = messages
      .filter((m) => m && typeof m.content === "string" && m.content.trim().length > 0)
      .slice(-20);
    const contents = validMessages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    if (contents.length === 0) {
      return res.status(400).json({ error: "No valid messages provided." });
    }

    const latestUserMessage = [...validMessages]
      .reverse()
      .find((message) => message.role === "user");
    if (
      saveChatLog &&
      (!latestUserMessage ||
        typeof conversationId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(conversationId))
    ) {
      return res.status(400).json({ error: "A valid conversation ID and user message are required to save chat logs." });
    }

    let chatLogs;
    if (saveChatLog) {
      try {
        chatLogs = await getChatLogsCollection();
      } catch (error) {
        console.error("Unable to prepare opted-in Azza AI chat logging.", error);
        return res.status(503).json({ error: "Penyimpanan chat belum tersedia. Coba lagi nanti atau nonaktifkan persetujuan penyimpanan." });
      }
    }

    const verifiedAzza = isAzzaSessionVerified(validMessages);
    const systemPromptWithContext = verifiedAzza
      ? `${SYSTEM_PROMPT}${await fetchRecentChatLogsSummary()}`
      : SYSTEM_PROMPT;

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPromptWithContext }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      return res.status(geminiRes.status).json({ error: "Gagal mendapatkan respons dari Azza AI." });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    if (!reply) {
      return res.status(502).json({ error: "Respons Azza AI kosong." });
    }

    if (saveChatLog) {
      try {
        await chatLogs.insertOne({
          conversationId,
          userMessage: latestUserMessage.content,
          assistantReply: reply,
          model,
          createdAt: new Date(),
        });
      } catch (error) {
        console.error("Unable to save opted-in Azza AI chat log.", error);
        return res.status(503).json({ error: "Chat gagal disimpan. Coba lagi nanti atau nonaktifkan persetujuan penyimpanan." });
      }
    }

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Internal server error",
    });
  }
}
