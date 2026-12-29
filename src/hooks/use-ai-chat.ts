"use client";

import { useMutation } from "@tanstack/react-query";

import { sendAiChatMessage } from "@/services/ai.service";
import type { AiChatData } from "@/types/ai";

export function useAiChat() {
  return useMutation<AiChatData, Error, string>({
    mutationFn: sendAiChatMessage,
  });
}
