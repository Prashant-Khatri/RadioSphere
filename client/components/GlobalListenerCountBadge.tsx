"use client";

import { useGlobalListenerCountSocket } from "@/hooks/useGlobalListenerSocket";
import { useGlobalListenerCountStore } from "@/store/useGlobalListenerCountStore";

export function GlobalListenerCountBadge() {
  useGlobalListenerCountSocket();
  const globalCount = useGlobalListenerCountStore((state) => state.globalListenerCount);

  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-full shadow-lg shadow-emerald-500/5">
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
      </span>
      <p className="text-xs font-medium text-slate-300">
        <span className="font-bold text-slate-100">{globalCount}</span>{" "}
        {globalCount === 1 ? "listener" : "listeners"} tuning in
      </p>
    </div>
  );
}