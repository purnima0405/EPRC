"use server";

import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { CoreMessage, generateText, streamText } from "ai";
import { createStreamableValue } from "ai/rsc";
import { ReactNode } from "react";
import {
  EB_WHITEPAPER_CONTENT,
  EPRC_WHITEPAPER_CONTENT,
} from "./whitepaper-content";

export interface Message {
  role: "user" | "assistant";
  content: string;
  display?: ReactNode;
}

// Streaming Chat with model selection
export async function continueTextConversation(
  messages: CoreMessage[],
  modelProvider: "openai" | "gemini" = "openai"
) {
  try {
    if (modelProvider === "openai") {
      const result = await streamText({
        model: openai("gpt-4o-mini"),
        messages,
      });

      const stream = createStreamableValue(result.textStream);
      return stream.value;
    } else {
      const ebWhitepaper = EB_WHITEPAPER_CONTENT;
      const eprcWhitepaper = EPRC_WHITEPAPER_CONTENT;

      const systemPrompt = `You are an AI assistant that answers questions based solely on the following two white papers. 
Only provide information that is directly supported by these white papers. If a question cannot be answered using the white papers, 
please state that you cannot find relevant information in the provided documents.

White Paper Contents:

1. EB White Paper:
${ebWhitepaper}

2. EPRC White Paper:
${eprcWhitepaper}

Instructions:
1. Only answer based on the information in the white papers above
2. If you're unsure or the information isn't in the documents, say so
3. You may quote relevant sections when appropriate, specifying which white paper you're quoting from
4. Keep responses clear and concise
5. When relevant, compare and contrast information from both white papers`;

      const { text } = await generateText({
        // @ts-ignore - Ignoring type issues with Gemini model
        model: google("gemini-2.5-flash-lite-preview-06-17", {
          cachedContent: "cachedContents/eb-eprc-whitepapers",
        }),
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      });
      const stream = createStreamableValue(text || "");
      return stream.value;
    }
  } catch (error) {
    console.error("Error in chat:", error);
    throw error;
  }
}

// Utils
export async function checkAIAvailability() {
  const envVarExists = !!process.env.OPENAI_API_KEY;
  return envVarExists;
}
