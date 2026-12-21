/**
 * The logo's saffron dot as the full stop of a page headline: the brand's sun.
 * Use it once per screen, on the last word of the h1.
 *
 * `anchor` is for the home page, where the travelling sun (sun/SunJourney)
 * lands here: the dot marks the spot and is hidden while the journey runs.
 */
export function SunStop({ children, anchor }: { children: string; anchor?: "hero-stop" | "engine-stop" }) {
  return (
    <span className="whitespace-nowrap">
      {children}
      <span aria-hidden data-sun={anchor} className="sun-dot" />
      <span className="sr-only">.</span>
    </span>
  );
}
