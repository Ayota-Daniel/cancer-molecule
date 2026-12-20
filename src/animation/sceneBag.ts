import { gsap } from 'gsap';

/*
 * A bag collects everything a scene starts during one step, so one call stops it all.
 * It is the React port's version of the prototype's makeBag().
 *
 * - GSAP tweens and timelines are recorded in a gsap.context() limited to the scene's
 *   root element. Code passed to run() is recorded too, even if it calls gsap directly.
 * - Timers and ticker callbacks are kept in a list of "stoppers".
 *
 * kill() stops animations where they are; it does not revert them. The next enter
 * decides what to reset, as in the prototype. The bag stays usable after kill(),
 * so a "Replay" button can kill and start again with the same bag.
 */
export interface SceneBag {
  run<T>(code: () => T): T;
  /* Runs code whose GSAP animations must NOT be stopped by kill() (they must finish). */
  untracked(code: () => void): void;
  timeline(vars?: gsap.TimelineVars): gsap.core.Timeline;
  to(targets: gsap.TweenTarget, vars: gsap.TweenVars): gsap.core.Tween;
  fromTo(targets: gsap.TweenTarget, fromVars: gsap.TweenVars, toVars: gsap.TweenVars): gsap.core.Tween;
  every(callback: () => void, milliseconds: number): void;
  later(callback: () => void, milliseconds: number): void;
  tick(callback: () => void): void;
  add(stopper: () => void): void;
  kill(): void;
}

export function createSceneBag(scope: Element): SceneBag {
  let context = gsap.context(() => {}, scope);
  let stoppers: Array<() => void> = [];

  function run<T>(code: () => T): T {
    return context.add(code);
  }

  function untracked(code: () => void): void {
    context.ignore(code);
  }

  function timeline(vars?: gsap.TimelineVars): gsap.core.Timeline {
    return run(() => gsap.timeline(vars));
  }

  function to(targets: gsap.TweenTarget, vars: gsap.TweenVars): gsap.core.Tween {
    return run(() => gsap.to(targets, vars));
  }

  function fromTo(
    targets: gsap.TweenTarget,
    fromVars: gsap.TweenVars,
    toVars: gsap.TweenVars,
  ): gsap.core.Tween {
    return run(() => gsap.fromTo(targets, fromVars, toVars));
  }

  function every(callback: () => void, milliseconds: number): void {
    const id = window.setInterval(callback, milliseconds);
    stoppers.push(() => window.clearInterval(id));
  }

  function later(callback: () => void, milliseconds: number): void {
    const id = window.setTimeout(callback, milliseconds);
    stoppers.push(() => window.clearTimeout(id));
  }

  function tick(callback: () => void): void {
    gsap.ticker.add(callback);
    stoppers.push(() => gsap.ticker.remove(callback));
  }

  function add(stopper: () => void): void {
    stoppers.push(stopper);
  }

  function kill(): void {
    context.kill();
    context = gsap.context(() => {}, scope);

    const toStop = stoppers;
    stoppers = [];
    for (const stop of toStop.reverse()) {
      stop();
    }
  }

  return { run, untracked, timeline, to, fromTo, every, later, tick, add, kill };
}
