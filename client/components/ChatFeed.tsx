"use client";

import { useChatStore } from "@/store/useChatStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import { useEffect, useRef } from "react";
import ChatInputBar from "./ChatInputBar";

function ChatFeed() {
  const currentStation = usePlayerStore((state) => state.currentStation)
  const messages = useChatStore((state) => state.messages)
  const listenerCount = useChatStore((state) => state.listenerCount)

  const chatContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  if (!currentStation) return null;

  return (
    <div className="flex flex-col h-full min-h-0 w-full bg-slate-950 overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800/80 bg-slate-900/40 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center justify-center w-6 h-6 rounded-md bg-sky-500/10 text-sky-400 shrink-0">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <span className="text-xs font-semibold text-slate-200 truncate">
            {currentStation?.name || "Live Station"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 shrink-0">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-500"></span>
          </span>
          <span className="text-[10px] font-mono font-semibold">
            {listenerCount ?? 0}
          </span>
        </div>
      </div>
      <div
        ref={chatContainerRef}
        className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3 custom-scrollbar"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-6">
            <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-base mb-2">
              🎙️
            </div>
            <p className="text-xs font-medium text-slate-300">Quiet room...</p>
            <p className="text-[10px] text-slate-500 mt-0.5 max-w-[180px]">
              Be the first to drop a note for fellow listeners!
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-sky-600 flex items-center justify-center text-white text-[9px] font-bold shrink-0">
                {msg.userName?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] font-medium text-slate-300 truncate">
                    {msg.userName || "User"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {msg.timestamp || "Now"}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 break-words">
                  {msg.message}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="p-2.5 border-t border-slate-800/80 bg-slate-950 shrink-0">
        <ChatInputBar />
      </div>
    </div>
  );
}

export default ChatFeed;