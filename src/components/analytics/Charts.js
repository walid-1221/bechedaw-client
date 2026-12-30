"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBDT } from "@/components/ListingCard";

const BRAND = "#047857";
const AMBER = "#f59e0b";
const RED = "#dc2626";
const SKY = "#0284c7";

export function formatMonth(month) {
  if (!month) return "";
  const [year, m] = String(month).split("-").map(Number);
  if (!year || !m) return month;
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString(undefined, {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function formatAxisNumber(value) {
  if (value >= 1000) return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  return String(value);
}

export function ChartCard({ title, subtitle, empty, emptyText = "No data yet for this period.", children }) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="font-bold">{title}</h2>
      {subtitle ? <p className="mt-0.5 text-sm text-stone-500">{subtitle}</p> : null}
      {empty ? (
        <div className="flex h-[240px] items-center justify-center rounded-2xl border border-dashed border-stone-300 px-6 text-center text-sm text-stone-500">
          {emptyText}
        </div>
      ) : (
        <div className="mt-4 h-[260px] w-full min-w-0">{children}</div>
      )}
    </section>
  );
}

export function RevenueAreaChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={formatAxisNumber}
          tick={{ fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={44}
        />
        <Tooltip
          formatter={(value) => [formatBDT(value), "Revenue"]}
          labelFormatter={(month) => formatMonth(month)}
        />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke={BRAND} fill={BRAND} fillOpacity={0.18} strokeWidth={2.5} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function SpendingBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={formatAxisNumber}
          tick={{ fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={44}
        />
        <Tooltip
          formatter={(value) => [formatBDT(value), "Spent"]}
          labelFormatter={(month) => formatMonth(month)}
        />
        <Bar dataKey="revenue" name="Spent" fill={BRAND} radius={[6, 6, 0, 0]} barSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendLineChart({ data, name = "Count", color = BRAND }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={36} />
        <Tooltip
          formatter={(value) => [value, name]}
          labelFormatter={(month) => formatMonth(month)}
        />
        <Line type="monotone" dataKey="count" name={name} stroke={color} strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function CategoryBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 16, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e7e5e4" />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={110} />
        <Tooltip formatter={(value) => [value, "Listings"]} />
        <Bar dataKey="count" name="Listings" fill={BRAND} radius={[0, 8, 8, 0]} barSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ApprovalBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={36} />
        <Tooltip
          formatter={(value, name) => [value, name]}
          labelFormatter={(month) => formatMonth(month)}
        />
        <Legend />
        <Bar dataKey="approved" name="Approved" stackId="a" fill={BRAND} radius={[0, 0, 0, 0]} />
        <Bar dataKey="rejected" name="Rejected" stackId="a" fill={RED} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export { SKY, AMBER };
