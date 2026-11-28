import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonClass } from "@/components/ui";

/**
 * Enlace con aspecto de botón. Va en su propio fichero para que las pantallas
 * que no lo usan —la portada— no carguen el código de navegación de `Link`.
 */
export function ButtonLink({
  variant = "secondary",
  size = "lg",
  className = "",
  ...props
}: ComponentProps<typeof Link> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "lg" | "md" | "sm";
}) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
