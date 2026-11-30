interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * Original Decision Twin AI emblem:
 * Two interconnected geometric hexagonal-rhomboid facets representing parallel
 * decision simulation (Midnight Amethyst #9B87F5) and executive synthesis
 * (Champagne Gold #D6B77C).
 */
export function DecisionTwinLogo({ size = 32, className = '' }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="9"
        fill="#171925"
        stroke="#2E3043"
        strokeWidth="1.25"
      />
      {/* Left Twin Facet — Real-world decision path */}
      <path
        d="M14.5 9.5L21 13.5V26.5L14.5 30.5L8 26.5V13.5L14.5 9.5Z"
        stroke="#9B87F5"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#9B87F5"
        fillOpacity="0.12"
      />
      {/* Right Twin Facet — Virtual counterfactual twin */}
      <path
        d="M25.5 9.5L32 13.5V26.5L25.5 30.5L19 26.5V13.5L25.5 9.5Z"
        stroke="#D6B77C"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#D6B77C"
        fillOpacity="0.10"
      />
      {/* Shared Intelligence Nexus */}
      <circle cx="20" cy="20" r="2.75" fill="#F2F0F7" />
      <path
        d="M14.5 16L20 20L25.5 24"
        stroke="#F2F0F7"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}
