"use client";

import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Package,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusMeta,
  getPaymentStatusMeta,
} from "@/lib/utils";
import type { Booking } from "@/types";

interface ManagerOverview {
  totalPackages: number;
  totalBookingRequests: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  revenueReceived: number;
  successfulTransactions: number;
  awaitingPaymentCount: number;
  pendingPaymentsAmount: number;
  recentBookings: Booking[];
}

export default function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ManagerOverview>("/analytics/manager", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Business Overview
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#102b24]">
            Manager Dashboard
          </h1>
        </div>
        <Link href="/dashboard/manager/packages">
          <Button>Manage Packages & Menus</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Revenue Received"
          value={formatBDT(data?.revenueReceived ?? 0)}
          hint={`${data?.successfulTransactions ?? 0} verified SSLCommerz transaction(s)`}
          icon={TrendingUp}
          accent
        />
        <StatCard
          label="Awaiting Payment"
          value={formatBDT(data?.pendingPaymentsAmount ?? 0)}
          hint={`${data?.awaitingPaymentCount ?? 0} completed event(s) unpaid`}
          icon={Clock}
        />
        <StatCard
          label="Active Packages"
          value={data?.totalPackages ?? 0}
          icon={Package}
        />
        <StatCard
          label="Booking Requests"
          value={data?.totalBookingRequests ?? 0}
          hint={`${data?.pendingRequests ?? 0} pending review`}
          icon={CalendarDays}
        />
        <StatCard
          label="Confirmed Events"
          value={data?.confirmedBookings ?? 0}
          icon={CalendarCheck}
        />
        <StatCard
          label="Completed Events"
          value={data?.completedEvents ?? 0}
          icon={CheckCircle2}
        />
      </div>

      <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-[#102b24]">Recent Requests</h2>
          <Link
            href="/dashboard/manager/bookings"
            className="text-xs font-semibold text-[#173d32] hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#eae8e1] text-xs uppercase tracking-wider text-[#777d77]">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Package</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eae8e1]">
              {(data?.recentBookings || []).map((b) => {
                const bs = getBookingStatusMeta(b.bookingStatus);
                const ps = getPaymentStatusMeta(b.paymentStatus);
                return (
                  <tr key={b.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#252a27]">{b.customerName}</p>
                      <p className="text-xs text-[#777d77]">{b.bookingCode}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#252a27]">
                      {b.packageSnapshot.name}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#777d77]">
                      {formatDate(b.eventDate)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#173d32]">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge className={bs.className}>{bs.label}</Badge>
                    </td>
                    <td className="py-3">
                      <Badge className={ps.className}>{ps.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!data?.recentBookings?.length && (
            <p className="py-8 text-center text-sm text-[#777d77]">
              No booking requests received yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
