"use client";
import { useAuth } from "@clerk/nextjs";
import GetFavoriteStations from "./GetFavoriteStations";
import GetHistoryStations from "./GetHistoryStations";
import { GlobalListenerCountBadge } from "./GlobalListenerCountBadge";
import { useAuthModalStore } from "@/store/useAuthModalStore";
import UserDropdown from "./auth/UserDropdown";
import CountrySearchBar from "./CountrySearchBar";

function Navbar() {
  const { isSignedIn } = useAuth()
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal)
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-13 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-slate-950 font-black text-base shadow-sm shadow-sky-500/20">
            📻
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold text-slate-100 tracking-tight leading-none">
              WorldTuner
            </h1>
            <p className="text-[9px] font-medium text-slate-400 mt-0.5">
              Global Radio Explorer
            </p>
          </div>
        </div>
        <div className="flex-1 max-w-[160px] xs:max-w-[200px] sm:max-w-xs shrink-0">
          <CountrySearchBar />
        </div>
        <div className="hidden md:flex items-center gap-2 sm:gap-3 shrink-0">
          <GlobalListenerCountBadge />
          <div className="h-4 w-[1px] bg-slate-800" />
          <div className="flex items-center gap-1">
            <GetFavoriteStations />
            <GetHistoryStations />
          </div>
        </div>
        <div className="flex items-center shrink-0">
          {isSignedIn ? (
            <UserDropdown />
          ) : (
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => openAuthModal("signin")}
                className="px-2 py-1 text-xs text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal("signup")}
                className="px-2.5 py-1 text-xs bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-md shadow-md shadow-sky-500/10 transition-all active:scale-95"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

      </div>
      <div className="flex md:hidden items-center justify-between px-3 py-1 bg-slate-900/40 border-t border-slate-800/40 text-xs">
        <GlobalListenerCountBadge />
        <div className="flex items-center gap-3">
          <GetFavoriteStations />
          <GetHistoryStations />
        </div>
      </div>
    </header>
  );
}

export default Navbar;