import { LogoMark } from "./LogoMark";

type Props = { variant: "a" | "b"; title: string; body: string; now: string; hot?: boolean };

/** iOS-style banner that slides inside the phone frame in the hero. */
export function PushNotification({ variant, title, body, now, hot }: Props) {
  return (
    <div className={`lp-push lp-push-${variant}`} aria-hidden="true">
      <span className="lp-push-ic">
        <LogoMark size={18} />
      </span>
      <span className="lp-push-tx">
        <span className="lp-push-top">
          <b>FINQUETT</b>
          <span>{now}</span>
        </span>
        <b>
          {hot && <span className="lp-push-hot" />}
          {title}
        </b>
        <span>{body}</span>
      </span>
    </div>
  );
}
