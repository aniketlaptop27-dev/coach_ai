const MAX_PROMPT_CHARS = 4000;
const MAX_INSTRUCTION_CHARS = 500;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "The AI service is not configured." });
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const systemInstruction =
    typeof body.systemInstruction === "string" && body.systemInstruction.trim()
      ? body.systemInstruction.trim()
      : "You are a helpful assistant.";

  if (!prompt) {
    return res.status(400).json({ error: "Please enter some text first." });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return res.status(400).json({
      error: `Text is too long. Please keep it under ${MAX_PROMPT_CHARS} characters.`,
    });
  }
  if (systemInstruction.length > MAX_INSTRUCTION_CHARS) {
    return res.status(400).json({ error: "Instruction is too long." });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      // Log only the status, never the user's text or the model's answer.
      console.error("Groq request failed with status", response.status);
      const message =
        response.status === 429
          ? "The AI service is busy right now. Please try again in a minute."
          : "The AI service could not answer right now. Please try again.";
      return res.status(502).json({ error: message });
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || "";

    if (!text) {
      return res.status(502).json({ error: "The AI returned an empty answer. Please try again." });
    }

    return res.status(200).json({ text });
  } catch (error) {
    console.error("Groq request error:", error.message);
    return res.status(500).json({ error: "The AI request failed. Please try again." });
  }
}
