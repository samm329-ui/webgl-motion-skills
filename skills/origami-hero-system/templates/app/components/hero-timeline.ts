/**
 * One animation clock shared by the particle sculpture and the chakra.
 *
 * The hero has a single requestAnimationFrame loop (in origami-hero). It
 * publishes elapsed time and Buddha-formation progress here; the chakra
 * subscribes and writes its deployment state straight to the DOM. No React
 * state updates per frame and no second timer/clock is introduced.
 */

export type HeroFrameListener = (elapsed: number, formation: number) => void;

/** The shared spring curve used by the chakra, hero copy and navigation. */
export function easeOutBack(t: number, s: number): number {
  const c1 = s;
  const c3 = c1 + 1;
  const u = t - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
}

export class HeroTimeline {
  elapsed = 0;
  formation = 0;

  private listeners = new Set<HeroFrameListener>();

  subscribe(listener: HeroFrameListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  tick(elapsed: number, formation: number): void {
    this.elapsed = elapsed;
    this.formation = formation;
    for (const listener of this.listeners) listener(elapsed, formation);
  }
}

/** The single clock instance shared by the particle field, chakra and hero copy. */
export const heroTimeline = new HeroTimeline();
