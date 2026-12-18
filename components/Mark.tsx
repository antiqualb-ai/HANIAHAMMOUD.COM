/** The approved Interwoven HH mark (navy/ivory and gold H's woven together). */
export default function Mark({ className = 'mark' }: { className?: string }) {
  return (
    <svg className={className} viewBox="92 74 328 364" aria-hidden="true" focusable="false">
      <g fill="#f8f4ec">
        <rect x="102.77" y="84.28" width="27.3" height="343.45" />
        <rect x="279.78" y="84.28" width="27.3" height="189.05" />
        <rect x="279.78" y="321.1" width="27.3" height="106.62" />
        <rect x="102.77" y="203.18" width="204.31" height="23.2" />
      </g>
      <g fill="#c6a664">
        <rect x="204.92" y="84.28" width="27.3" height="106.62" />
        <rect x="204.92" y="238.67" width="27.3" height="189.05" />
        <rect x="381.93" y="84.28" width="27.3" height="343.45" />
        <rect x="204.92" y="285.61" width="204.31" height="23.2" />
      </g>
    </svg>
  );
}
