"use client";

import { useState, useEffect } from "react";
import { Save, RotateCcw, Thermometer, Droplets, Wind, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ThresholdData } from "@/lib/types";

export default function SettingsPage() {
  const [thresholds, setThresholds] = useState<ThresholdData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    minTemperature: 20,
    maxTemperature: 30,
    minHumidity: 40,
    maxHumidity: 70,
    maxAmmonia: 25,
  });

  useEffect(() => {
    async function fetchThresholds() {
      try {
        const res = await fetch("/api/settings/thresholds");
        const data = await res.json();
        setThresholds(data);
        setForm({
          minTemperature: data.minTemperature,
          maxTemperature: data.maxTemperature,
          minHumidity: data.minHumidity,
          maxHumidity: data.maxHumidity,
          maxAmmonia: data.maxAmmonia,
        });
      } catch (err) {
        setError("Gagal memuat pengaturan");
      } finally {
        setLoading(false);
      }
    }
    fetchThresholds();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/settings/thresholds", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal menyimpan");
      }

      const data = await res.json();
      setThresholds(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm({
      minTemperature: 20,
      maxTemperature: 30,
      minHumidity: 40,
      maxHumidity: 70,
      maxAmmonia: 25,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Memuat pengaturan...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">Pengaturan</h2>
        <p className="text-xs md:text-sm text-slate-500">Konfigurasi batas peringatan dan parameter sistem</p>
      </div>

      {/* Pesan sukses / error */}
      {success && (
        <div className="p-3 md:p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium flex items-center gap-2">
          <Save className="size-4" />
          Pengaturan berhasil disimpan!
        </div>
      )}
      {error && (
        <div className="p-3 md:p-4 rounded-xl bg-accent-red/10 border border-accent-red/20 text-accent-red text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="size-4" />
          {error}
        </div>
      )}

      {/* Batas Suhu */}
      <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
        <div className="flex items-center gap-3 mb-4 md:mb-6">
          <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Thermometer className="size-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold">Batas Suhu</h3>
            <p className="text-xs text-slate-500">Atur rentang suhu aman untuk kandang</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Suhu Minimum (°C)
            </label>
            <input
              type="number"
              step="0.1"
              value={form.minTemperature}
              onChange={(e) => setForm({ ...form, minTemperature: parseFloat(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none text-sm"
            />
            <p className="text-xs text-slate-400 mt-1">Peringatan muncul di bawah nilai ini</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Suhu Maksimum (°C)
            </label>
            <input
              type="number"
              step="0.1"
              value={form.maxTemperature}
              onChange={(e) => setForm({ ...form, maxTemperature: parseFloat(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none text-sm"
            />
            <p className="text-xs text-slate-400 mt-1">Peringatan muncul di atas nilai ini</p>
          </div>
        </div>
      </div>

      {/* Batas Kelembapan */}
      <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
        <div className="flex items-center gap-3 mb-4 md:mb-6">
          <div className="size-10 rounded-lg bg-accent-blue/10 flex items-center justify-center">
            <Droplets className="size-5 text-accent-blue" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold">Batas Kelembapan</h3>
            <p className="text-xs text-slate-500">Atur rentang kelembapan yang aman</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Kelembapan Minimum (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={form.minHumidity}
              onChange={(e) => setForm({ ...form, minHumidity: parseFloat(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Kelembapan Maksimum (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={form.maxHumidity}
              onChange={(e) => setForm({ ...form, maxHumidity: parseFloat(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none text-sm"
            />
          </div>
        </div>
      </div>

      {/* Batas Amonia */}
      <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
        <div className="flex items-center gap-3 mb-4 md:mb-6">
          <div className="size-10 rounded-lg bg-accent-orange/10 flex items-center justify-center">
            <Wind className="size-5 text-accent-orange" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold">Batas Amonia</h3>
            <p className="text-xs text-slate-500">Atur level amonia maksimum yang aman</p>
          </div>
        </div>
        <div className="max-w-sm">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Amonia Maksimum (ppm)
          </label>
          <input
            type="number"
            step="0.1"
            value={form.maxAmmonia}
            onChange={(e) => setForm({ ...form, maxAmmonia: parseFloat(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none text-sm"
          />
          <p className="text-xs text-slate-400 mt-1">Peringatan muncul di atas nilai ini</p>
        </div>
      </div>

      {/* Info Konfigurasi ESP32 */}
      <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
        <div className="flex items-center gap-3 mb-4 md:mb-6">
          <div className="size-10 rounded-lg bg-slate-100 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="size-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 3h-8l-2 4h12l-2-4z" /></svg>
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold">Konfigurasi Perangkat ESP32</h3>
            <p className="text-xs text-slate-500">Gunakan pengaturan ini untuk menghubungkan ESP32 Anda</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Endpoint API</label>
            <code className="block p-3 bg-slate-50 rounded-lg text-xs md:text-sm font-mono text-slate-700 border border-slate-200 break-all">
              POST {typeof window !== "undefined" ? window.location.origin : "http://localhost:3001"}/api/device/ingest
            </code>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Header API Key</label>
            <code className="block p-3 bg-slate-50 rounded-lg text-xs md:text-sm font-mono text-slate-700 border border-slate-200">
              x-api-key: smartbarn-esp32-api-key-2024
            </code>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contoh Payload</label>
            <pre className="p-3 bg-slate-50 rounded-lg text-xs font-mono text-slate-700 border border-slate-200 overflow-x-auto">
{`{
  "deviceId": "esp32-barn-01",
  "temperature": 27.4,
  "humidity": 65.2,
  "ammonia": 18.0
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Aksi */}
      <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 shadow-lg shadow-primary/20 text-sm"
        >
          <Save className="size-4" />
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
        <button
          onClick={handleReset}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all border border-slate-200 text-sm"
        >
          <RotateCcw className="size-4" />
          Atur Ulang ke Bawaan
        </button>
      </div>
    </div>
  );
}
