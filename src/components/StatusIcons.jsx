import "./status.css";

export function Wireless({ online }) {
  return (
    <svg aria-hidden="true" width="18" height="14" viewBox="0 0 18 14" fill="currentColor">
      <path
        d="M.5 4a12.45 12.45 0 0 1 17 0l-1.82 1.92a9.8 9.8 0 0 0-13.36 0zm3.03 3.23a8 8 0 0 1 10.94 0l-1.85 1.93a5.35 5.35 0 0 0-7.24 0zm3.06 3.25a3.55 3.55 0 0 1 4.82 0L9.4 12.77a.52.52 0 0 1-.8 0z"
        opacity={online ? 1 : 0.38}
      />
      {!online && <path d="m3 1 12 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />}
    </svg>
  );
}

export function Battery({ desktop = false }) {
  return (
    <svg aria-hidden="true" width={desktop ? 25 : 27} height="14" viewBox="0 0 27 14" fill="currentColor">
      <rect
        x=".6"
        y="1"
        width="23"
        height="12"
        rx="3.6"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".48"
        strokeWidth="1.2"
      />
      <path d="M25 4.8c2 .55 2 3.85 0 4.4z" opacity=".55" />
      <rect x="2.15" y="2.55" width="19.9" height="8.9" rx="2.05" />
    </svg>
  );
}

export function PhoneIndicators({ online }) {
  return (
    <>
      <svg aria-hidden="true" width="19" height="13" viewBox="0 0 19 13" fill="currentColor">
        {[4, 6.5, 9, 12].map((height, i) => (
          <rect
            key={i}
            x={i * 4.8}
            y={12.5 - height}
            height={height}
            width="3.45"
            rx="1.1"
            opacity={online ? 1 : 0.4}
          />
        ))}
      </svg>
      <Wireless online={online} />
      <Battery />
    </>
  );
}

export function ControlsGlyph() {
  return (
    <svg width="19" height="18" viewBox="0 0 20 18" fill="currentColor" aria-hidden="true">
      <rect x="1" y="1.25" width="18" height="6.5" rx="3.25" />
      <circle cx="5.1" cy="4.5" r="2.05" fill="var(--switch-hole,white)" />
      <rect
        x="1.7"
        y="10.8"
        width="16.6"
        height="5.7"
        rx="2.85"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
      />
      <circle cx="14.7" cy="13.65" r="1.7" />
    </svg>
  );
}
