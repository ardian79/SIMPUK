"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export interface DistributionRow {
  code: string;
  name: string;
  stokTersedia: number;
  tersalurkan: number;
}

interface DistributionChartProps {
  byFertilizer: DistributionRow[];
  byKiosk: DistributionRow[];
}

export function DistributionChart({
  byFertilizer,
  byKiosk,
}: DistributionChartProps) {
  const [mode, setMode] = useState<"fertilizer" | "kiosk">("fertilizer");
  const data = mode === "fertilizer" ? byFertilizer : byKiosk;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Grafik Distribusi &amp; Ketersediaan Pupuk (Sak)
          </h2>
          <p className="text-xs text-slate-500">
            Perbandingan total stok tersedia di kios vs total tersalurkan ke petani
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-start">
          <button
            type="button"
            onClick={() => setMode("fertilizer")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mode === "fertilizer"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Per Jenis Pupuk
          </button>
          <button
            type="button"
            onClick={() => setMode("kiosk")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mode === "kiosk"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Per Kios Resmi
          </button>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "#475569" }}
              interval={0}
              tickFormatter={(val: string) =>
                val.length > 22 ? `${val.slice(0, 20)}…` : val
              }
            />
            <YAxis tick={{ fontSize: 12, fill: "#475569" }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#cbd5e1",
                fontSize: "12px",
              }}
              formatter={(value) => [`${value} sak`, ""]}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar
              dataKey="stokTersedia"
              name="Stok Tersedia (Sak)"
              fill="#059669"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="tersalurkan"
              name="Tersalurkan (Sak)"
              fill="#0f172a"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
