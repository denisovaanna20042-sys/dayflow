import test from 'node:test';
import assert from 'node:assert/strict';
import { createTask, taskRepository } from '../src/lib/taskRepository.js';

function useMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  globalThis.localStorage = {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
  return values;
}

test('creates and persists a task for the signed-in account', () => {
  useMemoryStorage();
  const task = createTask('  Подготовить проект  ', '2026-12-12');
  assert.equal(task.title, 'Подготовить проект');
  assert.equal(task.completed, false);
  assert.equal(task.isImportant, false);
  taskRepository.saveAll([task], 'anna@example.test');
  assert.deepEqual(taskRepository.getAll('anna@example.test'), [task]);
});

test('does not create a task from an empty title or missing date', () => {
  useMemoryStorage();
  assert.equal(createTask('   ', '2026-12-12'), null);
  assert.equal(createTask('Задача', ''), null);
});

test('isolates accounts and assigns legacy tasks only to the first account', () => {
  const legacyTask = { id: 'legacy-1', title: 'Старая запись', date: '2026-12-12', completed: false };
  const values = useMemoryStorage({ 'dayflow.tasks': JSON.stringify([legacyTask]) });
  assert.equal(taskRepository.getAll('first@example.test')[0].title, 'Старая запись');
  assert.deepEqual(taskRepository.getAll('second@example.test'), []);
  assert.equal(values.has('dayflow.tasks'), false);
  taskRepository.saveAll([{ ...legacyTask, title: 'Личная запись' }], 'first@example.test');
  assert.deepEqual(taskRepository.getAll('second@example.test'), []);
});

test('handles malformed saved JSON as an empty list', () => {
  useMemoryStorage({ 'dayflow.tasks.broken%40example.test': '{not json' });
  assert.deepEqual(taskRepository.getAll('broken@example.test'), []);
});
