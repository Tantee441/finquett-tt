import { content } from "@/lib/content";

/** Split "FINQUETT …" / "THINK BEYOND FINANCE …" so the brand part is bold. */
function Item({ text }: { text: string }) {
  const m = text.match(/^([A-Z][A-Z ]+[A-Z])\s(.*)$/);
  return (
    <span className="fq-ticker-item">
      {m ? (
        <>
          <b>{m[1]}</b> {m[2]}
        </>
      ) : (
        text
      )}
      <span className="fq-ticker-sep" />
    </span>
  );
}

export function Ticker() {
  const items = content.ticker;
  return (
    <div className="fq-ticker" role="marquee" aria-label={items[0]}>
      <div className="fq-ticker-track">
        {[0, 1, 2, 3].map((set) => (
          <span key={set} style={{ display: "flex" }} aria-hidden={set > 0 ? true : undefined}>
            {items.map((t) => (
              <Item key={t} text={t} />
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
