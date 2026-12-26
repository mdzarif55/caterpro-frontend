import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 transition-shadow hover:shadow-sm",
        accent
          ? "border-[#173d32] bg-[#173d32] text-white"
          : "border-[#eae8e1] bg-white text-[#252a27]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "text-xs font-medium uppercase tracking-wider",
            accent ? "text-white/75" : "text-[#777d77]"
          )}
        >
          {label}
        </p>
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
            accent
              ? "bg-white/10 text-[#c6a46c]"
              : "bg-[#faf8f3] text-[#173d32] border border-[#eae8e1]"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 font-display text-3xl tracking-tight">{value}</p>
      {hint && (
        <p
          className={cn(
            "mt-1 text-xs",
            accent ? "text-white/65" : "text-[#777d77]"
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
