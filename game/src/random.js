// A tiny seeded random number generator (mulberry32) so a run with a fixed
// seed plays out exactly the same way every time. The screenshot scenes and
// the autopilot rely on it; live games seed it from Math.random().
export function createRandom(seed) {
  let a = seed >>> 0;
  return {
    next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // Integer in [min, max).
    int(min, max) {
      return min + Math.floor(this.next() * (max - min));
    },
    // Float in [min, max).
    range(min, max) {
      return min + this.next() * (max - min);
    },
    // Pick one element of an array.
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}
