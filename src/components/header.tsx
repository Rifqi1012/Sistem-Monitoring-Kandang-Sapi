"use client";

import { signOut, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { LogOut, User, ChevronDown } from "lucide-react";

export function Header() {
  const { data: session } = useSession();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (d: Date) =>
    d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const formatTime = (d: Date) =>
    d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 md:px-8 py-3 md:py-4 glass border-b border-slate-200">
      <div className="pl-10 lg:pl-0">
        <h2 className="text-lg md:text-2xl font-bold tracking-tight">Monitoring Lingkungan</h2>
        <p className="text-xs md:text-sm text-slate-500">Analitik langsung Kandang Sapi Cerdas</p>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        {/* Online indicator */}
        <div className="flex items-center gap-2 px-2 md:px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="text-xs font-bold text-primary uppercase tracking-wider hidden sm:inline">Online</span>
        </div>

        {/* Date/Time */}
        <div className="hidden md:flex items-center gap-4 border-l border-slate-200 pl-6">
          <div className="text-right">
            <p className="text-sm font-bold">{formatDate(currentTime)}</p>
            <p className="text-xs text-slate-500">{formatTime(currentTime)}</p>
          </div>
        </div>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="size-9 md:size-10 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
              <User className="size-4 md:size-5 text-primary" />
            </div>
            <ChevronDown className="size-4 text-slate-400 hidden sm:block" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-white shadow-lg border border-slate-200 py-2 z-50">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-bold">{session?.user?.name || "Admin"}</p>
                  <p className="text-xs text-slate-500">{session?.user?.email}</p>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-accent-red hover:bg-accent-red/5 transition-colors"
                >
                  <LogOut className="size-4" />
                  Keluar
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
