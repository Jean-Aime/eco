type IconProps = { className?: string; size?: number };

export function ArrowRight({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function ArrowUpRight({ className, size = 13 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.4 10.6 10.6 3.4M4.4 3.4h6.2v6.2" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function Caret({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="9"
      height="6"
      viewBox="0 0 9 6"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Close({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1 1l12 12M13 1 1 13" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function Plus({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
