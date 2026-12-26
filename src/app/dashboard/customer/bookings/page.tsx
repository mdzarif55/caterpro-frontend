"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = () => {
    setLoading(true);
    apiRequest<Booking[]>("/bookings/my", { auth: true })
      .then((res) => setBookings(res.data))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load bookings"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this pending booking request?")) return;
    setCancellingId(id);
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: "PATCH", auth: true });
      toast.success("Booking cancelled");
      loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">My Bookings</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Track your catering requests, monitor event progress, and pay securely after completion.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No bookings found"
          description="Once you submit a catering package booking, it will appear here."
          action={
            <Link href="/packages">
              <Button>Browse Packages</Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Package & Code</th>
                  <th className="px-5 py-3.5 font-medium">Event Date</th>
                  <th className="px-5 py-3.5 font-medium">Location</th>
                  <th className="px-5 py-3.5 font-medium">Guests</th>
                  <th className="px-5 py-3.5 font-medium">Total</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Payment</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae8e1]">
                {bookings.map((b) => {
                  const bs = getBookingStatusMeta(b.bookingStatus);
                  const ps = getPaymentStatusMeta(b.paymentStatus);
                  return (
                    <tr key={b.id} className="hover:bg-[#faf8f3]/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#252a27]">{b.packageSnapshot.name}</p>
                        <p className="text-xs text-[#777d77]">{b.bookingCode}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#777d77] whitespace-nowrap">
                        {formatDate(b.eventDate)}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#777d77] max-w-[180px] truncate">
                        {b.eventLocation}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#252a27]">{b.guestCount}</td>
                      <td className="px-5 py-4 font-semibold text-[#173d32] whitespace-nowrap">
                        {formatBDT(b.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={bs.className}>{bs.label}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={ps.className}>{ps.label}</Badge>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                        {b.bookingStatus === "pending" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-[#d94b4b] hover:bg-rose-50"
                            disabled={cancellingId === b.id}
                            onClick={() => handleCancel(b.id)}
                          >
                            Cancel
                          </Button>
                        )}
                        <Link href={`/dashboard/customer/bookings/${b.id}`}>
                          <Button
                            size="sm"
                            variant={
                              b.bookingStatus === "completed" && b.paymentStatus !== "paid"
                                ? "gold"
                                : "secondary"
                            }
                          >
                            {b.bookingStatus === "completed" && b.paymentStatus !== "paid"
                              ? "Pay Now"
                              : "View"}
                          </Button>
                        </Link>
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
