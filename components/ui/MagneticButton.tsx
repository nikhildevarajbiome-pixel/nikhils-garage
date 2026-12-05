"use client";

import type { CSSProperties, ReactNode } from "react";
import Magnetic from "@/components/animations/Magnetic";
import TransitionLink from "@/components/ui/TransitionLink";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  /** Internal path (animated transition), or an absolute / mailto: / tel: URL. */
  href?: string;
  onClick?: () => void;
  variant?: "pill" | "solid" | "circle";
  className?: string;
  style?: CSSProperties;
  strength?: number;
  ariaLabel?: string;
}

const EXTERNAL = /^(https?:|mailto:|tel:)/;

/**
 * Premium magnetic button: follows the pointer (fine pointers only) and fills on hover.
 * Colours are driven by CSS variables so project sections can theme them inline.
 */
export default function MagneticButton({
  children,
  href,
  onClick,
  variant = "pill",
  className,
  style,
  strength = 0.3,
  ariaLabel,
}: MagneticButtonProps) {
  const classes = cn(
    "magnetic-btn",
    variant === "circle" && "magnetic-btn--circle",
    variant === "solid" && "magnetic-btn--solid",
    className,
  );

  const content = (
    <>
      <span className="magnetic-fill" aria-hidden="true" />
      <span data-magnetic-inner className="relative z-10 flex items-center gap-2">
        {children}
      </span>
    </>
  );

  let control: ReactNode;
  if (href && EXTERNAL.test(href)) {
    const isWeb = href.startsWith("http");
    control = (
      <a
        href={href}
        className={classes}
        style={style}
        aria-label={ariaLabel}
        {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  } else if (href) {
    control = (
      <TransitionLink href={href} className={classes} style={style} aria-label={ariaLabel}>
        {content}
      </TransitionLink>
    );
  } else {
    control = (
      <button type="button" onClick={onClick} className={classes} style={style} aria-label={ariaLabel}>
        {content}
      </button>
    );
  }

  return <Magnetic strength={strength}>{control}</Magnetic>;
}
