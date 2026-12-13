/** Placeholder side view of the bike and rider, facing right. */
export function BikeSprite() {
  return (
    <svg
      width="72"
      height="62"
      viewBox="0 -6 72 62"
      focusable="false"
      className="block"
    >
      <g className="fill-bike-tire">
        <circle cx="16" cy="44" r="10" />
        <circle cx="56" cy="44" r="10" />
      </g>
      <g className="fill-coast">
        <circle cx="16" cy="44" r="4" />
        <circle cx="56" cy="44" r="4" />
      </g>
      <g fill="none" strokeLinecap="round" className="stroke-bike-tire">
        <path d="M16 44 30 35h18l8 9" strokeWidth="3" />
        <path d="M56 44 50 23" strokeWidth="3" />
        <path d="m46 21 7 1" strokeWidth="2.5" />
      </g>
      <g className="fill-bike-body">
        <path d="m14 32 14-2 2 7H16Z" />
        <path d="M28 31q9-10 21-3l-2 9H30Z" />
      </g>
      <rect
        x="18"
        y="27"
        width="14"
        height="5"
        rx="2"
        className="fill-bike-tire"
      />
      <circle cx="53" cy="28" r="3.5" className="fill-window-light" />
      {/* Rider: leg, body, arm, head, hair */}
      <path
        d="M26 29q10 2 14 10"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="stroke-bike-tire"
      />
      <path d="M23 29q2-16 12-16l5 4q-6 5-8 12Z" className="fill-bike-rider" />
      <path
        d="M34 18q8 2 14 4"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-bike-rider"
      />
      <circle cx="36" cy="5" r="10" className="fill-bike-skin" />
      <path
        d="M26 5a10 10 0 0 1 20 0l-2-2q-8-5-16 0Z"
        className="fill-bike-tire"
      />
      <circle cx="41" cy="6" r="1.4" className="fill-bike-tire" />
    </svg>
  )
}
