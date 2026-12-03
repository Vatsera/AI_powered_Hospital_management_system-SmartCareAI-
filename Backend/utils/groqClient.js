import Groq from "groq-sdk";

// Override these in config.env if Groq retires/renames a model.
export const GROQ_TEXT_MODEL =
  process.env.GROQ_MODEL || "openai/gpt-oss-120b";
export const GROQ_VISION_MODEL =
  process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";

let client;
export const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) return null;
  if (!client) client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return client;
};

export const stripJsonFences = (text) => {
  const trimmed = (text || "").trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1] : trimmed;
};

// Sends a chat request in JSON mode and returns the raw text reply.
export const groqJsonChat = async ({ model, system, userContent }) => {
  const groq = getGroqClient();
  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: userContent },
    ],
  });
  return completion.choices?.[0]?.message?.content || "";
};
