/** KM monogram as an SVG element for next/og PNG icons. */
export function MonogramImage({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", width: size, height: size, backgroundColor: "#F4F4F1" }}>
      <svg width={size} height={size} viewBox="0 0 32 32">
        <rect x="2.5" y="2.5" width="27" height="27" fill="none" stroke="#121314" strokeWidth="1.5" />
        <path d="M7 10v12M7 16.5 12.6 10M9.2 14l3.6 8" fill="none" stroke="#121314" strokeWidth="2.6" strokeLinecap="square" />
        <path d="M15.6 22V10l4 7.2 4-7.2v12" fill="none" stroke="#1D3BD1" strokeWidth="2.6" strokeLinecap="square" />
      </svg>
    </div>
  );
}
