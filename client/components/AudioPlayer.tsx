'use client'
import { usePlayerStore } from "@/store/usePlayerStore"
import { Loader2, Pause, Play, Volume2, VolumeX } from "lucide-react"

function AudioPlayer() {
    const currentStation = usePlayerStore((state) => state.currentStation)
    const isPlaying = usePlayerStore((state) => state.isPlaying)
    const isLoading = usePlayerStore((state) => state.isLoading)
    const error = usePlayerStore((state) => state.error)
    const isMuted = usePlayerStore((state) => state.isMuted)
    const volume = usePlayerStore((state) => state.volume)
    const setVolume = usePlayerStore((state) => state.setVolume)
    const toggleMute = usePlayerStore((state) => state.toggleMute)
    const togglePlay = usePlayerStore((state) => state.togglePlay)
    if (!currentStation) return
    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-md border-t border-slate-800/80 text-white px-3 py-2 sm:px-6 flex items-center justify-between shadow-2xl h-14">
            <div className="flex items-center gap-2.5 w-1/2 sm:w-1/3 min-w-0">
                {currentStation.favicon ? (
                    <img
                        src={currentStation.favicon}
                        alt={currentStation.name}
                        className="w-8 h-8 rounded-md bg-slate-800 object-contain shrink-0 border border-slate-700/60"
                        onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = "none";
                        }}
                    />
                ) : (
                    <div className="w-8 h-8 rounded-md bg-sky-600/90 flex items-center justify-center font-bold text-[10px] shrink-0 uppercase tracking-tight">
                        {currentStation.countrycode || "RADIO"}
                    </div>
                )}
                <div className="truncate min-w-0">
                    <p className="font-semibold text-xs sm:text-sm truncate leading-tight text-slate-100">
                        {currentStation.name}
                    </p>
                    <p className="text-[10px] sm:text-xs text-slate-400 truncate mt-0.5">
                        {error ? (
                            <span className="text-rose-400 font-medium">{error}</span>
                        ) : isLoading ? (
                            <span className="text-sky-400 animate-pulse font-medium">Connecting...</span>
                        ) : (
                            <span className="text-sky-400 font-medium tracking-wide">LIVE STREAM</span>
                        )}
                    </p>
                </div>
            </div>
            <div className="flex items-center justify-center shrink-0">
                <button
                    onClick={togglePlay}
                    disabled={isLoading && !error}
                    className="p-2 sm:p-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-full font-bold transition-all active:scale-95 disabled:opacity-50 shadow-md shadow-sky-500/20"
                    title={isPlaying ? "Pause" : "Play"}
                >
                    {isLoading ? (
                        <Loader2 size={16} className="animate-spin" />
                    ) : isPlaying ? (
                        <Pause size={16} className="fill-current" />
                    ) : (
                        <Play size={16} className="fill-current ml-0.5" />
                    )}
                </button>
            </div>
            <div className="flex items-center justify-end gap-2 w-1/2 sm:w-1/3 shrink-0">
                <button
                    onClick={toggleMute}
                    className="p-1.5 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800/60"
                    title={isMuted ? "Unmute" : "Mute"}
                >
                    {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="hidden sm:block w-20 md:w-24 accent-sky-500 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
            </div>
        </div>
    )
}

export default AudioPlayer