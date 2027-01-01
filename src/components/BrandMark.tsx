/**
 * Original compass-rose mark (no official One Piece artwork or marks).
 * Decorative when placed beside the wordmark; give it a label only when used alone.
 */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role="img"
      aria-label="GrandLineDLE compass mark"
      focusable="false"
    >
      <rect width="64" height="64" rx="14" fill="var(--ocean)" />
      <path
        d="M32 7.5l6.9 17.6L56.5 32l-17.6 6.9L32 56.5l-6.9-17.6L7.5 32l17.6-6.9z"
        fill="var(--gold)"
      />
      <circle cx="32" cy="32" r="5.2" fill="var(--parchment-light)" />
      <circle cx="32" cy="32" r="2.1" fill="var(--ocean)" />
    </svg>
  );
}
