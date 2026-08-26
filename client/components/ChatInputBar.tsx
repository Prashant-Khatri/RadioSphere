"use client";

import { useStationSocket } from "@/hooks/useStationSocket";
import { useAuthModalStore } from "@/store/useAuthModalStore";
import { useChatStore } from "@/store/useChatStore";
import { usePlayerStore } from "@/store/usePlayerStore";
import { useUser } from "@clerk/nextjs";
import React, { useState } from "react";

function ChatInputBar() {
    const [message, setMessage] = useState<string>("");
    const currentStation = usePlayerStore((state) => state.currentStation)
    if (!currentStation) return null;
    const isChatLoading = useChatStore((state) => state.isChatLoading)
    const { user, isSignedIn } = useUser();
    const stationId = currentStation?._id;
    const { sendMessage } = useStationSocket(stationId);
    const openAuthModal = useAuthModalStore((state) => state.openAuthModal)
    const handleSend = () => {
        if (!message.trim() || !user || !sendMessage) return;
        sendMessage({ message: message.trim() });
        setMessage("");
    };
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSend();
        }
    };
    if (!isSignedIn) {
        return (
            <button
                onClick={() => openAuthModal('signin')}
                className="w-full py-2.5 bg-gray-800/80 hover:bg-gray-800 text-gray-400 font-medium text-xs rounded-lg border border-dashed border-gray-700 text-center transition-colors"
            >
                🔒 Sign in to join the chat
            </button>
        );
    }
    return (
        <div className="flex items-center gap-2">
            <div className="relative flex-1">
                <input
                    disabled={isChatLoading}
                    placeholder={isChatLoading ? "Connecting chat..." : "Type a message..."}
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="w-full bg-slate-900/90 border border-slate-800 focus:border-sky-500/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none transition-all shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
                />
            </div>
            <button
                onClick={handleSend}
                disabled={isChatLoading || !message.trim()}
                className="flex items-center justify-center h-9 px-4 bg-sky-500 hover:bg-sky-400 active:scale-95 disabled:opacity-40 disabled:hover:bg-sky-500 disabled:active:scale-100 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-sky-500/20 shrink-0"
            >
                Send
            </button>
        </div>
    );
}

export default ChatInputBar;