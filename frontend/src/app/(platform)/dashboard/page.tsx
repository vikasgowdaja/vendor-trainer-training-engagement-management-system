"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/card";
import { dashboardApi } from "@/lib/api";

const palette = ["#0ea5e9", "#38bdf8", "#7dd3fc", "#0284c7"];

export default function DashboardPage() {
  const [summary, setSummary] = useState({ totalTrainings: 0, totalVendors: 0, totalTrainers: 0, totalRevenue: 0 });
  const [revenueData, setRevenueData] = useState<Array<{ vendorName: string; revenue: number }>>([]);

  useEffect(() => {
    dashboardApi.summary().then(setSummary).catch(() => undefined);
    dashboardApi.revenuePerVendor().then(setRevenueData).catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-slate-900">Dashboard & Analytics</h2>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-sm text-gray-500">Total Trainings</p><p className="mt-2 text-2xl font-semibold">{summary.totalTrainings}</p></Card>
        <Card><p className="text-sm text-gray-500">Vendors</p><p className="mt-2 text-2xl font-semibold">{summary.totalVendors}</p></Card>
        <Card><p className="text-sm text-gray-500">Trainers</p><p className="mt-2 text-2xl font-semibold">{summary.totalTrainers}</p></Card>
        <Card><p className="text-sm text-gray-500">Revenue</p><p className="mt-2 text-2xl font-semibold">₹ {summary.totalRevenue}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="h-80">
          <h3 className="mb-4 font-medium">Revenue per Vendor (Bar)</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={revenueData}>
              <XAxis dataKey="vendorName" hide />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="h-80">
          <h3 className="mb-4 font-medium">Revenue Trend (Line)</h3>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={revenueData}>
              <XAxis dataKey="vendorName" hide />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#0284c7" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="h-96">
        <h3 className="mb-4 font-medium">Revenue Share (Pie)</h3>
        <ResponsiveContainer width="100%" height="90%">
          <PieChart>
            <Pie data={revenueData} dataKey="revenue" nameKey="vendorName" outerRadius={120}>
              {revenueData.map((_, index) => (
                <Cell key={`slice-${index}`} fill={palette[index % palette.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}