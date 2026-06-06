'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Link2, LogOut, User as UserIcon } from 'lucide-react';

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const isActive = (path) => pathname === path;
  const isLoggedIn = status === 'authenticated';
  const isLoading = status === 'loading';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-850 bg-black/80 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand Logo & Navigation */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
              <Link2 size={20} className="rotate-45" />
            </div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-400 bg-clip-text text-transparent">
              SnipURL
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive('/')
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
              }`}
            >
              Shortener
            </Link>

            {isLoggedIn && (
              <Link
                href="/dashboard"
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive('/dashboard')
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        {/* Right: Actions, Theme & Session Control */}
        <div className="flex items-center gap-3">
          
          {/* Mobile Navigation Links */}
          {!isLoading && (
            <div className="md:hidden flex items-center gap-1 mr-1">
              <Link
                href="/"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isActive('/')
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'text-zinc-400 hover:bg-zinc-900'
                }`}
              >
                Shorten
              </Link>
              
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive('/dashboard')
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive('/login')
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  Login
                </Link>
              )}
            </div>
          )}

          {/* Desktop Session controls */}
          {!isLoading && (
            <div className="hidden md:flex items-center gap-2">
              {isLoggedIn ? (
                <>
                  {/* User Avatar tag - Clicking goes to Profile */}
                  <Link
                    href="/profile"
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-200 text-xs font-semibold ${
                      isActive('/profile')
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-md shadow-emerald-500/5'
                        : 'border-zinc-850 bg-zinc-950/40 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-zinc-100'
                    }`}
                    title="View Profile"
                  >
                    <UserIcon size={14} className={isActive('/profile') ? "text-emerald-400" : "text-emerald-500"} />
                    <span>{session.user.name}</span>
                  </Link>
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="px-4 py-2 border border-zinc-850 hover:bg-rose-500/10 hover:text-rose-400 text-zinc-400 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-4 py-2 border border-zinc-850 hover:bg-zinc-900 text-zinc-300 rounded-xl text-sm font-semibold transition-all"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-555 text-white rounded-xl text-sm font-semibold shadow-lg shadow-emerald-500/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          )}

          {/* Mobile direct profile and logout buttons if logged in */}
          {!isLoading && isLoggedIn && (
            <div className="md:hidden flex items-center gap-1">
              <Link
                href="/profile"
                className={`p-2 rounded-xl transition-colors ${
                  isActive('/profile')
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
                title="Profile"
              >
                <UserIcon size={16} />
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-zinc-900 transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}
