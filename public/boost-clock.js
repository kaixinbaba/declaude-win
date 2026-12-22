const INTERVALS_MS = [3000, 10000, 20000, 60000];

export function tickDuration(seed) {
  return INTERVALS_MS[seed >>> 30];
}

// D1 chooses a nonzero seed once. Replay the same xorshift32 draws in the
// browser and on the server, independent of visits, polling and manual taps.
export function advanceClock(clock, now) {
  while (now >= clock.nextAt) {
    let x = clock.seed;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    clock.seed = x >>> 0;
    clock.auto++;
    clock.nextAt += tickDuration(clock.seed);
  }
}
