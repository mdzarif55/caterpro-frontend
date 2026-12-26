"use client";

import { useEffect, useState } from "react";
import { Badge, Skeleton } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusMeta,
  getPaymentStatusMeta,
} from "@/lib/utils";
import type { Booking } from "@/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (bookingStatus !== "all") params.set("bookingStatus", bookingStatus);
    if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);

    apiRequest<Booking[]>(`/bookings/admin?${params.toString()}`, { auth: true })
      .then((res) => setBookings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, bookingStatus, paymentStatus]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">All Bookings</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Monitor platform-wide bookings, event statuses, and payment completion.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer, email, or code..."
        />
        <Select value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)}>
          <option value="all">All Booking Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparation">Preparation</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </Select>
        <Select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
          <option value="all">All Payment Statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Code</th>
                  <th className="px-5 py-3.5 font-medium">Customer</th>
                  <th className="px-5 py-3.5 font-medium">Package</th>
                  <th className="px-5 py-3.5 font-medium">Date</th>
                  <th className="px-5 py-3.5 font-medium">Total</th>
                  <th className="px-5 py-3.5 font-medium">Booking</th>
                  <th className="px-5 py-3.5 font-medium">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae8e1]">
                {bookings.map((b) => {
                  const bs = getBookingStatusMeta(b.bookingStatus);
                  const ps = getPaymentStatusMeta(b.paymentStatus);
                  return (
                    <tr key={b.id}>
                      <td className="px-5 py-4 font-mono text-xs">{b.bookingCode}</td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#252a27]">{b.customerName}</p>
                        <p className="text-xs text-[#777d77]">{b.customerEmail}</p>
                      </td>
                      <td className="px-5 py-4 text-xs">{b.packageSnapshot.name}</td>
                      <td className="px-5 py-4 text-xs text-[#777d77]">
                        {formatDate(b.eventDate)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#173d32]">
                        {formatBDT(b.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={bs.className}>{bs.label}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={ps.className}>{ps.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
