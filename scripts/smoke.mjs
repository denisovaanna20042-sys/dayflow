import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';

const probe = createServer();
await new Promise((resolve, reject) => {
  probe.once('error', reject);
  probe.listen(0, '127.0.0.1', resolve);
});
const { port } = probe.address();
await new Promise((resolve) => probe.close(resolve));

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
const baseUrl = `http://127.0.0.1:${port}`;
try {
  let response;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (server.exitCode !== null) throw new Error('Vite preview exited before becoming available');
    try { response = await fetch(baseUrl); if (response.ok) break; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.ok(response?.ok, 'production preview should return HTTP 200');
  const html = await response.text();
  assert.match(html, /DAYFLOW|<div id="root"><\/div>/i, 'production page should contain the app shell');
  const scriptPath = html.match(/<script[^>]+src="([^"]+\.js)"/)?.[1];
  assert.ok(scriptPath, 'production page should load a bundled JavaScript entrypoint');
  const script = await fetch(new URL(scriptPath, baseUrl));
  assert.equal(script.status, 200, 'bundled JavaScript should be served');
  console.log('Smoke check passed: production page and JavaScript bundle return HTTP 200.');
} finally {
  server.kill('SIGTERM');
}
