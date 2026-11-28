/**
 * The Münchner Kindl (the hooded monk from Munich's coat of arms) as a solid
 * pictogram on the same 24px grid as the challenge pictograms: hood, robe, raised hand.
 */
export function KindlIcon({ className, outline = false }: { className?: string; outline?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={outline ? 'none' : 'currentColor'}
      stroke={outline ? 'currentColor' : 'none'}
      strokeWidth={outline ? 1.6 : 0}
      strokeLinejoin="round"
    >
      <path
        fillRule="evenodd"
        d="M11 2.5a4.3 4.3 0 0 0-4.3 4.3V9.6h8.6V6.8A4.3 4.3 0 0 0 11 2.5Zm0 2.7a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z"
      />
      <path d="M6.3 10.6h9.4l2.3 10.9H4Z" />
      <path d="m15.6 11 3.1-4.6 1.6 1.1-3.2 4.7Z" />
    </svg>
  )
}
