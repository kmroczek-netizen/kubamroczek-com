import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "outline" | "text";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  primary: "bg-layout-blue text-on-blue border border-layout-blue hover:bg-ink hover:border-ink hover:text-paper",
  outline: "bg-transparent text-ink border border-ink hover:bg-ink hover:text-paper",
  text: "text-ink underline decoration-1 underline-offset-4 hover:text-layout-blue",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-2",
  md: "h-12 px-5 text-[0.9375rem] gap-2.5",
  lg: "h-14 px-6 text-base gap-3",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md") {
  if (variant === "text") return `inline-flex items-center gap-1.5 font-medium transition-colors duration-150 ${variants.text}`;
  return `inline-flex items-center justify-center font-medium whitespace-nowrap transition-colors duration-150 ${variants[variant]} ${sizes[size]}`;
}

type Props = {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
  external?: boolean; // opens in a new tab
  download?: boolean;
} & Omit<ComponentProps<"a">, "href" | "children">;

/** Link styled as a button. Files and external URLs use a plain <a>. */
export function Button({ href, variant = "primary", size = "md", children, className = "", external, download, ...rest }: Props) {
  const cls = `${buttonClass(variant, size)} ${className}`;
  const isPlain = external || download || href.startsWith("mailto:") || /\.[a-z0-9]+$/i.test(href);
  if (isPlain) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: "" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}
