import { IStation } from "@/components/GlobePicker";
import { create } from "zustand";
import { Pinpoint, useGlobeStore } from "./useGlobeStore";
import { createJSONStorage, persist } from "zustand/middleware";

interface PlayerStoreInterface {
    isPlaying: boolean;
    isLoading: boolean;
    currentStation: IStation | null;
    volume: number;
    isMuted: boolean
    error: string | null;

    playStation: (station: IStation) => void;
    togglePlay: () => void;
    toggleMute: () => void;
    setVolume: (v: number) => void;
    setError: (error: string) => void;
    setIsLoading: (isLoading: boolean) => void;
    stop: () => void
    setCurrentStation: (station: IStation | null) => void
}


export const usePlayerStore = create<PlayerStoreInterface>()(
    persist(
        (set, get) => ({
            isPlaying: false,
            currentStation: null,
            isLoading: false,
            volume: 0.8,
            isMuted: false,
            error: null,

            playStation: (station: IStation) => {
                const { pinPoints, setPinPoints } = useGlobeStore.getState()
                const { currentStation, isPlaying } = get()
                if (currentStation?._id === station._id) {
                    set({ isPlaying: !isPlaying})
                    return
                }
                set({
                    currentStation: station,
                    isPlaying: true,
                    isLoading: true,
                    error: null,
                })
                if (pinPoints.length < 2) {
                    setPinPoints([])
                    const newPinpoints: Pinpoint[] = [{
                        lat: station.location.coordinates[1],
                        lng: station.location.coordinates[0],
                        label: station.name,
                        station,
                        color: "#ef4444",
                        size: 0.3,
                    }]
                    setPinPoints(newPinpoints)
                } else {
                    const newPinpoints: Pinpoint[] = pinPoints.map((p) => {
                        if (p.lat === station.location.coordinates[1] && p.lng === station.location.coordinates[0]) {
                            return {
                                ...p, color: "#ef4444"
                            }
                        }
                        return { ...p, color: "#3b82f6" }
                    })
                    setPinPoints(newPinpoints)
                }
            },
            togglePlay: () => {
                const { currentStation, isPlaying } = get()
                if (!currentStation) return
                set({ isPlaying: !isPlaying })
            },
            toggleMute: () => {
                const { isMuted } = get()
                set({ isMuted: !isMuted })
            },
            setVolume: (v: number) => {
                set({ volume: v, isMuted: v === 0 })
            },
            setError: (error: string) => {
                set({
                    error,
                    isLoading: false,
                    isPlaying: false,
                })
            },
            setIsLoading: (isLoading: boolean) => {
                set({ isLoading })
            },
            stop: () => {
                set({
                    currentStation: null,
                    isPlaying: false,
                    isLoading: false
                })
            },
            setCurrentStation: (station: IStation | null) => {
                set({ currentStation: station })
            }
        }),
        {
            name: 'app-player-storage',
            storage: createJSONStorage(() => sessionStorage),
            partialize: (state) => ({
                currentStation: state.currentStation,
                volume: state.volume,
                isMuted: state.isMuted,
            }),
        }
    )
)