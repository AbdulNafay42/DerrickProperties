import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline" | "ghost" | "outline-dark";

const base =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-[0.9rem] font-medium tracking-[0.01em] transition-[background-color,color,border-color,box-shadow] duration-200 disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent shadow-[0_1px_0_rgba(255,255,255,0.35)_inset] hover:bg-fg hover:text-surface",
  outline: "border border-fg/25 text-fg hover:border-fg hover:bg-fg hover:text-surface",
  // kept for call sites written for the old light/dark split; identical to `outline`
  "outline-dark": "border border-fg/25 text-fg hover:border-fg hover:bg-fg hover:text-surface",
  ghost: "text-fg hover:text-accent-text",
};

interface CommonProps {
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

const arrowIcon = (
  <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
);

export function Button({
  variant = "primary",
  arrow,
  className = "",
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
      {arrow && arrowIcon}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  arrow,
  className = "",
  children,
  ...rest
}: CommonProps & { href: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
      {arrow && arrowIcon}
    </Link>
  );
}
