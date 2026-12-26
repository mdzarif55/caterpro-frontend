"use client";

import { CheckCircle2, Clock, CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge, Skeleton } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate, getPaymentStatusMeta } from "@/lib/utils";
import type { Transaction } from "@/types";

interface ManagerPaymentsData {
  transactions: Transaction[];
  summary: {
    revenueReceived: number;
    successfulCount: number;
    pendingPaymentsAmount: number;
    awaitingPaymentCount: number;
  };
}

export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ManagerPaymentsData>("/payments/manager", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Payments & Revenue</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          All payment statuses are updated exclusively by verified SSLCommerz server callbacks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Revenue Received"
          value={formatBDT(data?.summary.revenueReceived ?? 0)}
          icon={CreditCard}
          accent
        />
        <StatCard
          label="Successful Transactions"
          value={data?.summary.successfulCount ?? 0}
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending Payments"
          value={formatBDT(data?.summary.pendingPaymentsAmount ?? 0)}
          hint={`${data?.summary.awaitingPaymentCount ?? 0} completed event(s)`}
          icon={Clock}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
              <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                <th className="px-5 py-3.5 font-medium">Transaction ID</th>
                <th className="px-5 py-3.5 font-medium">Customer</th>
                <th className="px-5 py-3.5 font-medium">Booking</th>
                <th className="px-5 py-3.5 font-medium">Amount</th>
                <th className="px-5 py-3.5 font-medium">Method</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eae8e1]">
              {(data?.transactions || []).map((t) => {
                const st = getPaymentStatusMeta(t.status);
                return (
                  <tr key={t.id}>
                    <td className="px-5 py-4 font-mono text-xs">{t.transactionId}</td>
                    <td className="px-5 py-4">{t.customerName}</td>
                    <td className="px-5 py-4 text-xs text-[#777d77]">{t.bookingCode}</td>
                    <td className="px-5 py-4 font-semibold text-[#173d32]">
                      {formatBDT(t.amount)}
                    </td>
                    <td className="px-5 py-4 text-xs">{t.paymentMethod || "SSLCommerz"}</td>
                    <td className="px-5 py-4">
                      <Badge className={st.className}>{st.label}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#777d77]">
                      {formatDate(t.verifiedAt || t.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!data?.transactions?.length && (
            <p className="py-12 text-center text-sm text-[#777d77]">
              No payment transactions recorded yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
