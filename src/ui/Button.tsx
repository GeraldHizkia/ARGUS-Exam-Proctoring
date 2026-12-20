import * as React from "react"
import Link from "next/link"

export type ButtonVariant =
  | "primary"
  | "destructive"
  | "outline"
  | "ghost"
  | "icon"
  | "stage-outline"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  pressed?: boolean
  href?: string
}

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[transform,background-color,border-color,color,opacity] duration-[120ms] ease-out active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none select-none"

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#8052ff] hover:bg-[#6e3ef5] text-[#ffffff] text-[14px] uppercase tracking-[0.025em] min-h-[45px] px-5 py-[12px]",
  destructive:
    "bg-[#c91b2e] hover:bg-[#b21729] text-[#ffffff] text-[14px] uppercase tracking-[0.025em] min-h-[45px] px-5 py-[12px]",
  outline:
    "bg-transparent border border-[rgba(255,255,255,0.16)] hover:border-[rgba(255,255,255,0.34)] hover:bg-[rgba(255,255,255,0.055)] text-[#ffffff] text-[14px] uppercase tracking-[0.025em] min-h-[44px] px-4 py-[10px]",
  ghost:
    "bg-transparent text-[#9a9a9a] hover:text-[#ffffff] text-[14px] uppercase tracking-[0.025em] min-h-[44px] px-3 py-2",
  icon: "w-[44px] h-[44px] min-w-[44px] min-h-[44px] border border-[rgba(255,255,255,0.16)] hover:border-[rgba(255,255,255,0.34)] text-[#ffffff]",
  "stage-outline":
    "bg-[rgba(0,0,0,0.68)] backdrop-blur-md border border-[rgba(255,255,255,0.22)] hover:border-[rgba(255,255,255,0.42)] text-[#ffffff] text-[13px] uppercase tracking-[0.025em] min-h-[44px] px-4",
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "outline", pressed, className = "", children, href, type = "button", ...rest }, ref) => {
    const iconPressedClass =
      variant === "icon" && pressed
        ? "bg-[rgba(128,82,255,0.14)] border-[rgba(167,139,255,0.45)] text-[#a78bff]"
        : variant === "icon"
          ? "bg-transparent text-[#9a9a9a] hover:text-[#ffffff]"
          : ""

    const cls = `${BASE} ${VARIANT_CLASSES[variant]} ${iconPressedClass} ${className}`.trim()

    if (href) {
      return (
        <Link href={href} className={cls}>
          {children}
        </Link>
      )
    }

    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={variant === "icon" ? pressed : undefined}
        className={cls}
        {...rest}
      >
        {children}
      </button>
    )
  },
)
Button.displayName = "Button"
