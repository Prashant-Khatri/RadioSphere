import { useGlobeStore } from "@/store/useGlobeStore";
import React from "react";
import { StationCard } from "./StationCard";
import Pagination from "./Pagination";
import { useAuth } from "@clerk/nextjs";
import { useAuthModalStore } from "@/store/useAuthModalStore";

function SideBar() {
    const stations = useGlobeStore((state) => state.stations)
    const pagination = useGlobeStore((state) => state.pagination)
    const isHistoryFetched = useGlobeStore((state) => state.isHistoryFetched)
    const currentCountry = useGlobeStore((state) => state.currentCountry)
    const clearHistory = useGlobeStore((state) => state.clearHistory)
    const isStationsLoading = useGlobeStore((state) => state.isStationsLoading)
    const validStations = stations.filter((station) => Boolean(station?._id));
    const runAfterAuth = useAuthModalStore((state) => state.runAfterAuth)
    const { getToken, isSignedIn } = useAuth()
    const handleClearHistory = async () => {
        const token = await getToken()
        clearHistory(token)
    }
    return (
        <div className="flex flex-col h-full w-full min-h-0 overflow-hidden pb-20">
            {isStationsLoading ? (
                <div className="flex-1 flex items-center justify-center py-12 text-center text-xs text-slate-400 animate-pulse font-mono">
                    LOADING STATIONS...
                </div>
            ) : (
                <>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80 px-1 shrink-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 truncate max-w-[200px]">
                            {isHistoryFetched
                                ? "Your History"
                                : currentCountry
                                    ? `Stations in ${currentCountry}`
                                    : "Radio Stations"}
                        </span>

                        <div className="flex items-center gap-2.5 shrink-0">
                            <span className="text-xs font-mono text-sky-400 font-semibold">
                                {pagination ? pagination.totalStations : validStations.length}
                                <span className="text-slate-400 font-normal ml-1">found</span>
                            </span>

                            {isHistoryFetched && (
                                <button
                                    onClick={() => runAfterAuth(isSignedIn, handleClearHistory)}
                                    className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                        {validStations.length > 0 ? (
                            validStations.map((station) => (
                                <StationCard key={station._id} station={station} />
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center my-auto py-16 text-center">
                                <p className="text-xs text-slate-500 font-mono tracking-wider">
                                    NO STATIONS AVAILABLE
                                </p>
                                <p className="text-[11px] text-slate-600 mt-1 max-w-[180px]">
                                    Select a location on the globe or search for a country.
                                </p>
                            </div>
                        )}
                    </div>
                    {!isHistoryFetched && pagination && (
                        <div className="pt-3 mt-2 border-t border-slate-800/80 shrink-0 flex items-center justify-center">
                            <Pagination />
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default SideBar