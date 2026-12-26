import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173d32]/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#173d32] text-white hover:bg-[#102b24] shadow-sm",
        gold: "bg-[#c6a46c] text-[#102b24] hover:bg-[#b89459] font-semibold shadow-sm",
        secondary: "bg-[#faf8f3] text-[#173d32] border border-[#eae8e1] hover:bg-[#f2eee5]",
        outline:
          "border border-[#173d32] text-[#173d32] bg-transparent hover:bg-[#173d32] hover:text-white",
        ghost: "text-[#252a27] hover:bg-[#faf8f3] hover:text-[#173d32]",
        danger: "bg-[#d94b4b] text-white hover:bg-[#c13e3e] shadow-sm",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        default: "h-10 px-5 py-2",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
