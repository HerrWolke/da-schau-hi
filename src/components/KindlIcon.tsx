/** Friendly Münchner Kindl bust on the 24px pictogram grid: soft rounded cowl and classic collar. */
export function KindlIcon({ className, outline = false }: { className?: string; outline?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={outline ? 'none' : 'currentColor'}
      stroke={outline ? 'currentColor' : 'none'}
      strokeWidth={outline ? 1.6 : 0}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Soft rounded monk hood with open face */}
      <path
        fillRule="evenodd"
        d="M6.4 13.2C6 11.8 6 10.4 6 9.4 6 5.6 8.6 3.2 12 3.2s6 2.4 6 6.2c0 1 0 2.4-.4 3.8-1.4 1.1-3.4 1.6-5.6 1.6s-4.2-.5-5.6-1.6ZM12 6.1a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7Z"
      />
      {/* Rounded shoulders with V-neck monk collar */}
      <path d="M4.5 20.5c0-2.8 2.9-4.3 5.7-4.3L12 18.1l1.8-1.9c2.8 0 5.7 1.5 5.7 4.3 0 .6-.5 1-1.1 1H5.6c-.6 0-1.1-.4-1.1-1Z" />
    </svg>
  )
}
