import { ImageResponse } from "next/og";
import { MonogramImage } from "@/lib/monogramImage";

// PNG fallback for browsers that ignore the SVG icon.
export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<MonogramImage size={48} />, size);
}
