"use client";

import { AssistantCloud, AssistantRuntimeProvider } from "@assistant-ui/react";
import { useChatRuntime } from "@assistant-ui/react-ai-sdk";
import React from "react";

const cloud = new AssistantCloud({
  baseUrl: process.env.NEXT_PUBLIC_ASSISTANT_BASE_URL!,
  anonymous: true,
});

interface RuntimeProviderProps {
  children: React.ReactNode;
}

export function RuntimeProvider({ children }: RuntimeProviderProps) {
  const runtime = useChatRuntime({
    api: "/api/chat",
    cloud,
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}
