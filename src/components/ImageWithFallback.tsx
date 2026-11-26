"use client";

import Image from "next/image";
import { useState } from "react";

export function ImagePlaceholder({ src, className = "" }: { src: string; className?: string }) {
  return (
    <div className={`bg-hatch absolute inset-0 flex items-center justify-center ${className}`} role="presentation">
      <span className="max-w-[90%] break-all border border-grid-major bg-panel px-2 py-1 text-center font-mono text-[11px] text-graphite">
        {src}
      </span>
    </div>
  );
}

type Props = {
  src: string;
  alt: string;
  sizes: string;
  exists: boolean; // checked on the server at build time
  priority?: boolean;
  className?: string;
  fit?: "cover" | "contain";
  position?: string; // CSS object-position
};

/** next/image that swaps to a hatched CAD placeholder if the file is missing or fails. */
export function ImageWithFallback({ src, alt, sizes, exists, priority, className = "", fit = "cover", position }: Props) {
  const [failed, setFailed] = useState(false);
  if (!exists || failed) {
    return (
      <>
        <ImagePlaceholder src={src} />
        <span className="sr-only">{alt}</span>
      </>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={90}
      priority={priority}
      onError={() => setFailed(true)}
      style={position ? { objectPosition: position } : undefined}
      className={`${fit === "cover" ? "object-cover" : "object-contain"} ${className}`}
    />
  );
}
