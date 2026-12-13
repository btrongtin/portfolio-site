/** Placeholder for the painted beach scene; the bike parks inside it. */
export function HeroArt() {
  return (
    <div data-route="hero-art" aria-hidden="true" className="hero-art">
      <svg
        viewBox="0 0 700 640"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        className="size-full"
      >
        <path
          d="M700 0H250c50 60 130 90 220 120s170 90 230 140Z"
          className="fill-sea"
        />
        <path
          d="M250 0c50 60 130 90 220 120s170 90 230 140"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-sea-foam"
        />
        {/* Two palms and a beach umbrella */}
        <g className="fill-decor-building">
          <rect x="462" y="262" width="14" height="112" rx="7" />
          <rect x="604" y="330" width="16" height="130" rx="8" />
          <rect x="296" y="330" width="8" height="90" rx="4" />
        </g>
        <g className="fill-decor-tree">
          <ellipse cx="430" cy="258" rx="54" ry="20" />
          <ellipse cx="508" cy="256" rx="54" ry="20" />
          <ellipse cx="470" cy="230" rx="30" ry="42" />
          <ellipse cx="570" cy="326" rx="62" ry="22" />
          <ellipse cx="654" cy="324" rx="56" ry="22" />
          <ellipse cx="612" cy="294" rx="32" ry="46" />
        </g>
        <path d="M232 340a68 46 0 0 1 136 0Z" className="fill-primary" />
        <g className="fill-window-light">
          <circle cx="330" cy="556" r="14" />
          <circle cx="540" cy="580" r="10" />
        </g>
      </svg>
    </div>
  )
}
