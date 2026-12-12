export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { messages, language = "کوردی", model = "meta/muse-ember-1.1:free" } = req.body || {};
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "Missing OPENROUTER_API_KEY" });
    }

    const formattedMessages = [
      {
        role: "system",
        content: `You are KURD AI. Reply clearly and helpfully in ${language}.`
      },
      ...(Array.isArray(messages) ? messages : []).map((m) => ({
        role: m.from === "user" ? "user" : "assistant",
        content: String(m.text || "")
      }))
    ];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/365rega-cmd/KURD-AI",
        "X-Title": "KURD AI"
      },
      body: JSON.stringify({
        model,
        messages: formattedMessages
      })
    });

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || "هیچ وەڵامێک نەهاتەوە.";

    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
}
