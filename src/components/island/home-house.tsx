/*
 * Placeholder for the painted house. The road ends in front of its door
 * (centre x = 166, ground y = 234 of the 320 x 250 viewBox; see DOOR).
 */
export function HomeHouse() {
  return (
    <div className="home-slot">
      <div data-route="house" aria-hidden="true" className="home-house">
        <svg viewBox="0 0 320 250" focusable="false" className="block w-full">
          {/* Tree */}
          <rect
            x="36"
            y="160"
            width="8"
            height="70"
            className="fill-decor-building"
          />
          <circle cx="40" cy="145" r="34" className="fill-decor-tree" />
          <circle cx="58" cy="122" r="24" className="fill-decor-tree" />
          {/* Chimney, walls, roof */}
          <rect
            x="225"
            y="40"
            width="22"
            height="50"
            className="fill-primary"
          />
          <rect
            x="70"
            y="110"
            width="192"
            height="124"
            className="fill-secondary"
          />
          <path d="M52 116 166 36l114 80Z" className="fill-primary" />
          {/* Lit windows */}
          <g className="home-windows fill-window-light">
            <circle cx="166" cy="84" r="14" />
            <rect x="88" y="136" width="46" height="40" rx="3" />
            <rect x="198" y="136" width="46" height="40" rx="3" />
          </g>
          {/* Door and step */}
          <rect
            x="147"
            y="164"
            width="38"
            height="70"
            rx="3"
            className="fill-decor-building"
          />
          <circle cx="178" cy="201" r="3" className="fill-window-light" />
          {/* Fence */}
          <g className="fill-coast">
            <path d="M70 226h66v6H70zM196 226h66v6h-66z" />
            <path d="M76 214h6v22h-6zM96 214h6v22h-6zM116 214h6v22h-6zM210 214h6v22h-6zM230 214h6v22h-6zM250 214h6v22h-6z" />
          </g>
        </svg>
      </div>
    </div>
  )
}
