import type { SiteImage } from "@/content/site";
import { publicFileExists } from "@/lib/assets";
import { ImageWithFallback } from "./ImageWithFallback";
import { VideoPlayer } from "./VideoPlayer";
import { CropMarks } from "./CropMarks";

type Props = {
  image: SiteImage;
  fig?: number | string; // FIG. number
  caption?: string; // overrides image.caption
  sizes: string;
  aspect?: string; // tailwind aspect class
  priority?: boolean;
  className?: string;
  fit?: "cover" | "contain";
};

/** Image (or video, if image.video is set) with thin corner crop marks and a mono "FIG. 1  caption". */
export function FigureFrame({ image, fig, caption, sizes, aspect = "aspect-[4/3]", priority, className = "", fit }: Props) {
  const text = caption ?? image.caption;
  const exists = publicFileExists(image.src);
  const video = image.video && publicFileExists(image.video) ? image.video : null;
  return (
    <figure className={className}>
      <div className="relative p-2">
        <CropMarks />
        <div className={`relative overflow-hidden bg-panel ${aspect}`}>
          {video ? (
            <VideoPlayer src={video} poster={image.src} label={image.alt} fit={image.fit ?? fit} />
          ) : (
            <ImageWithFallback src={image.src} alt={image.alt} sizes={sizes} exists={exists} priority={priority} fit={image.fit ?? fit} position={image.position} />
          )}
        </div>
      </div>
      {(fig || text) && (
        <figcaption className="label-mono mt-2 px-2 text-graphite">
          {fig !== undefined && <span className="text-ink">FIG. {fig}</span>}
          {fig !== undefined && text && <span className="whitespace-pre">{"  "}</span>}
          {text && <span className="normal-case tracking-normal">{text}</span>}
        </figcaption>
      )}
    </figure>
  );
}
