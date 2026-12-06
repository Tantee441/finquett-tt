/** iOS-style status bar + Dynamic Island, drawn on top of an app screenshot so the mockup reads as a real phone. */
export function PhoneStatusBar({ time = "18:02" }: { time?: string }) {
  return (
    <div className="lp-sb" aria-hidden="true">
      <span className="lp-sb-time">{time}</span>
      <span className="lp-sb-island" />
      <span className="lp-sb-icons">
        <svg viewBox="0 0 18 12" width="15" height="10">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" width="13" height="10">
          <path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0z" fill="currentColor" />
          <path d="M3.4 6.8a6.6 6.6 0 0 1 9.2 0l-1.4 1.4a4.6 4.6 0 0 0-6.4 0z" fill="currentColor" />
          <path d="M1.2 4.6a9.8 9.8 0 0 1 13.6 0l-1.4 1.4a7.8 7.8 0 0 0-10.8 0z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 27 12" width="22" height="10">
          <rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" strokeOpacity=".4" />
          <rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" />
          <rect x="24.8" y="4" width="1.6" height="4" rx=".8" fill="currentColor" fillOpacity=".4" />
        </svg>
      </span>
    </div>
  );
}

export function HomeIndicator() {
  return <span className="lp-home-ind" aria-hidden="true" />;
}

/** Browser window frame for the desktop screenshot. */
export function BrowserBar({ url = "finquett.com" }: { url?: string }) {
  return (
    <div className="lp-bb" aria-hidden="true">
      <span className="lp-bb-dots">
        <i style={{ background: "#FF5F57" }} />
        <i style={{ background: "#FEBC2E" }} />
        <i style={{ background: "#28C840" }} />
      </span>
      <span className="lp-bb-url">
        <svg viewBox="0 0 10 12" width="8" height="10">
          <rect x="1" y="5" width="8" height="6.5" rx="1.5" fill="currentColor" />
          <path d="M2.8 5V3.6a2.2 2.2 0 0 1 4.4 0V5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        {url}
      </span>
      <span style={{ width: 46 }} />
    </div>
  );
}
