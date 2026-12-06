import { content } from "@/lib/content";

type Source = (typeof content.newsSources)[number];

function SourceLink({ source }: { source: Source }) {
  return (
    <li>
      <a className="lp-source" href={source.url} target="_blank" rel="noopener nofollow">
        {source.logo ? (
          // Local brand files, including SVG. next/image does not optimize SVG.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={source.logo} alt={source.name} />
        ) : (
          <span className="lp-source-text">{source.name}</span>
        )}
      </a>
    </li>
  );
}

function SourceRow({ sources }: { sources: Source[] }) {
  return (
    <ul className="lp-source-row">
      {sources.map((source) => (
        <SourceLink key={source.name} source={source} />
      ))}
    </ul>
  );
}

export function NewsSources() {
  const thai = content.newsSources.filter((s) => s.group === "th");
  const intl = content.newsSources.filter((s) => s.group === "intl");
  return (
    <section className="lp-sec lp-sources-sec" aria-labelledby="news-sources-heading">
      <div className="lp-in">
        <h2 id="news-sources-heading" className="lp-h2" style={{ textAlign: "center" }}>
          ติดตามข่าวจากแหล่งข่าว<span className="lp-sources-br">ชั้นนำ</span>
        </h2>
        <p className="lp-lead" style={{ textAlign: "center", margin: "0 auto 28px" }}>
          Finquett คัดเลือกและสรุปข่าวจากแหล่งข่าวที่น่าเชื่อถือทั้งไทยและระดับโลก
        </p>
        <div className="lp-source-rows">
          <SourceRow sources={thai} />
          <SourceRow sources={intl} />
        </div>
      </div>
    </section>
  );
}
