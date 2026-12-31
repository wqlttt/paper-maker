import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { devNull, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const pkg = 'apps/desktop/package.json'
const tauri = 'apps/desktop/src-tauri/tauri.conf.json'
const cargo = 'apps/desktop/src-tauri/Cargo.toml'
const lock = 'apps/desktop/src-tauri/Cargo.lock'
const site = 'apps/website/index.html'
const script = 'scripts/release.mjs'

// Use the real manifests with an isolated local-only origin and no user Git hooks.
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'paper-maker-release-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const cwd = join(root, 'work')
  const remote = join(root, 'origin.git')
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT'))),
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: devNull, GIT_ALLOW_PROTOCOL: 'file',
    GIT_AUTHOR_NAME: 'Test', GIT_COMMITTER_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_EMAIL: 'test@example.invalid'
  }
  for (const file of [pkg, tauri, cargo, lock, site, script]) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true })
    copyFileSync(new URL('../' + file, import.meta.url), join(cwd, file))
  }
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
  const origin = (...args) => git('--git-dir', remote, ...args)
  const read = file => readFileSync(join(cwd, file), 'utf8')
  const write = (file, data) => writeFileSync(join(cwd, file), data)
  const current = JSON.parse(read(pkg)).version
  const [major, minor, patch] = current.split('.').map(Number)
  const next = `${major}.${minor}.${patch + 1}`
  const run = (args, success = true, extra = {}) => {
    const result = spawnSync(process.execPath, [script, ...args], { cwd, env: { ...env, ...extra }, encoding: 'utf8' })
    assert.equal(result.status, success ? 0 : 1, result.stdout + result.stderr)
    return result.stdout + result.stderr
  }
  git('init', '-q', '-b', 'main')
  git('init', '-q', '--bare', '-b', 'main', remote)
  git('remote', 'add', 'origin', remote)
  git('add', '.')
  git('commit', '-qm', 'initial')
  git('push', '-q', 'origin', 'main')
  const initial = git('rev-parse', 'HEAD')
  return { git, origin, read, write, current, next, major, minor, run, initial }
}

test('preview all three increments offline without touching files, commits or tags', t => {
  const { git, next, major, minor, run, initial } = fixture(t)
  git('remote', 'remove', 'origin')
  for (const [action, expected] of [['patch', next], ['minor', `${major}.${minor + 1}.0`], ['major', `${major + 1}.0.0`]]) {
    assert.ok(run([action, '--dry-run']).includes('→ v' + expected))
  }
  run(['patch', '--dryrun'], false)
  run(['test'], false)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(git('rev-parse', 'HEAD'), initial)
  assert.equal(git('tag'), '')
})

test('an atomic publish updates only app versions and matching website links', t => {
  const { git, origin, read, run, current, next, initial } = fixture(t)
  const before = read(lock)
  git('tag', '-a', 'unrelated', '-m', 'not for release')
  git('config', 'push.followTags', 'true')
  run(['patch'])
  const tag = 'v' + next
  const head = git('rev-parse', 'HEAD')
  assert.equal(git('rev-parse', 'HEAD^'), initial)
  assert.equal(git('log', '-1', '--format=%s'), 'chore(release): ' + tag)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(origin('rev-parse', 'main'), head)
  assert.equal(origin('rev-parse', tag + '^{}'), head)
  assert.equal(origin('tag'), tag)
  assert.equal(JSON.parse(read(pkg)).version, next)
  assert.equal(JSON.parse(read(tauri)).version, next)
  assert.ok(read(cargo).includes(`name = "paper-maker"\nversion = "${next}"`))
  const entry = version => `name = "paper-maker"\nversion = "${version}"`
  assert.equal(read(lock), before.replace(entry(current), entry(next)))
  for (const platform of ['macOS-arm64', 'Windows-x64']) {
    assert.ok(read(site).includes(`Paper-Maker-${next}-${platform}.zip`))
  }
  assert.ok(read(site).includes('releases/tag/' + tag))
  assert.equal(read(site).split('class="version">' + tag + '<').length, 3)
  run(['--check'], true, { GITHUB_REF_TYPE: 'tag', GITHUB_REF_NAME: tag })
  run(['--check'], false, { GITHUB_REF_TYPE: 'tag', GITHUB_REF_NAME: 'v' + current })
})

test('mismatched versions, dirty trees and branches other than main cannot publish', t => {
  const { git, origin, read, write, run, current, next, initial } = fixture(t)
  const before = read(lock)
  write(lock, before.replace(`name = "paper-maker"\nversion = "${current}"`, `name = "paper-maker"\nversion = "${next}"`))
  assert.match(run(['--check'], false), /Cargo\.lock/)
  assert.match(run(['patch'], false), /Cargo\.lock/)
  write(lock, before)
  write('notes.txt', 'my notes')
  git('add', 'notes.txt')
  assert.match(run(['minor'], false), /未提交/)
  assert.equal(git('show', ':notes.txt'), 'my notes')
  git('commit', '-qm', 'notes')
  assert.match(run(['patch'], false), /不同步/)
  git('switch', '-q', '-c', 'topic')
  assert.match(run(['major'], false), /main/)
  assert.equal(origin('rev-parse', 'main'), initial)
  assert.equal(origin('tag'), '')
})

test('an existing remote tag blocks all writes even if it is missing locally', t => {
  const { git, origin, run, next, initial } = fixture(t)
  origin('tag', 'v' + next, 'main')
  assert.match(run(['patch'], false), /已存在/)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(git('rev-parse', 'HEAD'), initial)
  assert.equal(git('tag'), '')
})

test('a rejected commit restores the original files without tagging or pushing', t => {
  const { git, origin, run, initial } = fixture(t)
  git('config', 'user.useConfigOnly', 'true')
  run(['minor'], false, { GIT_COMMITTER_EMAIL: '', GIT_COMMITTER_NAME: '' })
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(git('rev-parse', 'HEAD'), initial)
  assert.equal(git('tag'), '')
  assert.equal(origin('rev-parse', 'main'), initial)
  assert.equal(origin('tag'), '')
})

test('a rejected atomic push leaves both remote refs intact and the local release retryable', t => {
  const { git, origin, run, next, initial } = fixture(t)
  origin('config', 'receive.advertiseAtomic', 'false')
  assert.match(run(['patch'], false), /git push --atomic/)
  assert.equal(origin('rev-parse', 'main'), initial)
  assert.equal(origin('tag'), '')
  const tag = 'v' + next
  assert.equal(git('rev-parse', tag + '^{}'), git('rev-parse', 'HEAD'))
  origin('config', 'receive.advertiseAtomic', 'true')
  git('push', '-q', '--atomic', 'origin', 'HEAD:refs/heads/main', 'refs/tags/' + tag)
  assert.equal(origin('rev-parse', tag + '^{}'), origin('rev-parse', 'main'))
})
