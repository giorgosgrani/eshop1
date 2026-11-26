"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
const salesData = [
  { date: "Δευ", sales: 250 },
  { date: "Τρι", sales: 1420 },
  { date: "Τετ", sales: 380 },
  { date: "Πεμ", sales: 650 },
  { date: "Παρ", sales: 2420 },
  { date: "Σαβ", sales: 890 },
  { date: "Κυρ", sales: 740 },
];

export default function SalesChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={salesData}>
        <CartesianGrid strokeDasharray="3 2" />
        <XAxis dataKey="date" />
        <YAxis tickFormatter={(value) => `${value}€`} />
        <Tooltip />
        <Area
          type=""
          dataKey="sales"
          stroke="#4f46e5"
          fill="#e0e7ff"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
