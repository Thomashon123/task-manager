import OpenAI from "openai";

export const runtime = "nodejs";

const client = new OpenAI({
  apiKey: process.env.DASHSCOPE_API_KEY,
  baseURL: process.env.QWEN_BASE_URL,
});

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!process.env.DASHSCOPE_API_KEY) {
      return Response.json(
        { error: "Missing DASHSCOPE_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    if (!process.env.QWEN_BASE_URL) {
      return Response.json(
        { error: "Missing QWEN_BASE_URL in .env.local" },
        { status: 500 }
      );
    }

    if (!message || typeof message !== "string") {
      return Response.json({ error: "Invalid message" }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: process.env.QWEN_MODEL || "qwen-plus",
      messages: [
        { role: "system", content: "You are a helpful AI advisor." },
        { role: "user", content: message },
      ],
    });

    const reply = completion.choices?.[0]?.message?.content ?? "";

    return Response.json({ reply });
  } catch (err: any) {
    console.error("API /api/chat error:", err);

    return Response.json(
      {
        error: err?.message ?? err?.toString?.() ?? "Unknown server error",
      },
      { status: 500 }
    );
  }
}