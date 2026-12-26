"use client";

import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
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
import type { Booking, BookingStatus } from "@/types";

const NEXT_STEP: Partial<Record<BookingStatus, { status: string; label: string }>> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in_progress", label: "Mark In Progress" },
  in_progress: { status: "completed", label: "Mark Completed" },
};

export default function ManagerEventsPage() {
  const [events, setEvents] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadEvents = () => {
    setLoading(true);
    apiRequest<Booking[]>("/bookings/manager?status=events", { auth: true })
      .then((res) => setEvents(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const advanceStatus = async (id: string, nextStatus: string) => {
    setUpdatingId(id);
    try {
      await apiRequest(`/bookings/${id}/event-status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(
        nextStatus === "completed"
          ? "Event marked Completed! Customer can now pay securely via SSLCommerz."
          : `Event status updated to ${nextStatus.replace("_", " ")}`
      );
      loadEvents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Event Management</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Advance confirmed events through: Confirmed → Preparation → In Progress → Completed.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No active events"
          description="Accepted booking requests appear here so you can manage preparation and completion."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {events.map((ev) => {
            const bs = getBookingStatusMeta(ev.bookingStatus);
            const ps = getPaymentStatusMeta(ev.paymentStatus);
            const next = NEXT_STEP[ev.bookingStatus];
            return (
              <div
                key={ev.id}
                className="rounded-2xl border border-[#eae8e1] bg-white p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#777d77]">{ev.bookingCode}</span>
                    <div className="flex gap-2">
                      <Badge className={bs.className}>{bs.label}</Badge>
                      <Badge className={ps.className}>{ps.label}</Badge>
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-xl text-[#102b24]">
                    {ev.packageSnapshot.name}
                  </h3>
                  <p className="text-xs text-[#777d77]">Host: {ev.customerName}</p>

                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#777d77]">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-[#c6a46c]" />
                      {formatDate(ev.eventDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#c6a46c]" />
                      {ev.guestCount} guests
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#c6a46c]" />
                      {ev.eventLocation}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#eae8e1] pt-4">
                  <span className="font-semibold text-[#173d32]">
                    {formatBDT(ev.totalAmount)} BDT
                  </span>
                  {next ? (
                    <Button
                      size="sm"
                      disabled={updatingId === ev.id}
                      onClick={() => advanceStatus(ev.id, next.status)}
                    >
                      {next.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <span className="text-xs font-medium text-[#21865a]">
                      {ev.paymentStatus === "paid"
                        ? "Completed & Paid"
                        : "Awaiting Customer Payment"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
