import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

/**
 * Piezas comunes de la interfaz. Todas las pantallas fuera de los tableros
 * salen de aquí, para que botones, tarjetas y etiquetas se vean igual en
 * todas partes.
 */

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "lg" | "md" | "sm";

const BASE =
  "relative inline-flex select-none items-center justify-center gap-2 rounded-2xl font-semibold transition duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-linear-to-b from-emerald-300 to-emerald-500 text-emerald-950 shadow-[0_12px_32px_-12px_rgba(16,185,129,0.75),inset_0_1px_0_rgba(255,255,255,0.5)] hover:brightness-105",
  secondary:
    "bg-white/[0.06] text-foam ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-white/[0.09]",
  danger:
    "bg-linear-to-b from-rose-400 to-red-600 text-white shadow-[0_12px_32px_-12px_rgba(239,68,68,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-105",
  ghost: "text-foam/55 hover:text-foam",
};

const SIZE: Record<Size, string> = {
  lg: "px-6 py-4 text-lg",
  md: "px-4 py-3 text-base",
  sm: "px-3 py-2 text-sm",
};

export const buttonClass = (variant: Variant = "primary", size: Size = "lg", extra = "") =>
  [BASE, VARIANT[variant], SIZE[size], extra].join(" ");

export function Button({
  variant = "primary",
  size = "lg",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

/** Tarjeta de cristal: el contenedor de casi todo lo que no es tablero. */
export function Panel({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={[
        "rounded-3xl bg-white/[0.035] ring-1 ring-inset ring-white/[0.08] backdrop-blur-sm",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_48px_-28px_rgba(0,0,0,0.7)]",
        className,
      ].join(" ")}
      {...props}
    />
  );
}

/** Etiqueta pequeña en forma de píldora. */
export function Chip({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-foam/75 ring-1 ring-inset ring-white/10",
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block size-5 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70 ${className}`}
    />
  );
}

/** Rótulo de sección: texto pequeño en mayúsculas. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-foam/45 ${className}`}>
      {children}
    </p>
  );
}
