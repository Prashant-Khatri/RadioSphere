"use client";

import React, { useState, useRef, useEffect } from "react";
import { useGlobeStore } from "@/store/useGlobeStore";
import { COUNTRY_NAMES } from "@/constants/countries";
import { useAuth } from "@clerk/nextjs";
import { Search } from "lucide-react";

export default function CountrySearchBar() {
  const [input, setInput] = useState<string>("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const getStationsByCountryName = useGlobeStore((state) => state.getStationsByCountryName)
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { getToken } = useAuth()
  const [mounted, setMounted] = useState<boolean>(false);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    setMounted(true);
  }, []);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);

    const query = val.trim().toLowerCase();
    if (!query) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }
    const matches = COUNTRY_NAMES.filter((country) =>
      country.toLowerCase().includes(query)
    );

    setSuggestions(matches.slice(0, 8));
    setIsOpen(true);
  };
  const handleSelectCountry = async (country: string) => {
    setInput(country);
    setIsOpen(false);
    setSuggestions([]);
    const token = await getToken()
    getStationsByCountryName(country, token);
    setInput("")
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    setIsOpen(false);
    const token = await getToken()
    getStationsByCountryName(input.trim(), token);
    setInput("")
  };

  return (
    <div ref={dropdownRef} className="relative w-full max-w-[240px] sm:max-w-xs">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <input
          type="text"
          placeholder="ENTER COUNTRY..."
          value={input}
          onChange={handleChange}
          onFocus={() => input.trim() && setIsOpen(true)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full pl-3 pr-9 py-1.5 text-xs font-medium uppercase bg-slate-900/90 text-slate-100 placeholder-slate-500 border border-slate-800 rounded-lg focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/50 transition backdrop-blur-md"
        />
        <button
          type="submit"
          className="absolute right-1 p-1 text-slate-400 hover:text-sky-400 hover:bg-slate-800/80 rounded-md transition"
          title="Search"
        >
          <Search size={14} />
        </button>
      </form>

      {mounted && isOpen && suggestions.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-slate-900/95 border border-slate-800 rounded-lg shadow-2xl divide-y divide-slate-800/40 backdrop-blur-md custom-scrollbar">
          {suggestions.map((country: string, index: number) => (
            <li
              key={`${country}-${index}`}
              onClick={() => handleSelectCountry(country)}
              className="flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold text-slate-200 uppercase hover:bg-sky-500/10 hover:text-sky-400 cursor-pointer transition"
            >
              <span className="truncate">{country}</span>
            </li>
          ))}
        </ul>
      )}

      {mounted && isOpen && input.trim() !== "" && suggestions.length === 0 && (
        <div className="absolute z-50 left-0 right-0 mt-1 p-2 text-center text-[11px] text-slate-500 bg-slate-900/95 border border-slate-800 rounded-lg shadow-xl backdrop-blur-md">
          NO COUNTRIES FOUND
        </div>
      )}
    </div>
  );
}