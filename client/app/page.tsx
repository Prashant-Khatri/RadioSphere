'use client'
import GlobePicker from "../components/GlobePicker";
import { usePlayerStore } from "@/store/usePlayerStore";
import { useGlobeStore } from "@/store/useGlobeStore";
import SideBar from "@/components/SideBar";
import ChatFeed from "@/components/ChatFeed";
import Navbar from "@/components/Navbar";
import { MessageSquare, Radio, X } from "lucide-react";
import { useAiContextStore } from "@/store/useAiContextStore";
import AIContextButton from "@/components/AIContextButton";

export default function Home() {
  const stations = useGlobeStore((state) => state.stations)
  const isMobileChatOpen = useGlobeStore((state) => state.isMobileChatOpen)
  const isMobileSidebarOpen = useGlobeStore((state) => state.isMobileSidebarOpen)
  const isChatMinimized = useGlobeStore((state) => state.isChatMinimized)
  const setIsMobileChatOpen = useGlobeStore((state) => state.setIsMobileChatOpen)
  const setIsMobileSidebarOpen = useGlobeStore((state) => state.setIsMobileSidebarOpen)
  const setIsChatMinimized = useGlobeStore((state) => state.setIsChatMinimized)
  const currentStation = usePlayerStore((state) => state.currentStation)
  const showAIContextButton = useAiContextStore((state) => state.showAIContextButton)
  const isLoading = usePlayerStore((state) => state.isLoading)
  const error = usePlayerStore((state) => state.error)
  const isChatVisible = Boolean(currentStation && !isLoading && !error)
  return (
    <main className="h-screen w-full bg-slate-950 text-slate-100 flex flex-col overflow-hidden relative">
      <header className="flex-shrink-0 z-20">
        <Navbar />
      </header>
      <div className="flex-1 w-full max-w-[1600px] mx-auto px-4 py-2 md:px-6 overflow-hidden flex flex-col justify-start relative">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch h-full overflow-hidden">
          <section className="col-span-1 xl:col-span-9 h-full relative transition-all duration-300">
            <div className="relative w-full h-full bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
              <GlobePicker />
              {isChatVisible && (
                <div
                  className={`hidden xl:flex flex-col absolute left-4 top-4 z-40 bg-slate-950/90 backdrop-blur-md border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ease-in-out ${isChatMinimized
                      ? "w-11 h-11 border-none bg-transparent shadow-none"
                      : "w-[340px] h-[460px] max-h-[calc(100vh-180px)]"
                    }`}
                >
                  <div
                    className={`flex items-center justify-between shrink-0 ${isChatMinimized
                        ? "p-0 bg-transparent border-none"
                        : "px-3.5 py-2.5 bg-slate-950/90 border-b border-slate-800/80"
                      }`}
                  >
                    {!isChatMinimized && (
                      <span className="font-semibold text-xs flex items-center gap-2 text-slate-200">
                        <MessageSquare size={16} className="text-sky-400" />
                        Live Chat
                      </span>
                    )}
                    <button
                      onClick={() => setIsChatMinimized(!isChatMinimized)}
                      className={`pointer-events-auto transition-all active:scale-95 flex items-center justify-center ${isChatMinimized
                          ? "w-11 h-11 bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-xl shadow-2xl"
                          : "p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                        }`}
                      title={isChatMinimized ? "Expand Chat" : "Minimize Chat"}
                    >
                      {isChatMinimized ? (
                        <MessageSquare size={18} className="fill-slate-950" />
                      ) : (
                        <X size={18} />
                      )}
                    </button>
                  </div>
                  {!isChatMinimized && (
                    <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                      <ChatFeed />
                    </div>
                  )}
                </div>
              )}

              {showAIContextButton && currentStation && currentStation.url && (
                <div className="hidden xl:block absolute left-4 bottom-24 z-30 pointer-events-auto">
                  <AIContextButton stationUrl={currentStation.url} />
                </div>
              )}
            </div>
          </section>

          <aside className="hidden xl:flex xl:col-span-3 h-full w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 overflow-hidden shadow-2xl backdrop-blur-md flex-col">
            <SideBar />
          </aside>
        </div>
      </div>

      <div className="xl:hidden fixed bottom-20 left-4 right-4 flex justify-between items-center gap-2 z-30 pointer-events-none">
        {isChatVisible ? (
          <button
            onClick={() => {
              setIsMobileChatOpen(true);
              setIsMobileSidebarOpen(false);
            }}
            className="pointer-events-auto bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-sm transition-transform active:scale-95"
          >
            <MessageSquare size={18} />
            <span>Chat</span>
          </button>
        ) : (
          <div />
        )}

        {showAIContextButton && currentStation && currentStation.url && (
          <div className="pointer-events-auto">
            <AIContextButton stationUrl={currentStation.url} />
          </div>
        )}

        <button
          onClick={() => {
            setIsMobileSidebarOpen(true);
            setIsMobileChatOpen(false);
          }}
          className="pointer-events-auto bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-sm transition-transform active:scale-95"
        >
          <Radio size={18} className="text-sky-400" />
          <span>Stations ({stations.length})</span>
        </button>
      </div>

      {isChatVisible && (
        <div
          className={`xl:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm transition-opacity duration-300 ${isMobileChatOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
            }`}
          onClick={() => setIsMobileChatOpen(false)}
        >
          <div
            className={`fixed inset-y-0 left-0 w-[85%] max-w-[360px] bg-slate-950 border-r border-slate-800 shadow-2xl transition-transform duration-300 transform flex flex-col pb-20 ${isMobileChatOpen ? "translate-x-0" : "-translate-x-full"
              }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3.5 border-b border-slate-800 shrink-0 bg-slate-900/50">
              <span className="font-semibold text-xs sm:text-sm flex items-center gap-2 text-slate-100">
                <MessageSquare size={16} className="text-sky-400" /> Live Chat
              </span>
              <button
                onClick={() => setIsMobileChatOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
              <ChatFeed />
            </div>
          </div>
        </div>
      )}

      <div
        className={`xl:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm transition-opacity duration-300 ${isMobileSidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
          }`}
        onClick={() => setIsMobileSidebarOpen(false)}
      >
        <div
          className={`fixed inset-y-0 right-0 w-[85%] max-w-[380px] bg-slate-900 border-l border-slate-800 shadow-2xl transition-transform duration-300 transform flex flex-col ${isMobileSidebarOpen ? "translate-x-0" : "translate-x-full"
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b border-slate-800">
            <span className="font-semibold text-sm flex items-center gap-2">
              <Radio size={16} className="text-sky-400" /> Radio Stations
            </span>
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <SideBar />
          </div>
        </div>
      </div>
    </main>
  );
}