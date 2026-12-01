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
    <div className="rounded-xl border border-[#E4E0D8] bg-white p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base font-semibold text-[#1A1916]">
            Distribusi dan ketersediaan pupuk (sak)
          </h2>
          <p className="mt-0.5 text-xs text-[#6E695E]">
            Perbandingan saldo stok tersedia di kios dengan jumlah yang telah tersalurkan ke petani
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E4E0D8] bg-[#EFECE4] p-1 self-start">
          <button
            type="button"
            onClick={() => setMode("fertilizer")}
            className={`btn-press rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === "fertilizer"
                ? "bg-white text-[#1A1916]"
                : "text-[#524E46] hover:text-[#1A1916]"
            }`}
          >
            Per jenis pupuk
          </button>
          <button
            type="button"
            onClick={() => setMode("kiosk")}
            className={`btn-press rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === "kiosk"
                ? "bg-white text-[#1A1916]"
                : "text-[#524E46] hover:text-[#1A1916]"
            }`}
          >
            Per kios resmi
          </button>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            barGap={6}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E4E0D8" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "#524E46" }}
              axisLine={{ stroke: "#E4E0D8" }}
              tickLine={false}
              interval={0}
              tickFormatter={(val: string) =>
                val.length > 22 ? `${val.slice(0, 20)}…` : val
              }
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#6E695E" }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(26, 25, 22, 0.03)" }}
              contentStyle={{
                borderRadius: "8px",
                borderColor: "#E4E0D8",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 16px rgba(26, 25, 22, 0.08)",
                fontSize: "12px",
                color: "#1A1916",
              }}
              formatter={(value) => [`${value} sak`, ""]}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px", color: "#524E46" }}
            />
            <Bar
              dataKey="stokTersedia"
              name="Stok tersedia (sak)"
              fill="#166534"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            />
            <Bar
              dataKey="tersalurkan"
              name="Tersalurkan (sak)"
              fill="#A8A29E"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
