"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef();

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center">
      {/* Left: Logo */}
      <Link href="/" className="text-xl font-bold">
        Blog Platform
      </Link>

      {/* Right: Links */}
      <div className="flex items-center space-x-4">
        <Link href="/">Home</Link>

        {session ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/create-post" className="bg-black text-white px-3 py-1 rounded">
              Create Post
            </Link>

            {/* Profile avatar + dropdown */}
            <div className="relative" ref={dropdownRef}>
              <img
                // src={session.user.image || "/default-avatar.png"}
                src={session?.user?.image ? session.user.image : "/avatar.jpg"}
                alt="avatar"
                className="w-8 h-8 rounded-full cursor-pointer"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              />

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded z-50">
                  <p className="p-2 border-b">{session.user.name}</p>
                  <button
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded w-full transition"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link href="/login" className="border px-3 py-1 rounded">
              Login
            </Link>
            <Link href="/register" className="bg-black text-white px-3 py-1 rounded">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}