import type { DecorKind } from "@/lib/route/placement"

/** Placeholder tree or little house, filling a size x size box. */
export function DecorShape({
  kind,
  size,
  sway,
  delay,
}: {
  kind: DecorKind
  size: number
  sway: boolean
  delay: number
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      focusable="false"
      className={`decor-shape block ${sway ? "decor-sway" : ""}`}
      style={sway ? { animationDelay: `${delay}s` } : undefined}
    >
      {kind === "tree" ? (
        <>
          <rect
            x="17"
            y="24"
            width="6"
            height="16"
            className="fill-decor-building"
          />
          <circle cx="20" cy="17" r="15" className="fill-decor-tree" />
        </>
      ) : (
        <>
          <rect
            x="6"
            y="18"
            width="28"
            height="22"
            className="fill-decor-building"
          />
          <path d="M2 20 20 4l18 16Z" className="fill-primary" />
          <rect
            x="15"
            y="26"
            width="10"
            height="8"
            className="fill-window-light"
          />
        </>
      )}
    </svg>
  )
}
