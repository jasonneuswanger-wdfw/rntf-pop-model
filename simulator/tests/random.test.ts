import assert from 'node:assert/strict';
import { CounterStream, philox4x32, stream } from '../src/rng';

const words = philox4x32([0, 0, 0, 0], [0, 0]);
assert.deepEqual(words, [0x6627e8d5, 0xe169c58d, 0xbc57ac4c, 0x9b00dbd8]);
const a = stream('0123456789abcdef', 1, 2, 3, 0, 1, 4);
const b = stream('0123456789abcdef', 1, 2, 3, 0, 1, 4);
assert.deepEqual(
  Array.from({ length: 16 }, () => a.uint32()),
  Array.from({ length: 16 }, () => b.uint32()),
);
const u = new CounterStream('0000000000000001', [0, 0, 0, 0]);
for (let i = 0; i < 1000; i += 1) assert.ok(u.uniform() > 0 && u.uniform() < 1);
const edge = new CounterStream('0000000000000001');
assert.equal(edge.binomial(10000, 0), 0);
assert.equal(edge.binomial(10000, 1), 10000);
assert.equal(edge.poisson(0), 0);
const p = new CounterStream('0000000000abcdef');
const poissonMean = Array.from({ length: 400 }, () => p.poisson(4000)).reduce((x, y) => x + y, 0) / 400;
assert.ok(Math.abs(poissonMean - 4000) < 100);
const binomialMean =
  Array.from({ length: 400 }, () => p.binomial(10000, 0.3)).reduce((x, y) => x + y, 0) / 400;
assert.ok(Math.abs(binomialMean - 3000) < 100);
assert.throws(() => new CounterStream('zz'));
assert.throws(() => stream('0000000000000001', 0x1000000, 0, 0, 0, 0));
assert.throws(() => stream('0000000000000001', 0, 0, 0, 0, 0, 0x400));
console.log('random tests passed');
