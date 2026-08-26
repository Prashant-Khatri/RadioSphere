import { useAuthModalStore } from "@/store/useAuthModalStore";
import { useGlobeStore } from "@/store/useGlobeStore";
import { useAuth } from "@clerk/nextjs";

function GetFavoriteStations() {
    const getUserFavorites = useGlobeStore((state) => state.getUserFavorites)
    const runAfterAuth = useAuthModalStore((state) => state.runAfterAuth)
    const { isSignedIn, getToken } = useAuth()
    const handleGetFavs = async () => {
        const token = await getToken()
        getUserFavorites(token)
    }
    return (
        <div>
            <button
                onClick={() => runAfterAuth(isSignedIn, handleGetFavs)}
                className="inline-flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 hover:text-rose-400 border border-slate-800 hover:border-slate-700 text-xs sm:text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-rose-500/40 active:scale-95"
            >
                <svg
                    className="w-4 h-4 fill-current text-rose-500"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>Favorites</span>
            </button>
        </div>
    )
}

export default GetFavoriteStations