import { clsx, type ClassValue } from "clsx";
import { format } from "date-fns";
import { twMerge } from "tailwind-merge";
import type { BookingStatus, PaymentStatus, TransactionStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `৳${value.toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(dateStr: string | Date | undefined, fmt = "MMM d, yyyy"): string {
  if (!dateStr) return "—";
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  if (Number.isNaN(d.getTime())) return "—";
  return format(d, fmt);
}

export function getBookingStatusMeta(status: BookingStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case "pending":
      return { label: "Pending Review", className: "bg-amber-50 text-amber-800 border-amber-200" };
    case "confirmed":
      return { label: "Confirmed", className: "bg-emerald-50 text-emerald-800 border-emerald-200" };
    case "preparation":
      return { label: "Preparation", className: "bg-sky-50 text-sky-800 border-sky-200" };
    case "in_progress":
      return { label: "In Progress", className: "bg-indigo-50 text-indigo-800 border-indigo-200" };
    case "completed":
      return { label: "Completed", className: "bg-[#173d32]/10 text-[#173d32] border-[#173d32]/25" };
    case "rejected":
      return { label: "Rejected", className: "bg-rose-50 text-rose-700 border-rose-200" };
    case "cancelled":
      return { label: "Cancelled", className: "bg-stone-100 text-stone-600 border-stone-200" };
    default:
      return { label: status, className: "bg-stone-100 text-stone-700 border-stone-200" };
  }
}

export function getPaymentStatusMeta(status: PaymentStatus | TransactionStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case "paid":
      return { label: "Paid", className: "bg-emerald-50 text-emerald-800 border-emerald-200" };
    case "pending":
      return { label: "Pending", className: "bg-amber-50 text-amber-800 border-amber-200" };
    case "failed":
      return { label: "Failed", className: "bg-rose-50 text-rose-700 border-rose-200" };
    case "refunded":
      return { label: "Refunded", className: "bg-purple-50 text-purple-800 border-purple-200" };
    case "cancelled":
      return { label: "Cancelled", className: "bg-stone-100 text-stone-600 border-stone-200" };
    default:
      return { label: "Unpaid", className: "bg-stone-100 text-stone-600 border-stone-200" };
  }
}

export function getDashboardPathByRole(role?: string): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
}
