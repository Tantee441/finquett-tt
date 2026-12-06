/** White card used across the app: radius 24, hairline border, soft shadow. */
export function Card({ children, style, as: Tag = "section", ...rest }: { children: React.ReactNode; style?: React.CSSProperties; as?: "section" | "div" | "aside" | "article" } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag {...rest} style={{ padding: 18, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", ...style }}>
      {children}
    </Tag>
  );
}

export function CardTitle({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <h2 style={{ margin: "0 0 12px", fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, ...style }}>{children}</h2>;
}
