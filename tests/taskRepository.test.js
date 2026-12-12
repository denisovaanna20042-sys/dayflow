import test from 'node:test';
import assert from 'node:assert/strict';
import { createTask, createTaskRepository } from '../src/lib/taskRepository.js';

function fakeClient(result = { data: null, error: null }) {
  const calls = [];
  const query = {
    select(...args) { calls.push(['select', ...args]); return this; },
    insert(...args) { calls.push(['insert', ...args]); return this; },
    update(...args) { calls.push(['update', ...args]); return this; },
    delete(...args) { calls.push(['delete', ...args]); return this; },
    eq(...args) { calls.push(['eq', ...args]); return this; },
    order(...args) { calls.push(['order', ...args]); return this; },
    maybeSingle() { calls.push(['maybeSingle']); return Promise.resolve(result); },
    then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
  };
  return { calls, client: { from: (table) => { calls.push(['from', table]); return query; } } };
}

test('creates a normalized task with default statuses', () => {
  const task = createTask('  Подготовить проект  ', '2026-12-12');
  assert.match(task.id, /^[0-9a-f-]{36}$/i);
  assert.equal(task.title, 'Подготовить проект');
  assert.equal(task.completed, false);
  assert.equal(task.isImportant, false);
});

test('rejects an empty title or missing date', () => {
  assert.equal(createTask('   ', '2026-12-12'), null);
  assert.equal(createTask('Задача', ''), null);
});

test('loads only rows for the authenticated UID and maps database fields', async () => {
  const row = { id: 'task-1', user_id: 'auth-user-a', title: 'Личная задача', date: '2026-12-12', completed: false, is_important: true };
  const { client, calls } = fakeClient({ data: [row], error: null });
  const repository = createTaskRepository(client);

  assert.deepEqual(await repository.getAll('auth-user-a'), [{ id: 'task-1', title: 'Личная задача', date: '2026-12-12', completed: false, isImportant: true }]);
  assert.ok(calls.some(([method, field, value]) => method === 'eq' && field === 'user_id' && value === 'auth-user-a'));
});

test('refuses database access without an authenticated UID', async () => {
  const { client, calls } = fakeClient();
  const repository = createTaskRepository(client);
  await assert.rejects(repository.getAll(''), /signed-in account/);
  assert.deepEqual(calls, []);
});

test('assigns new rows to the authenticated UID, never an email supplied by the form', async () => {
  const { client, calls } = fakeClient();
  const repository = createTaskRepository(client);
  const task = { id: 'task-1', title: 'Тестовая задача', date: '2026-12-12', completed: false, isImportant: false };

  await repository.insert(task, 'auth-user-a');
  assert.deepEqual(calls.find(([method]) => method === 'insert'), ['insert', {
    id: 'task-1', user_id: 'auth-user-a', title: 'Тестовая задача', date: '2026-12-12', completed: false, is_important: false,
  }]);
});
