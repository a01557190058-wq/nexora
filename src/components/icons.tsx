/**
 * Brand / social icons (removed from Lucide) drawn as inline SVGs.
 * All inherit `currentColor` so they follow the design-system tokens.
 */

type IconProps = React.SVGProps<SVGSVGElement>

function base(props: IconProps) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
    focusable: false,
    ...props,
  }
}

export function FacebookIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.55c0-.93.26-1.56 1.6-1.56h1.7V3.14c-.3-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.24v2.35H7.43v3.2h2.76V21h3.31Z" />
    </svg>
  )
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg
      {...base(props)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function XIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M17.2 3h3.02l-6.6 7.55L21.38 21h-6.08l-4.77-6.23L5.07 21H2.04l7.06-8.07L2.62 3h6.24l4.31 5.7L17.2 3Zm-1.06 16.13h1.67L7.9 4.77H6.1l10.04 14.36Z" />
    </svg>
  )
}

export function YoutubeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.42-4.81ZM10 15.13V8.87L15.5 12 10 15.13Z" />
    </svg>
  )
}

export function TikTokIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3c-1.6 0-3-.5-4-1.3v6.3c0 3.5-2.6 6.2-6 6.2-3.3 0-6-2.6-6-5.9 0-3.4 2.8-6.1 6.3-6v3.1c-1.7-.3-3.2 1-3.2 2.9 0 1.6 1.3 2.9 2.9 2.9 1.7 0 3-1.4 3-3.2V3h3Z" />
    </svg>
  )
}
