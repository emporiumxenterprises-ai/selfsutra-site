// Kotlin's seeded Random (XorWow) and list shuffle, ported exactly so the web app picks the same
// sandhya shlokas and daily quiz as the Android app on the same day.
const KRandom = (() => {
  function make(seed1, seed2) {
    let x = seed1 | 0, y = seed2 | 0, z = 0, w = 0, v = ~seed1, addend = ((seed1 << 10) ^ (seed2 >>> 4)) | 0;
    function nextInt() {
      let t = x;
      t = t ^ (t >>> 2);
      x = y; y = z; z = w;
      const v0 = v;
      w = v0;
      t = (t ^ (t << 1)) ^ v0 ^ (v0 << 4);
      v = t | 0;
      addend = (addend + 362437) | 0;
      return (t + addend) | 0;
    }
    for (let i = 0; i < 64; i++) nextInt();
    const nextBits = n => (nextInt() >>> (32 - n)) & ((-n) >> 31);
    function nextIntUntil(n) {
      if (n <= 0) throw new Error('bound');
      if ((n & -n) === n) return nextBits(31 - Math.clz32(n));
      let bits, val;
      do { bits = nextInt() >>> 1; val = bits % n; } while (((bits - val + (n - 1)) | 0) < 0);
      return val;
    }
    return { nextInt, nextIntUntil };
  }
  // Random(seed: Int) and Random(seed: Long) for seeds that fit in 53 bits.
  const ofInt = s => make(s | 0, (s | 0) >> 31);
  const ofLong = s => make(Number(BigInt.asIntN(32, BigInt(s))), Number(BigInt.asIntN(32, BigInt(s) >> 32n)));
  function shuffled(list, r) {
    const a = list.slice();
    for (let i = a.length - 1; i >= 1; i--) { const j = r.nextIntUntil(i + 1); const t = a[j]; a[j] = a[i]; a[i] = t; }
    return a;
  }
  return { ofInt, ofLong, shuffled };
})();
