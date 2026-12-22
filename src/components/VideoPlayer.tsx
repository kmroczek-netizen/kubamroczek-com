type Props = { src: string; poster: string; label: string; fit?: "cover" | "contain" };

/** Click-to-play video with the browser's own controls. Nothing downloads until play is pressed. Fills its parent. */
export function VideoPlayer({ src, poster, label, fit = "cover" }: Props) {
  return (
    <video
      src={src}
      poster={poster}
      controls
      muted
      loop
      playsInline
      preload="none"
      aria-label={`Video: ${label}`}
      className={`absolute inset-0 h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
    />
  );
}
