"use client";

import { CheckCircle2, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Transaction } from "@/types";

function ResultContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "failed";
  const tranId = searchParams.get("tranId") || "";
  const [txn, setTxn] = useState<Transaction | null>(null);

  useEffect(() => {
    if (!tranId) return;
    apiRequest<Transaction>(`/payments/receipt/${encodeURIComponent(tranId)}`, {
      auth: true,
    })
      .then((res) => setTxn(res.data))
      .catch(() => {});
  }, [tranId]);

  const isSuccess = status === "success";
  const isCancelled = status === "cancelled";

  return (
    <div className="mx-auto max-w-xl py-8">
      <div className="rounded-2xl border border-[#eae8e1] bg-white p-8 text-center shadow-sm">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
            isSuccess
              ? "bg-emerald-50 text-[#21865a]"
              : isCancelled
              ? "bg-amber-50 text-amber-600"
              : "bg-rose-50 text-[#d94b4b]"
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="h-9 w-9" />
          ) : isCancelled ? (
            <AlertCircle className="h-9 w-9" />
          ) : (
            <XCircle className="h-9 w-9" />
          )}
        </div>

        <h1 className="mt-5 font-display text-3xl text-[#102b24]">
          {isSuccess
            ? "Payment Verified"
            : isCancelled
            ? "Payment Cancelled"
            : "Payment Unsuccessful"}
        </h1>
        <p className="mt-2 text-sm text-[#777d77]">
          {isSuccess
            ? "Your SSLCommerz transaction has been cryptographically verified by our server."
            : isCancelled
            ? "You cancelled the checkout session. You can retry payment anytime from your booking details."
            : "We could not verify this payment. No amount has been marked Paid on your booking."}
        </p>

        {txn && (
          <div className="mt-6 rounded-xl border border-[#eae8e1] bg-[#faf8f3] p-5 text-left text-sm space-y-2.5">
            <div className="flex justify-between">
              <span className="text-[#777d77]">Transaction ID</span>
              <span className="font-mono text-xs font-semibold text-[#252a27]">
                {txn.transactionId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777d77]">Booking Code</span>
              <span className="font-medium text-[#252a27]">{txn.bookingCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777d77]">Amount</span>
              <span className="font-bold text-[#173d32]">
                {formatBDT(txn.amount)} {txn.currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777d77]">Status</span>
              <span className="font-semibold uppercase text-xs">{txn.status}</span>
            </div>
            {txn.verifiedAt && (
              <div className="flex justify-between">
                <span className="text-[#777d77]">Verified On</span>
                <span className="text-xs text-[#252a27]">
                  {formatDate(txn.verifiedAt, "MMM d, yyyy h:mm a")}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <Link href="/dashboard/customer/bookings">
            <Button>
              Back to My Bookings
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Verifying...</div>}>
      <ResultContent />
    </Suspense>
  );
}
