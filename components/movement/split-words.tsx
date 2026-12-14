import { Fragment } from "react";

/** Découpe une phrase en mots animables (.mv-w), sans casser la lecture. */
export function SplitWords({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className={className ? `mv-w ${className}` : "mv-w"}>{word}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
