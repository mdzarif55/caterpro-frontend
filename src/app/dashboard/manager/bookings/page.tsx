"use client";

import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadBookings = () => {
    setLoading(true);
    apiRequest<Booking[]>("/bookings/manager", { auth: true })
      .then((res) => setBookings(res.data))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const respond = async (id: string, action: "accept" | "reject") => {
    setBusyId(id);
    try {
      await apiRequest(`/bookings/${id}/respond`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ action }),
      });
      toast.success(action === "accept" ? "Booking confirmed!" : "Booking rejected");
      loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Booking Requests</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Accept or reject incoming fixed-price requests. Package prices and payment statuses cannot be edited manually.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Customer</th>
                  <th className="px-5 py-3.5 font-medium">Package & Event</th>
                  <th className="px-5 py-3.5 font-medium">Date & Location</th>
                  <th className="px-5 py-3.5 font-medium">Guests / Total</th>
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
                    <tr key={b.id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#252a27]">{b.customerName}</p>
                        <p className="text-xs text-[#777d77]">{b.customerEmail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#252a27]">{b.packageSnapshot.name}</p>
                        <p className="text-xs text-[#777d77]">{b.eventType} · {b.bookingCode}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#777d77]">
                        <p>{formatDate(b.eventDate)}</p>
                        <p className="max-w-[180px] truncate">{b.eventLocation}</p>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <p className="font-semibold text-[#173d32]">{formatBDT(b.totalAmount)}</p>
                        <p className="text-[#777d77]">{b.guestCount} guests</p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={bs.className}>{bs.label}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={ps.className}>{ps.label}</Badge>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        {b.bookingStatus === "pending" ? (
                          <div className="inline-flex gap-2">
                            <Button
                              size="sm"
                              disabled={busyId === b.id}
                              onClick={() => respond(b.id, "accept")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-[#d94b4b] hover:bg-rose-50"
                              disabled={busyId === b.id}
                              onClick={() => respond(b.id, "reject")}
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#777d77]">Processed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {bookings.length === 0 && (
              <p className="py-12 text-center text-sm text-[#777d77]">
                No booking requests yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
