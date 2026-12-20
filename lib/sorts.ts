/* Five sorts as generators. Each yield names the two bars involved and says
   whether it was a comparison (1) or a write (0). The race charges one tick per
   comparison; writes are drawn but free. */

export type Step = [number, number, 0 | 1];
type Sort = (a: number[], lo?: number, hi?: number) => Generator<Step, void, void>;

function swap(a: number[], i: number, j: number) {
  [a[i], a[j]] = [a[j], a[i]];
}

export function* quick(a: number[], lo = 0, hi = a.length - 1): Generator<Step, void, void> {
  if (lo >= hi) return;
  swap(a, (lo + hi) >> 1, hi);
  let p = lo;
  for (let i = lo; i < hi; i++) {
    yield [i, hi, 1];
    if (a[i] < a[hi]) {
      if (i !== p) { swap(a, i, p); yield [i, p, 0]; }
      p++;
    }
  }
  swap(a, p, hi);
  yield [p, hi, 0];
  yield* quick(a, lo, p - 1);
  yield* quick(a, p + 1, hi);
}

export function* merge(a: number[], lo = 0, hi = a.length - 1): Generator<Step, void, void> {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  yield* merge(a, lo, mid);
  yield* merge(a, mid + 1, hi);
  const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
  let i = 0, j = 0, k = lo;
  while (i < left.length || j < right.length) {
    if (i < left.length && j < right.length) yield [lo + i, mid + 1 + j, 1];
    const takeLeft = j >= right.length || (i < left.length && left[i] <= right[j]);
    a[k] = takeLeft ? left[i++] : right[j++];
    yield [k, k, 0];
    k++;
  }
}

export function* heap(a: number[]): Generator<Step, void, void> {
  function* down(i: number, end: number): Generator<Step, void, void> {
    for (;;) {
      let big = i;
      for (const c of [2 * i + 1, 2 * i + 2]) {
        if (c < end) { yield [big, c, 1]; if (a[c] > a[big]) big = c; }
      }
      if (big === i) return;
      swap(a, i, big);
      yield [i, big, 0];
      i = big;
    }
  }
  for (let i = (a.length >> 1) - 1; i >= 0; i--) yield* down(i, a.length);
  for (let end = a.length - 1; end > 0; end--) {
    swap(a, 0, end);
    yield [0, end, 0];
    yield* down(0, end);
  }
}

export function* insertion(a: number[]): Generator<Step, void, void> {
  for (let i = 1; i < a.length; i++) {
    for (let j = i; j > 0; j--) {
      yield [j - 1, j, 1];
      if (a[j - 1] <= a[j]) break;
      swap(a, j - 1, j);
      yield [j - 1, j, 0];
    }
  }
}

export function* bubble(a: number[]): Generator<Step, void, void> {
  for (let end = a.length - 1; end > 0; end--) {
    let moved = false;
    for (let i = 0; i < end; i++) {
      yield [i, i + 1, 1];
      if (a[i] > a[i + 1]) { swap(a, i, i + 1); moved = true; yield [i, i + 1, 0]; }
    }
    if (!moved) return;
  }
}

export const LANES: { id: string; name: string; sort: Sort }[] = [
  { id: "quick", name: "Quick", sort: quick },
  { id: "merge", name: "Merge", sort: merge },
  { id: "heap", name: "Heap", sort: heap },
  { id: "insertion", name: "Insertion", sort: insertion },
  { id: "bubble", name: "Bubble", sort: bubble },
];

export type Lane = {
  a: number[];
  gen: Generator<Step, void, void> | null;
  look: Step | null;
  steps: number;
  place: number; // 0 while still running
  doneAt: number;
};

export type Race = { lanes: Lane[]; clock: number; finished: number; debt: number; running: boolean };

export const STARTS = ["shuffled", "nearly sorted", "backwards"] as const;
export type Start = (typeof STARTS)[number];

/** Every lane starts from the same bars in the same order, so the race is fair. */
export function createRace(n: number, maxHeight: number, start: Start): Race {
  const base = Array.from({ length: n }, (_, i) => 1 + Math.round((i / (n - 1)) * (maxHeight - 1)));
  if (start === "shuffled") for (let i = n - 1; i > 0; i--) swap(base, i, Math.floor(Math.random() * (i + 1)));
  if (start === "backwards") base.reverse();
  if (start === "nearly sorted") {
    for (let k = 0; k < Math.round(n / 6); k++) {
      const i = Math.floor(Math.random() * (n - 3));
      swap(base, i, i + 1 + Math.floor(Math.random() * 2));
    }
  }
  return {
    clock: 0, finished: 0, debt: 0, running: false,
    lanes: LANES.map((l) => {
      const a = base.slice();
      return { a, gen: l.sort(a), look: null, steps: 0, place: 0, doneAt: -1 };
    }),
  };
}

/** Advance every lane by the same number of comparisons. Returns lanes that finished now. */
export function advance(race: Race, dt: number, rate: number): number[] {
  race.clock += dt;
  if (!race.running) return [];
  race.debt += dt * rate;
  const done: number[] = [];
  while (race.debt >= 1) {
    race.debt--;
    const now: number[] = [];
    race.lanes.forEach((lane, i) => {
      if (!lane.gen) return;
      let r = lane.gen.next();
      while (!r.done && r.value[2] === 0) { lane.look = r.value; r = lane.gen.next(); }
      if (r.done) { lane.gen = null; lane.look = null; lane.doneAt = race.clock; now.push(i); }
      else { lane.look = r.value; lane.steps++; }
    });
    if (now.length) {
      const place = race.finished + 1; // a tie shares the place
      now.forEach((i) => { race.lanes[i].place = place; });
      race.finished += now.length;
      done.push(...now);
    }
    if (race.finished === race.lanes.length) { race.running = false; race.debt = 0; break; }
  }
  return done;
}
