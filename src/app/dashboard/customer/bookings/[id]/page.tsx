"use client";

import { jsPDF } from "jspdf";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import {
  formatBDT,
  formatDate,
  getBookingStatusMeta,
  getPaymentStatusMeta,
} from "@/lib/utils";
import type { Booking } from "@/types";

const WORKFLOW_STEPS = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

export default function CustomerBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBooking = () => {
    if (!params?.id) return;
    setLoading(true);
    apiRequest<Booking>(`/bookings/${params.id}`, { auth: true })
      .then((res) => setBooking(res.data))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Booking not found"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id]);

  const handlePayNow = async () => {
    if (!booking) return;
    setPaying(true);
    try {
      const res = await apiRequest<{ gatewayPageURL: string }>("/payments/init", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ bookingId: booking.id }),
      });
      if (res.data.gatewayPageURL) {
        window.location.href = res.data.gatewayPageURL;
      } else {
        toast.error("Payment gateway did not return a checkout URL.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to initiate payment");
    } finally {
      setPaying(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setSubmittingReview(true);
    try {
      await apiRequest("/reviews", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ bookingId: booking.id, rating, comment }),
      });
      toast.success("Thank you for your verified review!");
      setComment("");
      loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!booking) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("CaterPro Booking Summary", 20, 22);
    doc.setFontSize(11);
    doc.text(`Booking Code: ${booking.bookingCode}`, 20, 34);
    doc.text(`Package: ${booking.packageSnapshot.name}`, 20, 42);
    doc.text(`Event Type: ${booking.eventType}`, 20, 50);
    doc.text(`Event Date: ${formatDate(booking.eventDate)}`, 20, 58);
    doc.text(`Location: ${booking.eventLocation}`, 20, 66);
    doc.text(`Guests: ${booking.guestCount}`, 20, 74);
    doc.text(`Price Per Person: BDT ${booking.pricePerPerson}`, 20, 82);
    doc.text(`Total Amount: BDT ${booking.totalAmount}`, 20, 90);
    doc.text(`Booking Status: ${booking.bookingStatus.toUpperCase()}`, 20, 98);
    doc.text(`Payment Status: ${booking.paymentStatus.toUpperCase()}`, 20, 106);
    if (booking.paidTransactionId) {
      doc.text(`Transaction ID: ${booking.paidTransactionId}`, 20, 114);
    }
    doc.save(`${booking.bookingCode}-summary.pdf`);
  };

  if (loading) return <Skeleton className="h-96 w-full" />;
  if (!booking) return <p className="text-sm text-[#777d77]">Booking not found.</p>;

  const bs = getBookingStatusMeta(booking.bookingStatus);
  const ps = getPaymentStatusMeta(booking.paymentStatus);
  const currentStepIdx = WORKFLOW_STEPS.findIndex((s) => s.key === booking.bookingStatus);
  const canPay =
    booking.bookingStatus === "completed" && booking.paymentStatus !== "paid";
  const canReview =
    booking.bookingStatus === "completed" &&
    booking.paymentStatus === "paid" &&
    !booking.review;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-1.5 text-sm text-[#777d77] hover:text-[#173d32]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Bookings
        </Link>
        <Button variant="secondary" size="sm" onClick={handleDownloadPdf}>
          <Download className="h-4 w-4" />
          Download PDF Summary
        </Button>
      </div>

      {/* Prominent Payment CTA ONLY when eligible */}
      {canPay && (
        <div className="rounded-2xl border border-[#c6a46c] bg-[#173d32] p-6 text-white shadow-md">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#c6a46c]">
                Service Completed — Payment Ready
              </p>
              <h2 className="mt-1 font-display text-2xl">
                Total Payable: {formatBDT(booking.totalAmount)} BDT
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/75">
                <Lock className="h-3.5 w-3.5 text-[#c6a46c]" />
                Secure full checkout via SSLCommerz. Verified server-side.
              </p>
            </div>
            <Button variant="gold" size="lg" onClick={handlePayNow} disabled={paying}>
              <CreditCard className="h-4 w-4" />
              {paying ? "Connecting to SSLCommerz..." : "Pay Securely via SSLCommerz"}
            </Button>
          </div>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#777d77]">{booking.bookingCode}</p>
            <h1 className="mt-1 font-display text-3xl text-[#102b24]">
              {booking.packageSnapshot.name}
            </h1>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#777d77]">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5 text-[#c6a46c]" />
                {formatDate(booking.eventDate)}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#c6a46c]" />
                {booking.eventLocation}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-[#c6a46c]" />
                {booking.guestCount} guests
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={bs.className}>{bs.label}</Badge>
            <Badge className={ps.className}>Payment: {ps.label}</Badge>
          </div>
        </div>

        {/* Status Timeline */}
        {currentStepIdx >= 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {WORKFLOW_STEPS.map((step, i) => {
              const reached = i <= currentStepIdx;
              return (
                <div
                  key={step.key}
                  className={`rounded-xl border p-3 text-center ${
                    reached
                      ? "border-[#173d32] bg-[#173d32]/5 text-[#173d32]"
                      : "border-[#eae8e1] bg-[#faf8f3] text-[#777d77]"
                  }`}
                >
                  <CheckCircle2
                    className={`mx-auto h-4 w-4 ${
                      reached ? "text-[#21865a]" : "text-[#d2cec4]"
                    }`}
                  />
                  <p className="mt-1.5 text-xs font-semibold">{step.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pricing & Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#eae8e1] bg-white p-6">
          <h2 className="font-display text-xl text-[#102b24]">Included Menu Snapshot</h2>
          <p className="mt-1 text-xs text-[#777d77]">
            Locked at the time of booking to preserve exact pricing and dishes.
          </p>
          <div className="mt-4 divide-y divide-[#eae8e1]">
            {booking.packageSnapshot.menuItems.map((item) => (
              <div key={item.id} className="flex items-start justify-between py-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-[#252a27]">{item.name}</p>
                  <p className="text-xs text-[#777d77]">{item.description}</p>
                </div>
                <Badge className="bg-[#faf8f3] text-[#173d32] border-[#eae8e1]">
                  {item.foodCategory}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#eae8e1] bg-white p-6">
            <h2 className="font-display text-xl text-[#102b24]">Pricing Breakdown</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#777d77]">Price per person</span>
                <span className="font-medium">{formatBDT(booking.pricePerPerson)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777d77]">Guest count</span>
                <span className="font-medium">{booking.guestCount}</span>
              </div>
              <div className="flex justify-between border-t border-[#eae8e1] pt-3 text-base font-bold text-[#173d32]">
                <span>Total Amount</span>
                <span>{formatBDT(booking.totalAmount)} BDT</span>
              </div>
            </div>
            {booking.paidTransactionId && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900 border border-emerald-200">
                <ShieldCheck className="h-4 w-4 text-[#21865a] shrink-0" />
                <span>
                  Verified Transaction: <strong>{booking.paidTransactionId}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Review Form (only eligible after completed + paid) */}
          {canReview && (
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-[#eae8e1] bg-white p-6 space-y-4"
            >
              <h2 className="font-display text-xl text-[#102b24]">Leave a Review</h2>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        n <= rating ? "fill-[#c6a46c] text-[#c6a46c]" : "text-stone-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="review-comment">Your Experience</Label>
                <Textarea
                  id="review-comment"
                  required
                  minLength={10}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how the food and catering service went..."
                />
              </div>
              <Button type="submit" disabled={submittingReview} className="w-full">
                {submittingReview ? "Submitting..." : "Submit Verified Review"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
