import type { Progress } from '../store/store';
import { WORLDS, COSTUMES, GAMES, worldById, type World } from './data';

export type Status = 'notStarted' | 'inProgress' | 'completed' | 'readyForTest';

export function worldInfo(w: World, p: Progress) {
  const done = w.lessons.filter((l) => p.lessons[l.id]?.done).length;
  const started = w.lessons.some((l) => p.lessons[l.id]);
  const test = p.tests[w.id];
  const testOpen = done > 0;
  const status: Status = test && done === w.lessons.length ? 'completed' : testOpen && !test ? 'readyForTest' : started ? 'inProgress' : 'notStarted';
  return { done, total: w.lessons.length, testOpen, stars: test?.stars ?? 0, status, level: p.level[w.id] ?? 1 };
}

export const lessonStatus = (id: string, p: Progress): Status => (p.lessons[id]?.done ? 'completed' : p.lessons[id] ? 'inProgress' : 'notStarted');

export function pushRecent(p: Progress, kind: 'lesson' | 'test' | 'game', id: string): Progress['recent'] {
  return [{ kind, id, at: Date.now() }, ...p.recent.filter((r) => !(r.kind === kind && r.id === id))].slice(0, 8);
}

/** Recompute badges from progress; returns the new list and which ones are new. */
export function evalBadges(p: Progress, extra: { thinker?: boolean } = {}) {
  const have = new Set(p.badges);
  const add = (b: string, ok: boolean) => { if (ok) have.add(b); };
  for (const w of WORLDS) add(w.id, w.lessons.every((l) => p.lessons[l.id]?.done) && !!p.tests[w.id]);
  add('firstLesson', Object.values(p.lessons).some((l) => l.done));
  add('stars25', p.stars >= 25);
  add('thinker', !!extra.thinker || p.badges.includes('thinker'));
  add('gamer', GAMES.every((g) => p.games.includes(g)));
  add('explorer', WORLDS.every((w) => p.visited.includes(w.id)));
  const list = [...have];
  return { list, fresh: list.filter((b) => !p.badges.includes(b)) };
}
export const BADGE_IDS = [...WORLDS.map((w) => w.id), 'firstLesson', 'stars25', 'thinker', 'gamer', 'explorer'];

export const unlockedCostumes = (stars: number) => COSTUMES.filter((c) => stars >= c.stars).map((c) => c.id);

/** Overall learning level 1-5 from finished lessons + tests */
export function overallLevel(p: Progress) {
  const pts = Object.values(p.lessons).filter((l) => l.done).length + Object.keys(p.tests).length * 2;
  return Math.min(5, 1 + Math.floor(pts / 7));
}
export { worldById };
