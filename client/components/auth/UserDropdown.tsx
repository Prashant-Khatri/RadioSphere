'use client';

import { useState, useRef, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';

function UserDropdown() {
  const { user } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  if (!user) return null;
  const displayName =
    user.username ||
    user.firstName ||
    user.primaryEmailAddress?.emailAddress.split('@')[0] ||
    'User';
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-800 transition-colors"
      >
        <img
          src={user.imageUrl}
          alt={displayName}
          className="w-8 h-8 rounded-full border border-blue-500 object-cover"
        />
        <span className="text-sm font-medium text-gray-200 hidden sm:inline-block">
          {displayName}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl bg-gray-900 border border-gray-800 p-1.5 shadow-2xl z-50 text-white">
          <div className="px-3 py-2 border-b border-gray-800 mb-1">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Signed in as</p>
            <p className="text-xs font-semibold truncate">{displayName}</p>
          </div>

          <button
            onClick={() => {
              setIsOpen(false);
              openUserProfile();
            }}
            className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg transition-colors"
          >
            📷 Set Avatar / Profile
          </button>

          <button
            onClick={() => signOut()}
            className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-lg transition-colors mt-0.5"
          >
            🚪 Log Out
          </button>
        </div>
      )}
    </div>
  );
}

export default UserDropdown