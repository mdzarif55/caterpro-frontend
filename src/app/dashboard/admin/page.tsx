"use client";

import {
  CalendarDays,
  CheckCircle2,
  Package,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { Skeleton } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

interface AdminAnalytics {
  summary: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    totalBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
    successfulTransactions: number;
  };
  bookingStatusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; transactions: number }[];
  bookingTrends: { month: string; bookings: number }[];
  popularPackages: {
    packageId: string;
    name: string;
    bookings: number;
    totalValue: number;
  }[];
}

const PIE_COLORS = ["#173d32", "#c6a46c", "#21865a", "#5f8a7d", "#8b948e", "#d94b4b"];

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AdminAnalytics>("/analytics/admin", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  const s = data?.summary;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
          Platform Administration
        </p>
        <h1 className="mt-1 font-display text-3xl text-[#102b24]">Admin Overview</h1>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Revenue Received"
          value={formatBDT(s?.totalRevenueReceived ?? 0)}
          hint={`${s?.successfulTransactions ?? 0} verified transactions`}
          icon={TrendingUp}
          accent
        />
        <StatCard label="Total Customers" value={s?.totalCustomers ?? 0} icon={Users} />
        <StatCard label="Catering Managers" value={s?.totalManagers ?? 0} icon={Store} />
        <StatCard label="Total Packages" value={s?.totalPackages ?? 0} icon={Package} />
        <StatCard label="Total Bookings" value={s?.totalBookings ?? 0} icon={CalendarDays} />
        <StatCard
          label="Completed Events"
          value={s?.completedEvents ?? 0}
          icon={CheckCircle2}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
          <h2 className="font-display text-xl text-[#102b24]">Monthly Revenue (BDT)</h2>
          <div className="mt-4 h-72 w-full">
            {data?.monthlyRevenue?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eae8e1" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#173d32" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#777d77]">
                No verified revenue data yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
          <h2 className="font-display text-xl text-[#102b24]">Booking Trends</h2>
          <div className="mt-4 h-72 w-full">
            {data?.bookingTrends?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.bookingTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eae8e1" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    stroke="#c6a46c"
                    strokeWidth={3}
                    dot={{ fill: "#173d32" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#777d77]">
                No booking trend data yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
          <h2 className="font-display text-xl text-[#102b24]">
            Booking Status Distribution
          </h2>
          <div className="mt-4 h-72 w-full">
            {data?.bookingStatusDistribution?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.bookingStatusDistribution}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {data.bookingStatusDistribution.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#777d77]">
                No bookings recorded yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
          <h2 className="font-display text-xl text-[#102b24]">Popular Packages</h2>
          <div className="mt-4 h-72 w-full">
            {data?.popularPackages?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.popularPackages} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#eae8e1" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#c6a46c" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#777d77]">
                No package booking data yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
