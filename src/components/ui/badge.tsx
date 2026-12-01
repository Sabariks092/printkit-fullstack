import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "brand" | "neutral" | "success" | "warning" | "info";
  children: React.ReactNode;
}

export const Badge = ({ className = "", variant = "brand", children, ...props }: BadgeProps) => {
  const variantStyles = {
    brand: "bg-[#FCD6D8] text-[#ED1B23] border-[#ED1B23]/20",
    neutral: "bg-[#F3F4F6] text-[#0F1117] border-[#E5E7EB]",
    success: "bg-emerald-50 text-[#247A45] border-emerald-200",
    warning: "bg-amber-50 text-[#B77900] border-amber-200",
    info: "bg-sky-50 text-[#315E8C] border-sky-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] border text-xs font-semibold ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
