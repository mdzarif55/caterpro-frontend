"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate, getPaymentStatusMeta } from "@/lib/utils";
import type { Transaction } from "@/types";

export default function AdminTransactionsPage() {
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const q = status !== "all" ? `?status=${status}` : "";
    apiRequest<Transaction[]>(`/payments/admin${q}`, { auth: true })
      .then((res) => setTxns(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleRefund = async (transactionId: string) => {
    const refundRef = prompt("Enter confirmed SSLCommerz/bank refund reference ID:");
    if (!refundRef) return;
    const reason = prompt("Enter refund reason:");
    if (!reason) return;
    try {
      await apiRequest(`/payments/admin/${encodeURIComponent(transactionId)}/refund`, {
        method: "POST",
        auth: true,
        body: JSON.stringify({ refundRef, reason }),
      });
      toast.success("Transaction marked Refunded");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Refund failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#102b24]">Transaction Management</h1>
          <p className="mt-1 text-sm text-[#777d77]">
            Verified SSLCommerz transactions and admin-controlled refund reconciliation.
          </p>
        </div>
        <div className="w-48">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Transaction ID</th>
                  <th className="px-5 py-3.5 font-medium">Customer</th>
                  <th className="px-5 py-3.5 font-medium">Booking</th>
                  <th className="px-5 py-3.5 font-medium">Amount</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Date</th>
                  <th className="px-5 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae8e1]">
                {txns.map((t) => {
                  const st = getPaymentStatusMeta(t.status);
                  return (
                    <tr key={t.id}>
                      <td className="px-5 py-4 font-mono text-xs">{t.transactionId}</td>
                      <td className="px-5 py-4">{t.customerName}</td>
                      <td className="px-5 py-4 text-xs text-[#777d77]">{t.bookingCode}</td>
                      <td className="px-5 py-4 font-semibold text-[#173d32]">
                        {formatBDT(t.amount)} {t.currency}
                      </td>
                      <td className="px-5 py-4">
                        <Badge className={st.className}>{st.label}</Badge>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#777d77]">
                        {formatDate(t.verifiedAt || t.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {t.status === "paid" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-[#d94b4b]"
                            onClick={() => handleRefund(t.transactionId)}
                          >
                            Record Refund
                          </Button>
                        ) : (
                          <span className="text-xs text-[#777d77]">—</span>
                        )}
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
