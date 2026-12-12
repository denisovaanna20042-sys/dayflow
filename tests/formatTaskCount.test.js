import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTaskCount } from '../src/lib/formatTaskCount.js';

test('formats zero tasks', () => {
  assert.equal(formatTaskCount(0), '0 задач');
});

test('formats singular and few tasks', () => {
  assert.equal(formatTaskCount(1), '1 задача');
  assert.equal(formatTaskCount(2), '2 задачи');
  assert.equal(formatTaskCount(4), '4 задачи');
});

test('formats many tasks and teens', () => {
  assert.equal(formatTaskCount(5), '5 задач');
  assert.equal(formatTaskCount(11), '11 задач');
  assert.equal(formatTaskCount(21), '21 задача');
});
