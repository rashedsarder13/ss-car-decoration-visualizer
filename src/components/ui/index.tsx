import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
};

const buttonVariants = {
  primary:
    "bg-[var(--color-accent)] text-[#04110c] hover:bg-[var(--color-accent-hover)] font-semibold",
  secondary:
    "border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:border-[var(--color-accent)]/40",
  ghost: "text-[var(--color-ink-muted)] hover:text-white",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`magnetic-btn inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function Input({ label, error, id, className = "", ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <label className="flex w-full flex-col gap-1.5 text-sm" htmlFor={inputId}>
      <span className="font-medium text-white">{label}</span>
      <input
        id={inputId}
        className={`rounded-xl border border-white/15 bg-[#0c1220] px-3 py-2.5 text-white outline-none ring-[var(--color-accent)] transition placeholder:text-white/35 focus:ring-2 ${className}`}
        {...props}
      />
      {error ? <span className="text-sm text-[var(--color-signal)]">{error}</span> : null}
    </label>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass-panel rounded-2xl p-6 ${className}`}>{children}</div>
  );
}
