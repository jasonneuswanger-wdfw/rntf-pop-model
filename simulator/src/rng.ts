const M0 = 0xd2511f53,
  M1 = 0xcd9e8d57,
  W0 = 0x9e3779b9,
  W1 = 0xbb67ae85;
function highWord(a: number, b: number) {
  const a0 = a & 65535,
    a1 = a >>> 16,
    b0 = b & 65535,
    b1 = b >>> 16;
  const middle = ((a0 * b0) >>> 16) + ((a0 * b1) & 65535) + ((a1 * b0) & 65535);
  return (a1 * b1 + ((a0 * b1) >>> 16) + ((a1 * b0) >>> 16) + (middle >>> 16)) >>> 0;
}
export function philox4x32(counter: readonly number[], key: readonly number[]): number[] {
  if (counter.length !== 4 || key.length !== 2)
    throw new Error('Philox requires four counter and two key words.');
  let [a, b, c, d] = counter,
    [k0, k1] = key;
  for (let round = 0; round < 10; round++) {
    const na = (highWord(M1, c) ^ b ^ k0) >>> 0,
      nb = Math.imul(M1, c) >>> 0;
    const nc = (highWord(M0, a) ^ d ^ k1) >>> 0,
      nd = Math.imul(M0, a) >>> 0;
    a = na;
    b = nb;
    c = nc;
    d = nd;
    k0 = (k0 + W0) >>> 0;
    k1 = (k1 + W1) >>> 0;
  }
  return [a, b, c, d];
}
function checked(name: string, value: number, max: number) {
  if (!Number.isSafeInteger(value) || value < 0 || value > max)
    throw new Error(name + ' must be an integer between 0 and ' + max + '.');
  return value;
}
const logFactorial = [0];
for (let k = 1; k <= 64; k++) logFactorial.push(logFactorial[k - 1] + Math.log(k));
function logPoisson(k: number, mean: number) {
  if (k <= 64) return k * Math.log(mean) - mean - logFactorial[k];
  const delta = (mean - k) / k;
  // k*(log(1+delta)-delta) evaluated without cancellation close to the mean.
  const dev =
    Math.abs(delta) < 1e-4
      ? k * delta * delta * (-0.5 + delta * (1 / 3 + delta * (-0.25 + delta * 0.2)))
      : k * Math.log1p(delta) - (mean - k);
  const inv = 1 / k,
    correction = inv * (1 / 12 - inv * inv * (1 / 360 - (inv * inv) / 1260));
  return dev - 0.5 * Math.log(2 * Math.PI * k) - correction;
}
function seedKey(hex: string): number[] {
  if (!/^[0-9a-fA-F]{16}$/.test(hex)) throw new Error('Seed must have exactly 16 hexadecimal digits.');
  return [Number.parseInt(hex.slice(8), 16), Number.parseInt(hex.slice(0, 8), 16)];
}
export class CounterStream {
  private key: number[];
  private counter: number[];
  private local = 0;
  private index = 4;
  private words: number[] = [];
  constructor(seedHex: string, prefix: readonly number[] = [0, 0, 0, 0]) {
    this.key = seedKey(seedHex);
    if (prefix.length !== 4 || (prefix[0] & 0x3fffff) !== 0)
      throw new Error('Stream prefix requires four words with 22 low bits reserved for local blocks.');
    this.counter = prefix.slice();
  }
  uint32(): number {
    if (this.index === 4) {
      if (this.local >= 2 ** 22) throw new Error('Philox local block address exhausted.');
      this.counter[0] = ((this.counter[0] & 0xffc00000) | this.local++) >>> 0;
      this.words = philox4x32(this.counter, this.key);
      this.index = 0;
    }
    return this.words[this.index++];
  }
  uniform() {
    return ((this.uint32() >>> 6) * 2 ** 26 + (this.uint32() >>> 6) + 0.5) / 2 ** 52;
  }
  normal() {
    return Math.sqrt(-2 * Math.log(this.uniform())) * Math.cos(2 * Math.PI * this.uniform());
  }
  poisson(mean: number): number {
    if (!Number.isFinite(mean) || mean < 0 || mean > Number.MAX_SAFE_INTEGER)
      throw new Error('Poisson mean must be nonnegative, finite and within the supported count range.');
    if (mean === 0) return 0;
    if (mean < 30) {
      const limit = Math.exp(-mean);
      let p = 1,
        n = 0;
      do {
        p *= this.uniform();
        n++;
      } while (p > limit);
      return n - 1;
    }
    // Hörmann transformed rejection with a squeeze (PTRS).
    const b = 0.931 + 2.53 * Math.sqrt(mean),
      a = -0.059 + 0.02483 * b,
      invAlpha = 1.1239 + 1.1328 / (b - 3.4),
      vr = 0.9277 - 3.6224 / (b - 2);
    for (;;) {
      const u = this.uniform() - 0.5,
        v = this.uniform(),
        us = 0.5 - Math.abs(u);
      const k = Math.floor(((2 * a) / us + b) * u + mean + 0.43);
      if (k < 0 || (us < 0.013 && v > us)) continue;
      if ((us >= 0.07 && v <= vr) || Math.log((v * invAlpha) / (a / (us * us) + b)) <= logPoisson(k, mean)) {
        if (!Number.isSafeInteger(k)) throw new Error('Poisson draw exceeds exact integer range.');
        return k;
      }
    }
  }
  private gamma(shape: number): number {
    // Marsaglia–Tsang rejection; beta order statistics below only require shape >= 1.
    const d = shape - 1 / 3,
      c = 1 / Math.sqrt(9 * d);
    for (;;) {
      const x = this.normal(),
        root = 1 + c * x;
      if (root <= 0) continue;
      const v = root ** 3,
        u = this.uniform();
      if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }
  binomial(n: number, p: number): number {
    if (!Number.isSafeInteger(n) || n < 0 || !Number.isFinite(p) || p < 0 || p > 1)
      throw new Error('Binomial requires a nonnegative integer count and a probability in [0,1].');
    if (!n || !p) return 0;
    if (p === 1) return n;
    if (p > 0.5) return n - this.binomial(n, 1 - p);
    if (n * p <= 20) {
      const logq = Math.log1p(-p);
      let elapsed = 0,
        k = 0;
      while (elapsed <= n) {
        elapsed += 1 + Math.floor(Math.log(this.uniform()) / logq);
        if (elapsed > n) break;
        k++;
      }
      return k;
    }
    // The pivot is the k-th of n ordered uniforms. Conditional on its position,
    // the remaining uniforms are independent on the appropriate subinterval.
    const k = Math.floor((n + 1) * p),
      a = this.gamma(k),
      b = this.gamma(n - k + 1),
      pivot = a / (a + b);
    return pivot <= p ? k + this.binomial(n - k, (p - pivot) / (1 - pivot)) : this.binomial(k - 1, p / pivot);
  }
  multinomial(n: number, ps: readonly number[]): number[] {
    checked('Multinomial count', n, Number.MAX_SAFE_INTEGER);
    if (!ps.length || ps.some((p) => !Number.isFinite(p) || p < 0 || p > 1))
      throw new Error('Multinomial requires finite probabilities in [0,1].');
    const tail = Array<number>(ps.length + 1).fill(0);
    for (let i = ps.length - 1; i >= 0; i--) tail[i] = ps[i] + tail[i + 1];
    if (Math.abs(tail[0] - 1) > 1e-12) throw new Error('Multinomial probabilities must sum to one.');
    let remaining = n;
    return ps.map((p, i) => {
      if (!p || !remaining) return 0;
      const v = tail[i + 1] === 0 ? remaining : this.binomial(remaining, p / tail[i]);
      remaining -= v;
      return v;
    });
  }
}
export function stream(
  seed: string,
  outer: number,
  inner: number,
  year: number,
  window: number,
  process: number,
  cell = 0,
  subdraw = 0,
  scope = 0,
) {
  checked('outer', outer, 0xffffff);
  checked('inner', inner, 65535);
  checked('year', year, 4095);
  checked('window', window, 255);
  checked('process', process, 255);
  checked('source cell', cell, 1023);
  checked('subdraw', subdraw, 1023);
  checked('scope', scope, 7);
  // MSB to LSB: scope 3, outer 24, population 10, inner 16, year 12, window 8,
  // process 8, cell 10, destination 10, coupling 5, block 22. Population/coupling = 0.
  return new CounterStream(seed, [
    (subdraw << 27) >>> 0,
    ((subdraw >>> 5) | (cell << 5) | (process << 15) | (window << 23) | ((year & 1) << 31)) >>> 0,
    ((year >>> 1) | (inner << 11)) >>> 0,
    ((outer << 5) | (scope << 29)) >>> 0,
  ]);
}
