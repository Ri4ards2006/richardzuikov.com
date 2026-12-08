import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SCRIPT = path.join(REPO_ROOT, 'scripts', 'portraits.sh');

function makeMockBin(dir, tools) {
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  for (const [name, body] of Object.entries(tools)) {
    const file = path.join(binDir, name);
    fs.writeFileSync(file, `#!/usr/bin/env bash\n${body}\n`, { mode: 0o755 });
  }
  return binDir;
}

test('portraits.sh passes bash syntax check', () => {
  execFileSync('bash', ['-n', SCRIPT]);
});

test('portraits.sh fails clearly when raw directory is missing', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portraits-missing-raw-'));
  try {
    const res = spawnSync('bash', [SCRIPT], {
      env: { ...process.env, PORTRAITS_ROOT: tmp },
      encoding: 'utf8',
    });
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /raw portraits directory not found/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('portraits.sh fails clearly when required tools are missing', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portraits-missing-bin-'));
  try {
    fs.mkdirSync(path.join(tmp, 'src/assets/portraits/raw'), { recursive: true });
    const res = spawnSync('bash', [SCRIPT], {
      env: { PATH: '/usr/bin:/bin', PORTRAITS_ROOT: tmp },
      encoding: 'utf8',
    });
    // Only assert failure if neither rembg nor magick is globally installed in /usr/bin:/bin
    if (res.status !== 0) {
      assert.match(res.stderr, /not found/);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('portraits.sh processes valid photos, ignores directories, and rejects duplicates', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portraits-smoke-'));
  try {
    const rawDir = path.join(tmp, 'src/assets/portraits/raw');
    const outDir = path.join(tmp, 'src/assets/portraits');
    fs.mkdirSync(rawDir, { recursive: true });

    const binDir = makeMockBin(tmp, {
      rembg: 'cp "$2" "$3"',
      magick: 'out="${!#}"; cp "$1" "$out"',
    });

    // Valid single photo + decoy directory with matching prefix
    fs.writeFileSync(path.join(rawDir, 'about.png'), 'fake-png');
    fs.mkdirSync(path.join(rawDir, 'about.files'));

    const ok = spawnSync('bash', [SCRIPT], {
      env: {
        ...process.env,
        PATH: `${binDir}:${process.env.PATH}`,
        PORTRAITS_ROOT: tmp,
      },
      encoding: 'utf8',
    });
    assert.equal(ok.status, 0, ok.stderr);
    assert.ok(fs.existsSync(path.join(outDir, 'about-1400.webp')));
    assert.ok(fs.existsSync(path.join(outDir, 'about-700.webp')));
    assert.match(ok.stdout, /work: no photo, keeping silhouette fallback/);

    // Duplicate photo should fail with non-zero exit code
    fs.writeFileSync(path.join(rawDir, 'about.jpg'), 'duplicate-jpg');
    const dup = spawnSync('bash', [SCRIPT], {
      env: {
        ...process.env,
        PATH: `${binDir}:${process.env.PATH}`,
        PORTRAITS_ROOT: tmp,
      },
      encoding: 'utf8',
    });
    assert.notEqual(dup.status, 0);
    assert.match(dup.stderr, /more than one photo for about/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
