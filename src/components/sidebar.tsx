"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  History,
  Settings,
  Activity,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/history", label: "Data Historis", icon: History },
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-[60] lg:hidden size-10 rounded-xl bg-white shadow-md flex items-center justify-center text-slate-600"
      >
        <Menu className="size-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[55] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[60] flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out",
          // Desktop
          "max-lg:hidden",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          pathname={pathname}
        />
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[60] flex flex-col bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out w-64 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 size-8 rounded-lg hover:bg-slate-100 flex items-center justify-center"
        >
          <X className="size-4" />
        </button>
        <SidebarContent
          collapsed={false}
          setCollapsed={() => {}}
          pathname={pathname}
          onNavClick={() => setMobileOpen(false)}
        />
      </aside>

      {/* Spacer for desktop */}
      <div className={cn("shrink-0 transition-all duration-300 max-lg:hidden", collapsed ? "w-20" : "w-64")} />
    </>
  );
}

function SidebarContent({
  collapsed,
  setCollapsed,
  pathname,
  onNavClick,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  pathname: string;
  onNavClick?: () => void;
}) {
  return (
    <div className="flex flex-col h-full p-5">
      {/* Logo */}
      <div className={cn("flex items-center gap-3 mb-10", collapsed ? "px-0 justify-center" : "px-2")}>
        <div className="size-10 rounded-xl bg-primary flex items-center justify-center text-white shrink-0">
          <Activity className="size-5" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold tracking-tight">Smart Barn</h1>
            <p className="text-[10px] text-primary font-medium uppercase tracking-widest">
              Monitor Kandang Sapi
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavClick}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                isActive
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "text-slate-600 hover:bg-primary/10 hover:text-primary",
                collapsed && "justify-center px-3"
              )}
            >
              <Icon className="size-5 shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle (desktop only) */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="mt-4 max-lg:hidden flex items-center justify-center gap-2 px-4 py-2 text-slate-400 hover:text-primary rounded-lg hover:bg-primary/5 transition-colors"
      >
        {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        {!collapsed && <span className="text-xs font-medium">Perkecil</span>}
      </button>

      {/* System status */}
      {!collapsed && (
        <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
          <p className="text-xs font-semibold text-primary uppercase mb-2">
            Status Sistem
          </p>
          <p className="text-sm font-medium mb-3">Semua Sistem Berjalan</p>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-xs font-bold text-primary">Online</span>
          </div>
        </div>
      )}
    </div>
  );
}
