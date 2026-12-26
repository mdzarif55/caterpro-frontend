"use client";

import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, Skeleton } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusMeta,
  getPaymentStatusMeta,
} from "@/lib/utils";
import type { Booking } from "@/types";

interface CustomerAnalytics {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalAmountPaid: number;
  recentBookings: Booking[];
  upcomingEvent: Booking | null;
}

export default function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<CustomerAnalytics>("/analytics/customer", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c6a46c]">
            Welcome Back
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#102b24]">
            Customer Dashboard
          </h1>
        </div>
        <Link href="/packages">
          <Button>
            Browse Catering Packages
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Bookings"
          value={data?.totalBookings ?? 0}
          icon={CalendarDays}
        />
        <StatCard
          label="Pending Requests"
          value={data?.pendingRequests ?? 0}
          icon={Clock}
        />
        <StatCard
          label="Confirmed Events"
          value={data?.confirmedBookings ?? 0}
          icon={CalendarCheck}
        />
        <StatCard
          label="Completed"
          value={data?.completedEvents ?? 0}
          icon={CheckCircle2}
        />
        <StatCard
          label="Total Paid"
          value={formatBDT(data?.totalAmountPaid ?? 0)}
          icon={CreditCard}
          accent
        />
      </div>

      {/* Upcoming Event */}
      {data?.upcomingEvent && (
        <div className="rounded-2xl border border-[#c6a46c]/40 bg-white p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#c6a46c]">
                Next Upcoming Event
              </p>
              <h2 className="mt-1 font-display text-2xl text-[#102b24]">
                {data.upcomingEvent.packageSnapshot.name}
              </h2>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#777d77]">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5 text-[#173d32]" />
                  {formatDate(data.upcomingEvent.eventDate)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#173d32]" />
                  {data.upcomingEvent.eventLocation}
                </span>
              </div>
            </div>
            <Link href={`/dashboard/customer/bookings/${data.upcomingEvent.id}`}>
              <Button variant="secondary" size="sm">
                View Event Progress
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-[#102b24]">Recent Bookings</h2>
          <Link
            href="/dashboard/customer/bookings"
            className="text-xs font-semibold text-[#173d32] hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="mt-5">
          {!data?.recentBookings?.length ? (
            <EmptyState
              icon={<CalendarDays className="h-6 w-6" />}
              title="No bookings yet"
              description="Explore our curated catering packages and submit your first event booking request."
              action={
                <Link href="/packages">
                  <Button size="sm">Explore Packages</Button>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eae8e1] text-xs uppercase tracking-wider text-[#777d77]">
                    <th className="pb-3 font-medium">Package</th>
                    <th className="pb-3 font-medium">Event Date</th>
                    <th className="pb-3 font-medium">Guests</th>
                    <th className="pb-3 font-medium">Total</th>
                    <th className="pb-3 font-medium">Booking</th>
                    <th className="pb-3 font-medium">Payment</th>
                    <th className="pb-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eae8e1]">
                  {data.recentBookings.map((b) => {
                    const bs = getBookingStatusMeta(b.bookingStatus);
                    const ps = getPaymentStatusMeta(b.paymentStatus);
                    return (
                      <tr key={b.id} className="hover:bg-[#faf8f3]/60">
                        <td className="py-3.5 pr-4">
                          <p className="font-medium text-[#252a27]">
                            {b.packageSnapshot.name}
                          </p>
                          <p className="text-xs text-[#777d77]">{b.bookingCode}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#777d77]">
                          {formatDate(b.eventDate)}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#252a27]">
                          {b.guestCount}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-[#173d32]">
                          {formatBDT(b.totalAmount)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge className={bs.className}>{bs.label}</Badge>
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge className={ps.className}>{ps.label}</Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            href={`/dashboard/customer/bookings/${b.id}`}
                            className="text-xs font-semibold text-[#173d32] hover:underline"
                          >
                            {b.bookingStatus === "completed" && b.paymentStatus !== "paid"
                              ? "Pay Now →"
                              : "Details →"}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
