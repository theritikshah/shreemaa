import { useSyncExternalStore } from "react";

/**
 * What the travelling sun tells the rest of the home page. SunJourney writes;
 * counters, the timeline and the particle scene read. Values are undefined
 * while the journey is off (reduced motion, other pages), and each reader then
 * falls back to its own standalone behaviour.
 */
type Key = "on" | "era" | `count:${string}`;

const values = new Map<Key, number>();
const listeners = new Set<() => void>();

export function setSun(key: Key, value: number | undefined) {
  if (values.get(key) === value) return;
  if (value === undefined) values.delete(key);
  else values.set(key, value);
  listeners.forEach((l) => l());
}

export function clearSun() {
  if (!values.size) return;
  values.clear();
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useSun(key: Key | undefined): number | undefined {
  return useSyncExternalStore(subscribe, () => (key ? values.get(key) : undefined), () => undefined);
}

/** Viewport position of the sun, read every frame by the hero's particle scene. */
export const sunBody = { active: false, x: 0, y: 0 };

/** Scrolls to a timeline milestone while the journey owns the timeline. */
export const sunActions: { goToEra?: (index: number) => void } = {};
