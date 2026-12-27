import { useEffect, useId, useRef, useState } from "react";
import { Award, ChevronDown, Gift, RotateCcw } from "lucide-react";
import type { Story } from "@/data/milestoneModel";
import "./milestones.css";

function celebrate(stage: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate?.(18);
  for (let i = 0; i < 64; i++) {
    const piece = document.createElement("i");
    const side = i % 2;
    const dx = (side ? -1 : 1) * stage.clientWidth * (0.06 + Math.random() * 0.75);
    const height = 90 + Math.random() * 190;
    const spin = 360 + Math.random() * 640;
    piece.style.cssText =
      "position:absolute;pointer-events:none;top:54%;width:6px;height:11px;border-radius:1px;left:" +
      (side ? 96 : 4) +
      "%;background:" +
      ["#ffcd60", "#fff2c2", "#be8022", "#a598ff", "#f4ab53"][i % 5];
    stage.appendChild(piece);
    const frames = Array.from({ length: 31 }, (_, n) => {
      const t = n / 30;
      return {
        transform: `translate(${dx * t}px,${height * (5 * t * t - 4 * t)}px) rotate(${spin * t}deg) rotateY(${spin * t * 2}deg)`,
        opacity: Math.min(1, 4 * (1 - t)),
      };
    });
    const animation = piece.animate(frames, {
      duration: 1050 + Math.random() * 500,
      delay: Math.random() * 130,
      fill: "both",
    });
    animation.onfinish = () => piece.remove();
  }
}

function Result({ story }: { story: Story }) {
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className="award-stage" aria-live="polite">
      <button
        type="button"
        aria-pressed={shown}
        className="award-tile"
        onClick={(e) => {
          if (!shown) celebrate(e.currentTarget.parentElement!);
          setShown(!shown);
        }}
      >
        <span className="award-cover" aria-hidden={shown}>
          <Gift size={38} strokeWidth={1.4} />
          Click to Reveal the Result
        </span>
        <span className="award-back" aria-hidden={!shown}>
          {failed ? (
            <span>{story.resultAlt || story.title}</span>
          ) : (
            <img
              src={story.result}
              loading="lazy"
              alt={story.resultAlt || story.title}
              onError={() => setFailed(true)}
            />
          )}
        </span>
      </button>
      {shown && (
        <button
          type="button"
          className="mx-auto mt-4 flex items-center gap-1 text-xs text-muted"
          onClick={() => setShown(false)}
        >
          <RotateCcw size={13} /> Reset reveal
        </button>
      )}
    </div>
  );
}

function Entry({ story, only }: { story: Story; only: boolean }) {
  const [open, setOpen] = useState(only);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || !panel.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("arrived");
            observer.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px -5% 0px" },
    );
    panel.current.querySelectorAll(".chapter").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [open, story]);
  return (
    <article className="milestone">
      <h3>
        <button
          type="button"
          className="flex w-full items-center gap-3 p-4 text-left font-semibold text-fg-strong"
          aria-expanded={open}
          aria-controls={id}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setOpen(true);
          }}
          onClick={() => setOpen(!open)}
        >
          <Award size={22} className="milestone-icon" />
          {story.title}
          <ChevronDown
            size={18}
            className={`ml-auto transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
      <div id={id} className="milestone-panel" inert={!open} ref={panel}>
        <div className="min-h-0 overflow-hidden">
          <div className="story-line">
            {story.chapters.map((chapter, i) => (
              <section key={i} className="chapter">
                <p className="font-mono text-xs tracking-wider uppercase">
                  {String(i + 1).padStart(2, "0")} · {chapter.label}
                </p>
                <h4>{chapter.headline}</h4>
                {chapter.description && (
                  <p className="max-w-md text-sm leading-relaxed text-fg">{chapter.description}</p>
                )}
                {chapter.image && (
                  <img
                    loading="lazy"
                    src={chapter.image}
                    alt={chapter.headline}
                    className="mt-4 max-h-96 max-w-full rounded-xl object-contain"
                  />
                )}
              </section>
            ))}
          </div>
          {story.result && <Result story={story} />}
        </div>
      </div>
    </article>
  );
}
export function Milestones({ items }: { items: Story[] }) {
  if (!items.length) return null;
  return (
    <section id="milestones" className="mb-8 scroll-mt-20">
      <h2 className="mb-3 text-[1.1rem] font-semibold tracking-[-0.02em] text-fg-strong">
        Personal Milestones
      </h2>
      {items.map((story, i) => (
        <Entry key={story.title + i + story.result} story={story} only={items.length === 1} />
      ))}
    </section>
  );
}
