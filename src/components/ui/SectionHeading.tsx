import type { ReactNode } from "react";

interface Props {
  /** Kept for call-site compatibility; the editorial design no longer prints section numbers. */
  index?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Retained for call sites; colours now come from the surrounding theme. */
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  align?: "left" | "center";
}

/** Editorial section header: gold-ruled eyebrow, large serif title, generous intro. */
export function SectionHeading({ eyebrow, title, intro, as: H = "h2", align = "left" }: Props) {
  const center = align === "center";
  return (
    <header className={center ? "mx-auto max-w-3xl text-center" : "max-w-4xl"}>
      <p className={`label flex items-center gap-3 text-accent-text ${center ? "justify-center" : ""}`}>
        <span aria-hidden className="h-px w-8 bg-accent" />
        {eyebrow}
      </p>
      <H className="display-lg mt-5">{title}</H>
      {intro && <p className={`mt-6 text-lg text-fg-muted md:text-xl md:leading-relaxed ${center ? "" : "max-w-2xl"}`}>{intro}</p>}
    </header>
  );
}
