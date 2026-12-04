import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "darkOutline";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-all duration-200 focus-ring-red disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

    const variantStyles = {
      primary:
        "bg-[#CC0001] text-white hover:bg-[#A80001] active:bg-[#8A0001] shadow-sm border border-transparent",
      secondary:
        "bg-[#F8F9FB] text-[#0E0F09] hover:bg-[#E5E7EB] border border-[#E5E7EB] hover:border-[#D1D5DB]",
      outline:
        "bg-white text-[#0E0F09] border border-[#D1D5DB] hover:bg-[#F8F9FB] hover:border-[#0E0F09]",
      darkOutline:
        "bg-transparent text-[#0E0F09] border-2 border-[#0E0F09] hover:bg-[#0E0F09] hover:text-white",
      ghost:
        "bg-transparent text-[#CC0001] hover:bg-[#FCD6D8] border border-transparent",
    };

    const sizeStyles = {
      sm: "h-9 px-3.5 text-xs rounded-[6px] gap-1.5",
      md: "h-11 px-5 text-sm rounded-[8px] gap-2",
      lg: "h-13 px-7 text-base rounded-[8px] gap-2.5",
    };

    const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

    return (
      <button ref={ref} disabled={disabled} className={combinedClassName} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
