"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { nav, site } from "@/content/site";
import { CloseIcon, DownloadIcon } from "./Icons";
import { Monogram } from "./Monogram";
import { useFocusTrap } from "./useFocusTrap";
import { Button } from "./Button";

export function MobileMenu({ open, onClose, linkHref }: { open: boolean; onClose: () => void; linkHref: (id: string) => string }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col bg-panel md:hidden"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <div className="flex h-14 items-center justify-between border-b border-grid-major px-4">
            <Monogram className="size-8" />
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-9 items-center justify-center border border-grid-major"
              aria-label="Close menu"
            >
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex flex-1 flex-col px-4 pt-8">
            {nav.map((n, i) => (
              <a
                key={n.id}
                href={linkHref(n.id)}
                onClick={onClose}
                className="flex items-baseline gap-4 border-b border-grid-major py-5 transition-colors duration-150 hover:text-layout-blue"
              >
                <span className="label-mono text-graphite">0{i + 2}</span>
                <span className="display text-5xl">{n.label}</span>
              </a>
            ))}
            <div className="mt-10">
              <Button href={site.resumePath} download size="lg" className="w-full">
                Download resume <DownloadIcon />
              </Button>
            </div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
