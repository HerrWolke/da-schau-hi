/** The Münchner Kindl on the 24px pictogram grid: pointed cowl, oath hand raised, book in the other hand. */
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
        d="M12 .8c.9 1.8 4.4 3.6 4.4 7.2V9l1.8 2.8H5.8L7.6 9V8c0-3.6 3.5-5.4 4.4-7.2Zm0 5c-.9 0-1.6.9-1.6 2.1S11.1 10 12 10s1.6-.9 1.6-2.1-.7-2.1-1.6-2.1Z"
      />
      <path d="M7.8 12.6h8.4l.8 8.1H7Z" />
      <path d="M7.6 11.8H4.4V6.8h2.4v3.4Z" />
      <rect x="4.1" y="2.6" width="3" height="3.4" rx="1.5" />
      <path d="M16.4 11.8h1.4v1.6h-1.4Z" />
      <path fillRule="evenodd" d="M17.4 10.6h4.2v6.2h-4.2Zm1 .9v4.4h.6v-4.4Z" />
      <rect x="8.2" y="21.4" width="3.2" height="1.6" rx=".8" />
      <rect x="12.6" y="21.4" width="3.2" height="1.6" rx=".8" />
    </svg>
  )
}
