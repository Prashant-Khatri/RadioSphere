'use client'
import { usePlayerStore } from '@/store/usePlayerStore';
import { IStation } from './GlobePicker';
import { useGlobeStore } from '@/store/useGlobeStore';
import { useAuth } from '@clerk/nextjs';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { Heart, Pause, Play, Radio } from 'lucide-react';
import { useState } from 'react';

export function StationCard({ station }: { station: IStation }) {
    const playStation = usePlayerStore((state) => state.playStation)
    const currentStation = usePlayerStore((state) => state.currentStation)
    const isPlaying = usePlayerStore((state) => state.isPlaying)
    const removeFromFavorite = useGlobeStore((state) => state.removeFromFavorite)
    const addToFavorite = useGlobeStore((state) => state.addToFavorite)
    const addToHistory = useGlobeStore((state) => state.addToHistory)
    const runAfterAuth = useAuthModalStore((state) => state.runAfterAuth)
    const isCurrent = currentStation?._id === station._id
    const { isSignedIn, getToken } = useAuth()
    const [imgError, setImgError] = useState<boolean>(false);
    const handleAddRemFav = async () => {
        const token = await getToken()
        if (station.isFavorite) {
            removeFromFavorite(station._id, token)
        } else {
            addToFavorite(station._id, token)
        }
    }
    const handlePlay = async () => {
        if (currentStation?._id !== station._id && isSignedIn) {
            const token = await getToken()
            addToHistory(token, station._id)
        }
        playStation(station)
    }

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={handlePlay}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handlePlay();
                }
            }}
            className={`group relative flex items-center justify-between p-2 rounded-lg border transition-all duration-200 cursor-pointer select-none gap-2 ${isCurrent
                    ? "bg-sky-950/70 border-sky-500/80 text-sky-400 shadow-xs shadow-sky-500/10"
                    : "bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/80 hover:border-slate-700 text-slate-200"
                }`}
        >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                    className={`relative flex items-center justify-center w-8 h-8 rounded-md shrink-0 overflow-hidden border transition-transform duration-200 group-hover:scale-105 ${isCurrent
                            ? "bg-sky-900/40 border-sky-500/50 text-sky-400"
                            : "bg-slate-800/80 border-slate-700/60 text-slate-400"
                        }`}
                >
                    {station.favicon && !imgError ? (
                        <img
                            src={station.favicon}
                            alt={`${station.name} logo`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                setImgError(true)
                                e.currentTarget.style.display = 'none'
                            }}
                            loading="lazy"
                        />
                    ) : (
                        <div className="flex items-center justify-center w-full h-full bg-slate-800/90 text-slate-400">
                            <Radio size={14} className="text-slate-400" />
                        </div>
                    )}

                    {isCurrent && isPlaying && (
                        <span className="absolute top-0.5 right-0.5 flex h-1.5 w-1.5 z-10 pointer-events-none">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-500"></span>
                        </span>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className={`font-semibold text-xs truncate transition-colors leading-tight ${isCurrent ? "text-sky-300" : "text-slate-100 group-hover:text-sky-400"
                            }`}
                    >
                        {station.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {isCurrent && isPlaying ? (
                            <span className="text-sky-400 font-medium animate-pulse">
                                Playing live...
                            </span>
                        ) : (
                            station.tags || "Click to listen"
                        )}
                    </p>
                </div>
            </div>

            <div
                className="flex items-center gap-1 shrink-0 z-10"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={handlePlay}
                    aria-label={isCurrent && isPlaying ? `Pause ${station.name}` : `Play ${station.name}`}
                    className={`flex items-center justify-center w-7 h-7 rounded-md transition-all active:scale-95 ${isCurrent
                            ? "bg-sky-500 text-slate-950 font-bold shadow-xs shadow-sky-400/30"
                            : "bg-slate-800/90 text-slate-300 hover:bg-sky-500/20 hover:text-sky-400"
                        }`}
                >
                    {isCurrent && isPlaying ? (
                        <Pause size={12} className="fill-current" />
                    ) : (
                        <Play size={12} className="fill-current ml-0.5" />
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => runAfterAuth(isSignedIn, handleAddRemFav)}
                    aria-label={station.isFavorite ? "Remove from favorites" : "Add to favorites"}
                    title={station.isFavorite ? "Remove from favorites" : "Add to favorites"}
                    className={`flex items-center justify-center px-1.5 py-1 h-7 text-[10px] font-semibold rounded-md border transition-all active:scale-95 ${station.isFavorite
                            ? "bg-rose-500/10 border-rose-500/40 text-rose-400 hover:bg-rose-500/20"
                            : "bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80"
                        }`}
                >
                    <Heart
                        size={12}
                        className={station.isFavorite ? "fill-rose-400 text-rose-400" : ""}
                    />
                </button>
            </div>
        </div>
    );
}