"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useSyncExternalStore } from "react";
import { DEFAULT_SCENE, DESKTOP_TIMELINE } from "@/components/command-hero/config";
import { KNOCKOUT_HEADINGS } from "@/components/command-hero/knockoutPaths";
import { settledStop } from "@/components/command-hero/timeline";
import { HORIZON, ROUTES, arc, clamp, curve, lerp, smooth, type Body, type Point } from "./path";
import { clearSun, setSun, sunActions, sunBody } from "./store";

/** Viewport heights the hero holds still while the sun leaves the logo. */
export const SUN_LEAD = 1.05;

/**
 * Follow the Sun: the logo's saffron dot leaves the logo, travels the home
 * page and returns.
 *
 * One element, placed by one pure function of scroll. The journey is a list of
 * stations. Each owns a scroll range and says where the sun sits, read live
 * from the DOM so it stays attached to pinned, stacked or resized content.
 * Between stations the sun follows a smooth curve from one live anchor to the
 * next. Nothing depends on time or direction, so scrolling back retraces the
 * same path exactly.
 *
 * Depth: the sun is at z-index 5. Section backgrounds sit below it and section
 * content (z-10) above, so it passes behind text and buttons. Only beside the
 * logo does it rise above the fixed header.
 *
 * Off with reduced motion: the logo keeps its dot, headlines keep theirs, and
 * the timeline and counters behave as they do without it.
 */
interface Station {
  id: string;
  /** Scroll range the sun spends here, px. */
  from: number;
  to: number;
  at(t: number): Body;
  /** Points the curve passes through on the way to the next station. */
  via?(a: Body, b: Body): Point[];
  /** Extra radius at the middle of the way to the next station. */
  swell?: number;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const Z_BEHIND_TEXT = "5";
const Z_ABOVE_HEADER = "60";

const q = <T extends Element = HTMLElement>(name: string) => document.querySelector<T>(`[data-sun="${name}"]`);
const middle = (r: DOMRect): Point => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const dot = (el: Element): Body => {
  const r = el.getBoundingClientRect();
  return { ...middle(r), r: r.width / 2 };
};

const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export function SunJourney() {
  const enabled = useSyncExternalStore(subscribeReduced, () => !window.matchMedia(REDUCED).matches, () => false);
  return enabled ? createPortal(<Sun />, document.body) : null;
}

function Sun() {
  const layerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current!;
    const body = bodyRef.current!;
    const core = coreRef.current!;
    const halo = haloRef.current!;
    const root = document.documentElement;

    let stations: Station[] = [];
    let frame = 0;
    let vw = 0;
    let wide = false;
    let vh = 0;
    let max = 0;
    const lit = new Map<HTMLElement, number>();

    const light = (el: HTMLElement | null, value: number) => {
      if (!el) return;
      const v = Math.round(clamp(value) * 100) / 100;
      if (lit.get(el) === v) return;
      lit.set(el, v);
      el.style.setProperty("--lit", String(v));
    };

    // ── Layout: where each station lives in the document ─────────────────
    function measure() {
      const nextVw = root.clientWidth;
      const nextVh = window.innerHeight;
      vw = nextVw;
      vh = nextVh;
      const y0 = window.scrollY;
      const docMid = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.top + y0 + r.height / 2;
      };
      /** Scroll position that puts document position `y` at viewport fraction `f`. */
      const when = (y: number, f: number) => y - vh * f;

      const hero = q("hero");
      const stage = q("stage");
      const logo = q<SVGElement>("logo");
      const heroStop = q("hero-stop");
      const engineStop = q("engine-stop");
      const deck = q("deck");
      const offers = q("offers");
      const sunset = q("sunset");
      const cta = q("cta");
      const track = q("era-track");
      const grid = q("era-grid");
      const spacer = q("era-spacer");
      const line = q("era-line");
      if (!hero || !stage || !logo || !heroStop || !engineStop || !deck || !offers || !sunset || !cta || !track || !grid || !spacer || !line) return false;

      // Match CSS and the hero even when a scrollbar reduces the drawable width.
      const cinematic = window.matchMedia(`(min-width: ${DEFAULT_SCENE.mobileBreakpoint}px)`).matches;
      wide = window.matchMedia("(min-width: 1024px)").matches;
      const edge = wide ? Math.max(40, (vw - 1280) / 4) : 23;
      const small = wide ? 6 : 5;
      const list: Station[] = [];

      // ── 1. Logo → the full stop of "global brands." ───────────────────
      list.push({
        id: "logo",
        from: 0,
        to: vh * 0.015,
        at: () => dot(logo),
        // Out through the quiet band above the headline, then around its far
        // side, so the sun never crosses the words it is about to finish.
        via: (_a, b) => {
          const h1 = heroStop.closest("h1")!.getBoundingClientRect();
          const above = lerp(64, h1.top, wide ? 0.42 : 0.3);
          const right = Math.min(vw - edge, h1.right + (wide ? 70 : 2));
          return [
            { x: vw * 0.2, y: above + (wide ? 34 : 6) },
            { x: vw * 0.52, y: above - (wide ? 26 : 4) },
            { x: right, y: lerp(h1.top, b.y, 0.35) },
            { x: Math.min(vw - 8, b.x + (right - b.x) * 0.6), y: b.y + (wide ? 16 : 8) },
          ];
        },
        swell: wide ? 7 : 3,
      });
      list.push({
        id: "hero-stop",
        from: vh * (cinematic ? 0.78 : 0.17),
        to: vh * (cinematic ? SUN_LEAD + 0.03 : 0.27),
        at: () => ({ ...dot(heroStop), glow: 1.15 }),
        via: (a, b) =>
          cinematic
            ? [{ x: a.x + (vw - a.x) * 0.42, y: Math.max(a.y, vh * 0.3) }, { x: vw * 0.8, y: vh * 0.62 }, { x: vw * 0.6, y: b.y + vh * 0.12 }]
            : [{ x: vw - edge, y: lerp(a.y, b.y, 0.35) }, { x: vw - edge, y: lerp(a.y, b.y, 0.75) }],
        swell: 3,
      });

      // ── 2. Nucleus of the four orbits → "One commerce engine." ────────
      if (cinematic) {
        const layout = KNOCKOUT_HEADINGS.home.desktop;
        const heroTop = hero.getBoundingClientRect().top + y0;
        const t0 = heroTop + vh * SUN_LEAD;
        list.push({
          id: "nucleus",
          from: t0 + vh * 0.92,
          to: t0 + vh * 1.9,
          at: () => {
            const r = stage.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 - 76, r: 12, glow: 1.2 };
          },
          via: (a, b) => [{ x: lerp(a.x, b.x, 0.35), y: a.y + vh * 0.2 }, { x: lerp(a.x, b.x, 0.85), y: b.y + vh * 0.16 }],
        });
        list.push({
          id: "engine-stop",
          from: t0 + vh * (DESKTOP_TIMELINE.title[1] + 0.02),
          to: t0 + vh * (DESKTOP_TIMELINE.total + 0.12),
          at: () => {
            const r = stage.getBoundingClientRect();
            const s = settledStop(layout, r.width, r.height);
            return { x: r.left + s.x, y: r.top + s.y, r: s.r * 1.04 };
          },
        });
      } else {
        const c = docMid(engineStop);
        list.push({ id: "engine-stop", from: when(c, 0.66), to: when(c, 0.45), at: () => dot(engineStop) });
      }
      // Down past the brand marquee along the outer margin.
      list[list.length - 1].via = (a, b) => [
        { x: vw - edge, y: lerp(a.y, vh * 0.5, 0.4) },
        { x: vw - edge, y: vh * 0.55 },
        { x: vw - edge, y: Math.max(vh * 0.55, b.y - 48) },
      ];

      // ── 3. Impact: each figure in turn ────────────────────────────────
      for (let i = 0; i < 5; i++) {
        const el = q(`stat-${i}`);
        if (!el) continue;
        const column = i === 0 ? 0 : wide ? i - 1 : (i - 1) % 2;
        const at = when(docMid(el), i === 0 ? 0.88 : (wide ? 0.68 : 0.62) - column * 0.13);
        list.push({
          id: `stat-${i}`,
          from: at,
          to: at + vh * (i === 0 ? 0.13 : 0.025),
          at: () => {
            const r = el.getBoundingClientRect();
            return i === 0
              ? { x: Math.min(vw - 14, r.right + (wide ? 26 : 14)), y: r.top + r.height * 0.24, r: wide ? 13 : 8, glow: 1.1 }
              : { x: r.right + 15, y: r.top + r.height * 0.5, r: small };
          },
          swell: 1.5,
        });
      }
      const lastStat = list[list.length - 1];
      lastStat.via = (a, b) => [
        { x: vw - edge, y: lerp(a.y, vh * 0.5, 0.5) },
        { x: vw - edge, y: vh * 0.62 },
        { x: lerp(vw - edge, b.x, 0.5), y: vh * 0.8 },
      ];

      // ── 4. Timeline: pinned, one milestone at a time ──────────────────
      const eras = Array.from(grid.querySelectorAll<HTMLElement>("ul > li"));
      const travel = Math.round(vh * (wide ? 2.6 : 1.5));
      spacer.style.height = `${travel}px`;
      const gridH = grid.offsetHeight;
      const pin = Math.round(gridH > vh - 96 ? Math.max(vh - gridH - 16, -40) : Math.max(84, (vh - gridH) / 2));
      grid.style.position = "sticky";
      grid.style.top = `${pin}px`;
      if (wide) {
        const first = eras[0].offsetHeight / 2;
        line.style.top = `${first}px`;
        line.style.height = `${eras[eras.length - 1].offsetTop - eras[0].offsetTop}px`;
      } else {
        line.style.top = line.style.height = "";
      }
      const eraFrom = track.getBoundingClientRect().top + y0 - pin;
      const last = eras.length - 1;
      // Rests at each milestone, moving on between them.
      const eraAt = (t: number) => {
        const f = clamp(t) * last;
        const i = Math.floor(f);
        return i + smooth(clamp((f - i - 0.22) / 0.56));
      };
      list.push({
        id: "era",
        from: eraFrom,
        to: eraFrom + travel,
        at: (t) => {
          const r = line.getBoundingClientRect();
          const p = eraAt(t) / last;
          const grow = lerp(small, wide ? 10 : 8, p * p);
          return r.height > r.width
            ? { x: r.left + r.width / 2, y: r.top + r.height * p, r: grow, glow: 1 + p * 0.6 }
            : { x: r.left + r.width * p, y: r.top + r.height / 2, r: grow, glow: 1 + p * 0.6 };
        },
        via: (a, b) => [{ x: edge, y: lerp(a.y, b.y, 0.45) + vh * 0.05 }],
      });
      sunActions.goToEra = (i) => window.scrollTo({ top: eraFrom + (travel * i) / last + 1, behavior: "smooth" });

      // ── 5. The four illustrations ─────────────────────────────────────
      const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-sun-card]"));
      const stacked = window.matchMedia("(min-width: 768px)").matches;
      const BASE_TOP = 240;
      // Sticky cards report their stuck position, so add up the flow instead.
      let flow = deck.getBoundingClientRect().top + y0 + (deck.firstElementChild as HTMLElement).offsetHeight;
      const tops = cards.map((card) => {
        const top = flow + parseFloat(getComputedStyle(card).marginTop);
        flow = top + card.offsetHeight;
        return top;
      });
      cards.forEach((card, i) => {
        const key = card.dataset.sunCard!;
        const route = ROUTES[key];
        const pictures = Array.from(card.querySelectorAll<HTMLElement>("[data-sun-art]"));
        const art = () => pictures.find((p) => p.offsetParent !== null) ?? pictures[0];
        const from = stacked ? tops[i] - BASE_TOP - vh * (i === 3 ? 0.26 : 0.03) : when(tops[i] + card.offsetHeight * 0.3, 0.72);
        const to = stacked ? (i === 3 ? tops[i] - BASE_TOP + vh * 0.22 : tops[i + 1] - vh * 0.74) : from + vh * 0.36;
        list.push({
          id: key,
          from,
          to,
          at: (t) => {
            const r = art().getBoundingClientRect();
            // object-contain, bottom-aligned, 4:5 artwork.
            const w = Math.min(r.width, r.height * 0.8);
            const h = w / 0.8;
            const p = curve(route, smooth(t) * 0.55 + t * 0.45);
            const base = clamp(w * 0.04, 4, 11);
            const rise = key === "sustainability" ? lerp(base * 1.5, base * 2.1, t) : base;
            return { x: r.left + (r.width - w) / 2 + p.x * w, y: r.bottom - h + p.y * h, r: rise, glow: key === "sustainability" ? 1.5 : 1.1 };
          },
          via: (a, b) => [arc(a, b, i % 2 ? -0.22 : 0.22)],
          swell: 2,
        });
      });

      // ── 6. Beside the capability cards ────────────────────────────────
      const col = offers.getBoundingClientRect();
      const gutter = wide ? 32 : Math.min(12, col.left - 19);
      const sway = wide ? 9 : 2;
      const waves = offers.querySelectorAll("article").length / 2;
      const along = (p: number): Point => ({ x: -gutter + Math.sin(p * waves * Math.PI * 2) * sway, y: p * col.height });
      const d = Array.from({ length: 121 }, (_, i) => along(i / 120))
        .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join("");
      q("offers-path")?.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
      const colTop = col.top + y0;
      list.push({
        id: "offers",
        from: when(colTop, 0.5),
        to: when(colTop + col.height, 0.5),
        at: (t) => {
          const r = offers.getBoundingClientRect();
          const p = along(t);
          return { x: r.left + p.x, y: r.top + p.y, r: small, glow: 0.8 };
        },
      });

      // ── 7. Sunset, then home to the logo ──────────────────────────────
      max = root.scrollHeight - vh;
      const finale = Math.max(when(docMid(sunset), 0.98), when(colTop + col.height, 0.5) + 1);
      const leg = max - finale;
      list.push({
        id: "sunset",
        from: finale + leg * 0.19,
        to: finale + leg * 0.29,
        at: (t) => {
          const r = sunset.getBoundingClientRect();
          const full = clamp(Math.min(vw, vh) * 0.24, 90, 190);
          return { x: r.left + Math.min(r.width, vw * 0.5) * 0.56, y: r.top + r.height * lerp(0.5, 0.72, t), r: full * lerp(0.92, 1, Math.sin(t * Math.PI)), glow: 0.9 };
        },
      });
      list.push({
        id: "cta",
        from: finale + leg * 0.45,
        to: finale + leg * 0.49,
        at: () => {
          const r = cta.getBoundingClientRect();
          return { x: wide ? r.left - 24 : Math.min(vw - edge, r.right + 24), y: r.top + r.height / 2, r: small + 2, glow: 1.3 };
        },
        // Climb the column gap (outer rail on phones), then sweep above the copy.
        via: (a, b) => {
          const rail = wide ? a.x : vw - edge;
          const top = Math.max(80, sunset.getBoundingClientRect().top - 62);
          return [
            { x: rail, y: wide ? lerp(a.y, top, 0.58) : a.y },
            { x: rail - 4, y: top + 18 },
            { x: rail - 44, y: top },
            { x: lerp(b.x, rail, 0.36), y: 86 },
            { x: b.x + 20, y: 76 },
          ];
        },
        swell: 2,
      });
      list.push({ id: "home", from: max - 2, to: max + 1, at: () => dot(logo) });

      // Short screens can squeeze ranges together: keep them in order with
      // room to travel between.
      const gap = vh * 0.05;
      for (let i = 1; i < list.length; i++) {
        const s = list[i];
        const least = list[i - 1].to + gap;
        if (s.from < least) {
          s.to = Math.max(least + 1, s.to);
          s.from = least;
        }
      }
      const home = list[list.length - 1];
      home.from = Math.min(home.from, max - 2);
      stations = list;
      return true;
    }

    // ── One frame: a pure function of scroll position ────────────────────
    function render() {
      frame = 0;
      if (!stations.length) return;
      const y = clamp(window.scrollY, 0, max);
      let i = stations.length - 1;
      while (i > 0 && y < stations[i].from) i--;
      const here = stations[i];
      const next = stations[i + 1];

      let p: Body;
      let crossing = 0;
      if (!next || y <= here.to) {
        p = here.at(clamp((y - here.from) / Math.max(1, here.to - here.from)));
      } else {
        const a = here.at(1);
        const b = next.at(0);
        crossing = clamp((y - here.to) / Math.max(1, next.from - here.to));
        const e = crossing * crossing * (3 - 2 * crossing);
        const c = curve([a, ...(here.via?.(a, b) ?? [arc(a, b, 0.16)]), b], e);
        // Anchors can be off screen while the sun is on its way; it isn't.
        const keep = Math.sin(Math.PI * crossing);
        const inView = clamp(c.y, 76, vh - 28);
        // Ease into the margin without shifting the measured endpoints.
        const inset = lerp(6, wide ? 36 : 23, smooth(clamp(keep * 2)));
        p = {
          x: clamp(c.x, inset, vw - inset),
          y: lerp(c.y, inView, clamp(keep * 6)),
          r: lerp(a.r, b.r, e) + (here.swell ?? 0) * keep,
          glow: lerp(a.glow ?? 1, b.glow ?? 1, e),
        };
      }

      const where = y <= here.to || !next ? here.id : "";
      body.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
      core.style.scale = (p.r / 20).toFixed(4);
      // Solid while small; light rather than a disc once it swells into a sunset.
      const dusk = smooth(clamp((p.r - 24) / 48));
      core.style.opacity = (1 - dusk).toFixed(3);
      // Broaden the light across the horizon as the solid core dissolves.
      const scale = (14 + p.r * 2.7) / 110;
      halo.style.scale = [(scale * (1 + dusk * 0.55)).toFixed(4), (scale * (1 - dusk * 0.34)).toFixed(4)].join(" ");
      const offLogo = here.id === "logo" ? clamp(crossing * 8) : next?.id === "home" ? clamp((1 - crossing) * 8) : here.id === "home" ? 0 : 1;
      halo.style.opacity = ((0.55 + dusk * 0.2) * (p.glow ?? 1) * offLogo).toFixed(3);

      const nearHeader = here.id === "logo" || here.id === "home" || (next?.id === "home" && crossing > 0.65);
      layer.style.zIndex = nearHeader ? Z_ABOVE_HEADER : Z_BEHIND_TEXT;

      // Behind the hills: hide whatever is below the ridge line.
      let clip = "none";
      if (where === "sustainability") {
        const art = Array.from(document.querySelectorAll<HTMLElement>('[data-sun-card="sustainability"] [data-sun-art]')).find((el) => el.offsetParent !== null);
        if (art) {
          const r = art.getBoundingClientRect();
          const h = Math.min(r.width, r.height * 0.8) / 0.8;
          clip = `inset(0 0 ${Math.max(0, vh - (r.bottom - h + HORIZON * h)).toFixed(1)}px 0)`;
        }
      }
      layer.style.clipPath = clip;

      sunBody.active = i <= stations.findIndex((s) => s.id === "engine-stop") && (y > here.to || i > 0);
      sunBody.x = p.x;
      sunBody.y = p.y;

      // ── What the sun touches ───────────────────────────────────────────
      const index = (id: string) => stations.findIndex((s) => s.id === id);

      const nucleus = stations[index("nucleus")];
      const orbits = q<SVGSVGElement>("orbits");
      if (nucleus && orbits) {
        const drawn = smooth(clamp((y - (nucleus.from - vh * 0.42)) / (vh * 0.62)));
        const gone = clamp((y - (nucleus.to - vh * 0.1)) / (vh * 0.4));
        orbits.style.opacity = String(drawn > 0 ? 1 - gone : 0);
        if (drawn > 0 && gone < 1) {
          const c = nucleus.at(0);
          const box = q("stage")!.getBoundingClientRect();
          orbits.style.transform = `translate(${c.x - box.left}px, ${c.y - box.top}px) scale(${lerp(1.35, 1, drawn) + gone * 0.25})`;
          Array.from(orbits.children).forEach((o, k) => {
            (o as SVGElement).style.strokeDashoffset = String(1 - clamp(drawn * 1.45 - k * 0.15));
          });
        }
      }

      for (let k = 0; k < 5; k++) {
        const s = stations[index(`stat-${k}`)];
        if (!s) continue;
        const run = vh * (k === 0 ? 0.42 : 0.36);
        const count = clamp((y - (s.from - run)) / run);
        setSun(`count:stat-${k}`, 1 - Math.pow(1 - count, 3));
        const glow = Math.min(clamp((y - (s.from - vh * 0.06)) / (vh * 0.06)), clamp(1 - (y - s.to) / (vh * 0.16)));
        light(document.querySelector<HTMLElement>(`[data-sun-lit="stat-${k}"]`), glow);
      }

      const era = stations[index("era")];
      if (era) {
        const t = clamp((y - era.from) / (era.to - era.from));
        const n = document.querySelectorAll('[data-sun="era-grid"] ul > li').length - 1;
        setSun("era", Math.round(t * n));
        const line = q("era-line");
        const f = t * n;
        const fi = Math.floor(f);
        line?.style.setProperty("--drawn", ((fi + smooth(clamp((f - fi - 0.22) / 0.56))) / n).toFixed(4));
      }

      const walk = stations[index("offers")];
      if (walk) {
        const t = clamp((y - walk.from) / (walk.to - walk.from));
        const path = q("offers-path")?.lastElementChild as SVGElement | null;
        path?.setAttribute("stroke-dashoffset", (1 - t).toFixed(4));
        const beside = clamp((y - walk.from + vh * 0.1) / (vh * 0.1)) * clamp((walk.to + vh * 0.1 - y) / (vh * 0.1));
        document.querySelectorAll<HTMLElement>('[data-sun-lit="offer"]').forEach((card) => {
          if (beside === 0) return light(card, 0);
          const r = card.getBoundingClientRect();
          light(card, beside * clamp(1.25 - Math.abs(r.top + r.height / 2 - p.y) / (r.height * 0.5)));
        });
      }

      const button = stations[index("cta")];
      if (button) {
        const glow = Math.min(clamp((y - (button.from - vh * 0.08)) / (vh * 0.08)), clamp(1 - (y - button.to) / (vh * 0.12)));
        light(q("cta"), glow);
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const remeasure = () => {
      if (measure()) {
        root.dataset.sunJourney = "";
        layer.style.visibility = "visible";
      }
      schedule();
    };

    remeasure();
    render();
    // Listen last, so each frame the hero and the card deck move first and the
    // sun reads where they are now, not where they were a frame ago.
    const listen = window.setTimeout(() => window.addEventListener("scroll", schedule, { passive: true }), 0);
    window.addEventListener("resize", remeasure);
    const observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    let alive = true;
    document.fonts?.ready.then(() => alive && remeasure());

    return () => {
      alive = false;
      window.clearTimeout(listen);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      observer.disconnect();
      delete root.dataset.sunJourney;
      sunBody.active = false;
      sunActions.goToEra = undefined;
      lit.forEach((_, el) => el.style.removeProperty("--lit"));
      const grid = q("era-grid");
      const spacer = q("era-spacer");
      if (grid) grid.style.position = grid.style.top = "";
      if (spacer) spacer.style.height = "";
      clearSun();
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden="true" className="pointer-events-none fixed inset-0" style={{ visibility: "hidden", zIndex: 60 }}>
      <div ref={bodyRef} className="sun-body">
        <div ref={haloRef} className="sun-halo" />
        <div ref={coreRef} className="sun-core" />
      </div>
    </div>
  );
}
