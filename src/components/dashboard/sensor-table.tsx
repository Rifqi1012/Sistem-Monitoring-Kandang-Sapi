"use client";

import { MapPin, MoreHorizontal, Search } from "lucide-react";
import { cn, isDeviceOnline, formatRelativeTime } from "@/lib/utils";
import type { DeviceData } from "@/lib/types";
import { useState } from "react";

interface SensorTableProps {
  devices: DeviceData[];
}

export function SensorTable({ devices }: SensorTableProps) {
  const [search, setSearch] = useState("");

  const filtered = devices.filter(
    (d) =>
      d.deviceId.toLowerCase().includes(search.toLowerCase()) ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="glass rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h3 className="text-base md:text-lg font-bold">Status Aktivitas Sensor</h3>
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-auto pl-9 pr-4 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
            placeholder="Cari sensor..."
            type="text"
          />
        </div>
      </div>

      {/* Mobile: card layout */}
      <div className="md:hidden divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-400">
            Tidak ada perangkat ditemukan
          </div>
        ) : (
          filtered.map((device) => {
            const online = device.lastSeenAt ? isDeviceOnline(new Date(device.lastSeenAt)) : false;
            return (
              <div key={device.id} className="p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-bold text-slate-700">#{device.deviceId}</p>
                  <div className="flex items-center gap-1.5">
                    <span className={cn("size-1.5 rounded-full", online ? "bg-primary" : "bg-accent-red")} />
                    <span className={cn("text-xs font-bold", online ? "text-primary" : "text-accent-red")}>
                      {online ? "Aktif" : "Offline"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <MapPin className="size-3" />
                  <span>{device.location}</span>
                </div>
                <div className="text-xs text-slate-400">
                  Terakhir: {device.lastSeenAt ? formatRelativeTime(new Date(device.lastSeenAt)) : "Belum pernah"}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop: table layout */}
      <div className="overflow-x-auto hidden md:block">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">ID Sensor</th>
              <th className="px-6 py-4">Nama</th>
              <th className="px-6 py-4">Lokasi</th>
              <th className="px-6 py-4">Pembaruan Terakhir</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-400">
                  Tidak ada perangkat ditemukan
                </td>
              </tr>
            ) : (
              filtered.map((device) => {
                const online = device.lastSeenAt ? isDeviceOnline(new Date(device.lastSeenAt)) : false;
                return (
                  <tr key={device.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-700">#{device.deviceId}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs">{device.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-3 text-slate-400" />
                        <p className="text-sm">{device.location}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {device.lastSeenAt ? formatRelativeTime(new Date(device.lastSeenAt)) : "Belum pernah"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("size-1.5 rounded-full", online ? "bg-primary" : "bg-accent-red")} />
                        <span className={cn("text-xs font-bold", online ? "text-primary" : "text-accent-red")}>
                          {online ? "Aktif" : "Offline"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-slate-400 hover:text-primary transition-colors">
                        <MoreHorizontal className="size-5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
