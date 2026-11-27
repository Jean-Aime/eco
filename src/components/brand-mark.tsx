/**
 * Brand mark.
 *
 * Renders the emblem cropped from the company's supplied logo
 * (`public/media/ecohealth-logo.webp` → `ecohealth-mark.png`). The full lockup,
 * including the wordmark and the tagline, is used in the footer.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <img
      className={className}
      src="/media/ecohealth-mark.png"
      alt=""
      width={520}
      height={197}
      decoding="async"
    />
  );
}
