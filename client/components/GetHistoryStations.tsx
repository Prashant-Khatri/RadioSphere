import { useAuthModalStore } from "@/store/useAuthModalStore";
import { useGlobeStore } from "@/store/useGlobeStore";
import { useAuth } from "@clerk/nextjs";

function GetHistoryStations() {
    const getUserHistory = useGlobeStore((state) => state.getUserHistory)
    const runAfterAuth = useAuthModalStore((state) => state.runAfterAuth)
    const { isSignedIn, getToken } = useAuth()
    const handleClick = async () => {
        const token = await getToken()
        getUserHistory(token)
    }
    return (
        <div>
            <button
                onClick={() => runAfterAuth(isSignedIn, handleClick)}
                className="inline-flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-sky-400 border border-slate-800 hover:border-slate-700 text-xs sm:text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500/40 active:scale-95 cursor-pointer"
            >
                <svg
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-current fill-none stroke-[2]"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>History</span>
            </button>
        </div>
    )
}

export default GetHistoryStations