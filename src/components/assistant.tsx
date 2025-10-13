"use client";

import { RuntimeProvider } from "@/components/assistant-ui/runtime-provider";
import { Thread } from "@/components/assistant-ui/thread";
import { ThreadList } from "@/components/assistant-ui/thread-list";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { PanelLeft } from "lucide-react";
import dynamic from "next/dynamic";

const ThemeButton = dynamic(() => import("@/lib/theme/theme-button"), {
  ssr: false,
  loading: () => <div className="w-6 h-6" />,
});

export const Assistant = () => {
  return (
    <RuntimeProvider>
      <SidebarProvider>
        <Sidebar>
          {/* <SidebarHeader className="h-16 border-b flex items-center justify-start px-4">
            <h2 className="text-lg font-semibold leading-none">Conversations</h2>
          </SidebarHeader> */}
          <SidebarContent className="px-2 py-4">
            <ThreadList />
          </SidebarContent>
        </Sidebar>
        
        <SidebarInset className="h-screen flex flex-col">
          {/* Header */}
          <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
            <SidebarTrigger className="-ml-1">
              <PanelLeft className="h-4 w-4" />
              <span className="sr-only">Toggle sidebar</span>
            </SidebarTrigger>
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="text-lg font-semibold leading-none">EPRC Guide</h1>
            <div className="ml-auto">
              <ThemeButton />
            </div>
          </header>
          
          {/* Main Chat Thread */}
          <main className="flex-1 min-h-0 h-0">
            <Thread />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </RuntimeProvider>
  );
};
