import type { ReactNode } from "react";

/** The one container width used on every page. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-4 md:px-8 ${className}`}>{children}</div>;
}

/** Standard section spacing. */
export function Section({ id, children, className = "", labelledBy }: { id?: string; children: ReactNode; className?: string; labelledBy?: string }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`py-24 md:py-32 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}
