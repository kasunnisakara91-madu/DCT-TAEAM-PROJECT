interface ClanCrestProps {
  className?: string;
}

export function ClanCrest({ className = 'w-8 h-8' }: ClanCrestProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 4L54 14.5V31.5C54 44.8 44.8 55.2 32 60C19.2 55.2 10 44.8 10 31.5V14.5L32 4Z"
        fill="#101410"
        stroke="#A6FF8F"
        strokeWidth="2.5"
      />
      <path
        d="M21 19L29 24.5L32 16L35 24.5L43 19L40 36L32 46L24 36L21 19Z"
        stroke="#A6FF8F"
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill="rgba(166, 255, 143, 0.14)"
      />
      <path d="M32 28V39" stroke="#F4F7F4" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M27.5 32.5L32 36.5L36.5 32.5" stroke="#A6FF8F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
