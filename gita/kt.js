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

// java.util.Random and Collections.shuffle, exactly as on Android: the verse of the day is the same in the app and here.
const JRandom = {
  shuffled(list, seed) {
    const M = (1n << 48n) - 1n, K = 0x5DEECE66Dn; let s = (BigInt(seed) ^ K) & M;
    const next31 = () => { s = (s * K + 11n) & M; return Number(s >> 17n); };
    const nextInt = n => { let r = next31(); if ((n & -n) === n) return Math.floor(n * r / 2147483648); for (let u = r; u - (r = u % n) + (n - 1) > 2147483647; u = next31()); return r; };
    const a = list.slice(); for (let i = a.length; i > 1; i--) { const j = nextInt(i); const t = a[i - 1]; a[i - 1] = a[j]; a[j] = t; } return a;
  },
};
