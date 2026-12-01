import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "offwhite" | "subtle";
  children: React.ReactNode;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className = "", variant = "surface", children, ...props }, ref) => {
    const variantStyles = {
      surface: "bg-white border-[#E5E7EB]",
      offwhite: "bg-[#F8F9FB] border-[#E5E7EB]",
      subtle: "bg-[#F3F4F6] border-[#D1D5DB]",
    };

    return (
      <div
        ref={ref}
        className={`rounded-[12px] border p-6 text-[#0F1117] transition-all duration-200 ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";
