import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(
      "flex h-10 w-full rounded-lg border border-[#eae8e1] bg-white px-3.5 py-2 text-sm text-[#252a27] placeholder:text-[#777d77]/70 transition-colors focus-visible:outline-none focus-visible:border-[#173d32] focus-visible:ring-2 focus-visible:ring-[#173d32]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[100px] w-full rounded-lg border border-[#eae8e1] bg-white px-3.5 py-2.5 text-sm text-[#252a27] placeholder:text-[#777d77]/70 transition-colors focus-visible:outline-none focus-visible:border-[#173d32] focus-visible:ring-2 focus-visible:ring-[#173d32]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    className={cn(
      "flex h-10 w-full rounded-lg border border-[#eae8e1] bg-white px-3.5 py-2 text-sm text-[#252a27] transition-colors focus-visible:outline-none focus-visible:border-[#173d32] focus-visible:ring-2 focus-visible:ring-[#173d32]/15 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    ref={ref}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-sm font-medium text-[#252a27] leading-none", className)}
      {...props}
    />
  );
}
