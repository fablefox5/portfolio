import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass, type ButtonVariant } from "./button-styles";

type Common = { variant?: ButtonVariant; className?: string; children: ReactNode };

type LinkProps = Common & { href: string; download?: string | boolean; onClick?: never };
type ActionProps = Common & { href?: never; onClick: () => void; download?: never };

/** A link (href) or an action (onClick), styled as a button. One primary per view. */
export function Button(props: LinkProps | ActionProps) {
  const cls = buttonClass(props.variant, props.className);
  if (props.href !== undefined) {
    const external = /^https?:/.test(props.href) || props.href.startsWith("mailto:");
    if (external || props.download) {
      return (
        <a
          className={cls}
          href={props.href}
          download={props.download}
          rel={props.href.startsWith("http") ? "noopener" : undefined}
        >
          {props.children}
        </a>
      );
    }
    return (
      <Link className={cls} href={props.href}>
        {props.children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} onClick={props.onClick}>
      {props.children}
    </button>
  );
}
