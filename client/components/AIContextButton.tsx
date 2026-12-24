"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Music,
  Newspaper,
  Megaphone,
  Radio,
} from "lucide-react";
import { useAiContextStore } from "@/store/useAiContextStore";
import { useAuthModalStore } from "@/store/useAuthModalStore";

const MAX_SECONDS = 30;

function formatTime(sec: number) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function AIContextButton({ stationUrl }: { stationUrl: string }) {
  const showAIContextButton = useAiContextStore((state) => state.showAIContextButton);
  const clicked = useAiContextStore((state) => state.clicked);
  const analysingContext = useAiContextStore((state) => state.analysingContext);
  const showContextResponse = useAiContextStore((state) => state.showContextResponse);
  const context = useAiContextStore((state) => state.context);
  const send = useAiContextStore((state) => state.send);
  const cancel = useAiContextStore((state) => state.cancel);
  const start = useAiContextStore((state) => state.start);
  const closeContextResponseDialog = useAiContextStore((state) => state.closeContextResponseDialog);

  const runAfterAuth = useAuthModalStore((state) => state.runAfterAuth);
  const { isSignedIn, getToken } = useAuth();

  const [elapsed, setElapsed] = useState(0);
  const hasAutoSentRef = useRef(false);

  const handleStart = async () => {
    if (!stationUrl) return;
    const token = await getToken();
    await start(token, stationUrl);
  };

  const handleCancel = async () => {
    const token = await getToken();
    await cancel(token);
  }

  const handleSend = async () => {
    if (hasAutoSentRef.current) return;
    hasAutoSentRef.current = true;
    const token = await getToken();
    await send(token);
  }

  useEffect(() => {
    if (!clicked) {
      setElapsed(0);
      hasAutoSentRef.current = false;
      return;
    }

    const interval = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= MAX_SECONDS) {
          clearInterval(interval);
          return MAX_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [clicked]);

  useEffect(() => {
    if (clicked && elapsed >= MAX_SECONDS && !hasAutoSentRef.current) {
      handleSend();
    }
  }, [clicked, elapsed]);

  const isOverlayOpen =
    clicked || analysingContext || (showContextResponse && Boolean(context));

  if (!showAIContextButton && !isOverlayOpen) {
    return null;
  }

  return (
    <>
      {showAIContextButton && !isOverlayOpen && (
        <button
          onClick={() => runAfterAuth(isSignedIn, handleStart)}
          className="bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-sm transition-transform active:scale-95"
        >
          <Sparkles size={18} className="text-sky-400" />
          <span>AI Info</span>
        </button>
      )}
      {isOverlayOpen && (
        <div
          className="fixed inset-0 z-999 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md transition-opacity duration-200"
          onClick={() => {
            if (showContextResponse) closeContextResponseDialog();
          }}
        >
          {clicked && (
            <div
              className="flex w-full max-w-sm flex-col items-center gap-5 rounded-3xl border border-white/15 bg-zinc-900/95 p-7 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-indigo-400">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                <span>Listening to live radio</span>
              </div>

              <div className="flex h-14 items-center gap-1.5">
                {[35, 65, 95, 100, 80, 50, 90, 60, 40].map((height, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-indigo-400 animate-pulse"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${i * 100}ms`,
                      animationDuration: "850ms",
                    }}
                  />
                ))}
              </div>

              <div className="font-mono text-2xl font-semibold tabular-nums tracking-wider text-zinc-100">
                {formatTime(elapsed)}
                <span className="text-sm font-normal text-zinc-500"> / 00:30</span>
              </div>

              <div className="flex w-full items-center gap-3 pt-1">
                <button
                  onClick={() => runAfterAuth(isSignedIn, handleCancel)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-800 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-red-500/20 hover:text-red-400"
                >
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
                <button
                  onClick={() => runAfterAuth(isSignedIn, handleSend)}
                  disabled={elapsed < 5}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}

          {analysingContext && !clicked && (
            <div
              className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl border border-indigo-500/30 bg-zinc-900/95 p-8 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Loader2 className="h-10 w-10 animate-spin text-indigo-400" />
              <div className="text-center">
                <p className="text-base font-medium text-zinc-100">
                  Analyzing audio...
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Identifying track, language, or context
                </p>
              </div>
            </div>
          )}

          {showContextResponse && context && (
            <div
              className="relative w-full max-w-sm rounded-3xl border border-white/15 bg-zinc-900/95 p-6 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeContextResponseDialog}
                className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-400">
                {context.type === "song" && <Music className="h-4 w-4" />}
                {context.type === "news_talk" && (
                  <Newspaper className="h-4 w-4" />
                )}
                {context.type === "ad" && <Megaphone className="h-4 w-4" />}
                {(context.type === "instrumental" ||
                  context.type === "unclear") && <Radio className="h-4 w-4" />}
                <span>{context.type.replace("_", " / ")}</span>
                {context.language && context.language !== "Unknown" && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {context.language}
                  </span>
                )}
              </div>

              {context.type === "song" && context.name ? (
                <div>
                  <h3 className="text-xl font-semibold leading-snug">
                    {context.name}
                  </h3>
                  {context.artist && (
                    <p className="mt-1 text-sm text-zinc-400">
                      {context.artist}
                    </p>
                  )}
                </div>
              ) : context.summary ? (
                <p className="text-sm leading-relaxed text-zinc-200">
                  {context.summary}
                </p>
              ) : (
                <p className="text-sm leading-relaxed text-zinc-300">
                  {context.status_note ||
                    "Could not clearly identify this audio clip."}
                </p>
              )}

              <button
                onClick={closeContextResponseDialog}
                className="mt-6 w-full rounded-xl bg-white/10 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default AIContextButton;