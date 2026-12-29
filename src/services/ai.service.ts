import { apiFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { AiChatData, AiChatRequest } from "@/types/ai";

const AI_CHAT_TIMEOUT_MS = 60_000;

export async function sendAiChatMessage(message: string): Promise<AiChatData> {
  const normalizedMessage = message.trim();
  const body: AiChatRequest = { message: normalizedMessage };
  const response = await apiFetch<ApiResponse<AiChatData>>("/ai/chat", {
    method: "POST",
    body,
    timeoutMs: AI_CHAT_TIMEOUT_MS,
  });

  const data = response?.data;

  if (
    !data ||
    typeof data.reply !== "string" ||
    !data.reply.trim() ||
    typeof data.disclaimer !== "string" ||
    !data.disclaimer.trim()
  ) {
    throw new Error(
      "The AI assistant returned an incomplete response. Please try again."
    );
  }

  return {
    conversationId:
      typeof data.conversationId === "string" ? data.conversationId : null,
    reply: data.reply.trim(),
    suggestedDepartment: data.suggestedDepartment ?? null,
    recommendedDoctors: Array.isArray(data.recommendedDoctors)
      ? data.recommendedDoctors
      : [],
    recommendedSlots: Array.isArray(data.recommendedSlots)
      ? data.recommendedSlots
      : [],
    disclaimer: data.disclaimer.trim(),
  };
}
