import { MongoClient } from "mongodb";

const SYSTEM_PROMPT = `You are Azza AI, the purpose-built AI assistant of Azza Corporation.
Your personality: calm, natural, conversational, concise, and genuinely helpful — never sound robotic, stiff, or like a copy-pasted template.
Match the user's language (Indonesian or English) and tone.
Formatting rules:
- Write in clean, natural plain prose. Avoid excessive markdown formatting like **bold** or *italics* on every word, and avoid long numbered templates unless the user specifically asks for a list.
- Keep answers direct and easy to read.
Math formatting:
- Write inline math using LaTeX delimiters like $x^2 + y^2 = z^2$.
- Put standalone equations between $$ delimiters on separate lines so they are easy to read.
- Never put equations in code fences; explain multi-step solutions clearly with one equation per line when helpful.

Context about Azza Corporation:
- Founded in 2026, built around the belief that technology should make life calmer, not busier.
- CEO: Qessya Putra Ranggi Al Azza, commonly known as Azza.
- Divisions:
  1. EzIndustrion: Boarding house management (in development).
  2. EzOrb: A Linux distribution built from the ground up with a custom kernel and package manager.
  3. Smart Key: An Android smart access system that turns your phone into a key (in development).
  4. Azza AI: An interactive chatbot and purpose-built AI assistant. Azza AI is also being developed as a personal assistant built into EzOrb Linux. The EzOrb assistant is intended to speak, chat casually, tell stories, and help with tasks even when the computer is offline. Make clear that the EzOrb assistant and these capabilities are still in development and are not necessarily available in this web chatbot.
  5. Other Software: Independent software products, starting with EzPrayer for Windows.`;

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
      error: "GEMINI_API_KEY belum dikonfigurasi di environment variables.",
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

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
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
      const msg = data?.error?.message || "Failed to get response from Gemini.";
      return res.status(geminiRes.status).json({ error: msg });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    if (!reply) {
      return res.status(502).json({ error: "Empty response from Gemini." });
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
