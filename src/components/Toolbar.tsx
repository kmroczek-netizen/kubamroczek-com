"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { Monogram } from "./Monogram";
import { Button } from "./Button";
import { DownloadIcon, MenuIcon } from "./Icons";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

/** Highlights the nav item for whichever section is in the middle of the screen. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const els = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      if (els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.5) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);
  return active;
}

export function Toolbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const active = useActiveSection(isHome);
  const [menuOpen, setMenuOpen] = useState(false);
  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-grid-major bg-panel">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-3 text-ink transition-colors duration-150 hover:text-layout-blue" aria-label="Kuba Mroczek, home">
          <Monogram className="size-8" />
          <span className="hidden font-mono text-[0.8125rem] font-medium tracking-wide sm:inline">{site.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((n) => {
            const isActive = active === n.id;
            return (
              <a
                key={n.id}
                href={href(n.id)}
                aria-current={isActive ? "true" : undefined}
                className={`relative px-3 py-2 font-mono text-[0.8125rem] transition-colors duration-150 hover:text-layout-blue ${
                  isActive ? "text-layout-blue" : "text-graphite"
                }`}
              >
                {n.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 -bottom-[9px] h-0.5 bg-layout-blue transition-opacity duration-150 ${isActive ? "opacity-100" : "opacity-0"}`}
                />
              </a>
            );
          })}
          <Button href={site.resumePath} download size="sm" className="ml-3">
            Resume PDF <DownloadIcon />
          </Button>
          <span className="ml-2">
            <ThemeToggle />
          </span>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Button href={site.resumePath} download size="sm">
            Resume PDF <DownloadIcon />
          </Button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex size-9 items-center justify-center border border-grid-major text-ink transition-colors duration-150 hover:border-ink"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <MenuIcon />
          </button>
        </div>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} linkHref={href} />
    </header>
  );
}
