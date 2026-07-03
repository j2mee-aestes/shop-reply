import OpenAI from "openai";
import { buildMockReply, buildReplyPrompt, detectIntent } from "@/lib/ai/prompts";
import type { BookingRule, Service, Shop } from "@/types/domain";

export async function generateReply(input: {
  shop: Shop;
  services: Service[];
  bookingRule: BookingRule | null;
  customerMessage: string;
  tone: string;
  extraNote: string;
}) {
  const mode = process.env.AI_MODE ?? "mock";
  const intent = detectIntent(input.customerMessage);

  if (mode !== "openai" || !process.env.OPENAI_API_KEY) {
    return {
      reply: buildMockReply(input),
      intent,
      model: "mock-local",
      tokenUsage: 0
    };
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "너는 답장비서다. 예약제 1인샵의 고객 응대 답변을 안전하고 자연스럽게 작성한다."
      },
      {
        role: "user",
        content: buildReplyPrompt(input)
      }
    ],
    temperature: 0.4
  });

  return {
    reply: completion.choices[0]?.message.content?.trim() || buildMockReply(input),
    intent,
    model: completion.model,
    tokenUsage: completion.usage?.total_tokens ?? 0
  };
}
