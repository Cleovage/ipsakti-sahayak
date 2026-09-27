import type { SVGProps } from "react";

export function BrandMark({
  size = 36,
  className = "",
}: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M10 5.5h-3a2 2 0 0 0-2 2v21a2 2 0 0 0 2 2h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M26 5.5h3a2 2 0 0 1 2 2v21a2 2 0 0 1-2 2h-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17.5 24.5c-5.5-1.1-7.8-5.3-6.9-10.4 5.1-.2 8.8 2.7 8.5 7.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.8 25.5c-.1-5.3 1.9-9.2 6.4-11.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...props} viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...props} viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

export function MicIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...props} viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="7" y="2.5" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.5" /><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5M7.5 17.5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
}

export function SpeakerIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...props} viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 8v4h3l4 3V5L6 8H3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M13 8a3 3 0 0 1 0 4M15 6a6 6 0 0 1 0 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
}
