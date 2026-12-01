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
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatKg } from "@/lib/format";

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

const DONUT_COLORS = ["#166534", "#4D7C0F", "#B45309", "#524E46", "#0F766E"];

export function DistributionChart({
  byFertilizer,
  byKiosk,
}: DistributionChartProps) {
  const [mode, setMode] = useState<"fertilizer" | "kiosk">("fertilizer");
  const data = mode === "fertilizer" ? byFertilizer : byKiosk;

  return (
    <div className="h-full rounded-xl border border-[#E4E0D8] bg-white p-6 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base font-semibold text-[#1A1916]">
            Distribusi &amp; Ketersediaan Pupuk (kg)
          </h2>
          <p className="mt-0.5 text-xs text-[#6E695E]">
            Perbandingan stok tersedia di kios dengan jumlah tersalurkan ke petani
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
            Per Pupuk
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
            Per Kios
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-[290px] w-full">
        <div className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 16, left: 4, bottom: 8 }}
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
                  val.length > 20 ? `${val.slice(0, 18)}…` : val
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
                  borderRadius: "10px",
                  borderColor: "#E4E0D8",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 16px rgba(26, 25, 22, 0.08)",
                  fontSize: "12px",
                  color: "#1A1916",
                }}
                formatter={(value) => [formatKg(Number(value ?? 0)), ""]}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px", color: "#524E46" }}
              />
              <Bar
                dataKey="stokTersedia"
                name="Stok Tersedia (kg)"
                fill="#166534"
                radius={[5, 5, 0, 0]}
                maxBarSize={42}
              />
              <Bar
                dataKey="tersalurkan"
                name="Tersalurkan (kg)"
                fill="#A8A29E"
                radius={[5, 5, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function StockCompositionChart({
  byFertilizer,
  byKiosk,
}: DistributionChartProps) {
  const [sliceBy, setSliceBy] = useState<"fertilizer" | "kiosk">("fertilizer");
  const raw = sliceBy === "fertilizer" ? byFertilizer : byKiosk;
  const pieData = raw.map((item) => ({
    name: item.name,
    code: item.code,
    value: item.stokTersedia,
  }));
  const totalStock = pieData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="h-full rounded-xl border border-[#E4E0D8] bg-white p-6 flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[#1A1916]">
            Komposisi Stok Tersedia
          </h2>
          <p className="mt-0.5 text-xs text-[#6E695E]">
            Proporsi cadangan pupuk aktif saat ini
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E4E0D8] bg-[#EFECE4] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setSliceBy("fertilizer")}
            className={`btn-press rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
              sliceBy === "fertilizer"
                ? "bg-white text-[#1A1916]"
                : "text-[#524E46] hover:text-[#1A1916]"
            }`}
          >
            Pupuk
          </button>
          <button
            type="button"
            onClick={() => setSliceBy("kiosk")}
            className={`btn-press rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
              sliceBy === "kiosk"
                ? "bg-white text-[#1A1916]"
                : "text-[#524E46] hover:text-[#1A1916]"
            }`}
          >
            Kios
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-[210px] w-full">
        <div className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
                strokeWidth={0}
              >
                {pieData.map((entry, idx) => (
                  <Cell
                    key={entry.code}
                    fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  borderColor: "#E4E0D8",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 16px rgba(26, 25, 22, 0.08)",
                  fontSize: "12px",
                  color: "#1A1916",
                }}
                formatter={(value) => [formatKg(Number(value ?? 0)), "Stok"]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Center Total Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-[#6E695E]">Total Stok</span>
          <span className="text-base font-semibold tabular-nums text-[#1A1916]">
            {formatKg(totalStock)}
          </span>
        </div>
      </div>

      {/* Compact Legend */}
      <div className="mt-4 space-y-2 border-t border-[#E4E0D8] pt-4">
        {pieData.map((entry, idx) => {
          const pct =
            totalStock > 0 ? Math.round((entry.value / totalStock) * 100) : 0;
          return (
            <div
              key={entry.code}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="flex items-center gap-2 min-w-0 text-[#524E46]">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                  }}
                  aria-hidden="true"
                />
                <span className="truncate">{entry.name}</span>
              </span>
              <span className="font-medium tabular-nums text-[#1A1916] shrink-0">
                {formatKg(entry.value)}{" "}
                <span className="text-[#6E695E]">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
