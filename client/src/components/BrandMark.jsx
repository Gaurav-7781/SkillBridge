/**
 * Minimal geometric logo mark representing a bridge between current skills and target role.
 */
export default function BrandMark({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="13" width="6" height="7" rx="1.5" fill="#60A5FA" />
      <rect x="16" y="7" width="6" height="13" rx="1.5" fill="#2563EB" />
      <path
        d="M5 11.5C7.2 7.5 11.8 5.5 19 5.5"
        stroke="#93C5FD"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
