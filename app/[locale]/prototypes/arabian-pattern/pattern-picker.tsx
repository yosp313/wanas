"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./preview.module.css";
import stars from "./stars.module.css";
import lattice from "./lattice.module.css";
import arches from "./arches.module.css";
import vines from "./vines.module.css";
import tiles from "./tiles.module.css";
import "./picker.css";

const variants = [
  { name: "Stars", className: stars.pattern },
  { name: "Lattice", className: lattice.pattern },
  { name: "Arches", className: arches.pattern },
  { name: "Vines", className: vines.pattern },
  { name: "Tiles", className: tiles.pattern },
];

function selectVariant(index: number) {
  const url = new URL(window.location.href);
  url.searchParams.set("v", String(index + 1));
  window.history.replaceState(null, "", url);
}

export function PatternPicker({ children }: { children: ReactNode }) {
  const requested = Number(useSearchParams().get("v"));
  const current = Number.isInteger(requested) && requested >= 1 && requested <= variants.length
    ? requested - 1
    : 0;
  const pickerRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const active = pickerRef.current?.querySelector<HTMLButtonElement>("[data-active]");
    const highlight = highlightRef.current;
    if (!active || !highlight) return;
    const moveHighlight = () => {
      highlight.style.width = `${active.offsetWidth}px`;
      highlight.style.transform = `translateX(${active.offsetLeft}px)`;
    };
    moveHighlight();
    window.addEventListener("resize", moveHighlight);
    return () => window.removeEventListener("resize", moveHighlight);
  }, [current]);

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target;
    if (target instanceof HTMLElement && (target.matches("input, textarea, select") || target.isContentEditable)) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    const number = Number(event.key);
    if (number >= 1 && number <= variants.length) selectVariant(number - 1);
    else if (event.key === "ArrowRight") selectVariant((current + 1) % variants.length);
    else if (event.key === "ArrowLeft") selectVariant((current - 1 + variants.length) % variants.length);
  });

  useEffect(() => {
    const picker = pickerRef.current;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => picker?.setAttribute("data-ready", ""));
    });
    const handleKey = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener("keydown", handleKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <>
      <div key={current} className={`${styles.preview} ${variants[current].className}`}>
        {children}
      </div>
      <nav ref={pickerRef} className="proto-picker" aria-label="Prototype variants" dir="ltr">
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {variants.map(({ name }, index) => (
          <button
            key={name}
            className="proto-picker-item"
            data-active={index === current ? "" : undefined}
            aria-current={index === current ? "true" : undefined}
            onClick={() => selectVariant(index)}
          >
            {name}
          </button>
        ))}
      </nav>
    </>
  );
}
