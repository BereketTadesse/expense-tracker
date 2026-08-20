export default function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-2xl bg-[#c0c1ff] text-[#1a18a0] shadow-[0_10px_24px_-12px_rgba(192,193,255,0.85)]"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="none" aria-hidden>
        <path
          d="M5 16.5 12 5l7 11.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M8.2 16.5h7.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="12" cy="12.2" r="1.4" fill="currentColor" />
      </svg>
    </span>
  );
}
