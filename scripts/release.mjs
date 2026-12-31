import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const usage = 'pnpm release patch|minor|major [--dry-run]  或  pnpm release --check'
const read = file => readFileSync(file, 'utf8')
const git = (...args) => execFileSync('git', args, {
  encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit']
}).trim()

// Match only our package. Dependencies in Cargo.lock can share its version.
const jsonVersion = /^[ \t]+"version":\s*"([^"]+)"/m
const manifests = [
  ['apps/desktop/package.json', jsonVersion],
  ['apps/desktop/src-tauri/tauri.conf.json', jsonVersion],
  ['apps/desktop/src-tauri/Cargo.toml', /^\[package\]\r?\nname = "paper-maker"\r?\nversion = "([^"]+)"/m],
  ['apps/desktop/src-tauri/Cargo.lock', /^\[\[package\]\]\r?\nname = "paper-maker"\r?\nversion = "([^"]+)"/m]
]

function versions() {
  const current = JSON.parse(read(manifests[0][0])).version
  if (typeof current !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(current)) {
    throw Error('桌面端版本号应使用 X.Y.Z 格式')
  }
  const files = manifests.map(([path, pattern]) => {
    const before = read(path)
    if (pattern.exec(before)?.[1] !== current ||
        (path.endsWith('.json') && JSON.parse(before).version !== current)) {
      throw Error(`${path} 的应用版本应为 ${current}，请先核对`)
    }
    return { path, before, pattern }
  })
  return { current, files }
}

function bump(current, action) {
  const index = ['major', 'minor', 'patch'].indexOf(action)
  if (index < 0) throw Error(usage)
  const parts = current.split('.').map(Number)
  parts[index]++
  return parts.fill(0, index + 1).join('.')
}

function plan(files, current, next) {
  const changes = files.map(({ path, before, pattern }) => ({
    path, before, after: before.replace(pattern, match => match.replace(current, next))
  }))
  // Directly opening the source page should still find local demo archives.
  const path = 'apps/website/index.html'
  const before = read(path)
  const after = before.replace(/(<span class="version">v|releases\/tag\/v|\.\.\/\.\.\/demo\/Paper-Maker-)\d+\.\d+\.\d+/g,
    (_, prefix) => prefix + next)
  if (after === before) throw Error('请检查官网本地预览版链接')
  return [...changes, { path, before, after }]
}

function publish(changes, tag) {
  if (git('branch', '--show-current') !== 'main') throw Error('请在 main 分支发版')
  if (git('status', '--porcelain')) throw Error('工作区有未提交的改动，请先处理')
  const head = git('rev-parse', 'HEAD')
  const remote = git('ls-remote', '--refs', 'origin', 'refs/heads/main', 'refs/tags/' + tag)
  if (git('tag', '--list', tag) || remote.includes('refs/tags/' + tag)) {
    throw Error(`标签 ${tag} 已存在`)
  }
  if (!remote.split('\n').includes(head + '\trefs/heads/main')) {
    throw Error('本地 main 与远端不同步，请先核对提交并同步 origin/main')
  }
  // Authentication may have taken a while. Do not overwrite edits made meanwhile.
  if (git('branch', '--show-current') !== 'main' || git('rev-parse', 'HEAD') !== head || git('status', '--porcelain')) {
    throw Error('核对远端期间本地状态有变，请检查后重试')
  }
  try {
    for (const { path, after } of changes) writeFileSync(path, after)
    console.log(git('commit', '--only', '-m', 'chore(release): ' + tag, '--', ...changes.map(c => c.path)))
  } catch (error) {
    // Never reset the index or discard a concurrent edit or a hook's changes.
    if (git('rev-parse', 'HEAD') === head) {
      for (const { path, before, after } of changes) {
        if (read(path) === after) writeFileSync(path, before)
      }
    }
    throw error
  }

  const push = ['push', '--atomic', '--no-follow-tags', 'origin', 'HEAD:refs/heads/main', 'refs/tags/' + tag]
  try {
    git('tag', '-a', tag, '-m', 'Paper Maker ' + tag)
  } catch (error) {
    console.error(`已保留本地版本提交。核对后运行 git tag -a ${tag} -m "Paper Maker ${tag}"，再运行 git ${push.join(' ')}`)
    throw error
  }
  try {
    git(...push)
  } catch (error) {
    console.error(`已保留本地版本提交和标签。请核对远端后重试 git ${push.join(' ')}`)
    throw error
  }
  console.log(`已推送 main 和 ${tag}，请在 GitHub Actions → Release 查看双端构建进度。`)
}

function main(args) {
  if (!args.length || args[0] === '--help') return console.log(usage)
  const { current, files } = versions()
  if (args.length === 1 && args[0] === '--check') {
    if (process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME !== 'v' + current) {
      throw Error(`标签 ${process.env.GITHUB_REF_NAME} 与桌面端版本 v${current} 不符`)
    }
    return console.log('版本一致 v' + current)
  }
  if (args.length > 2 || (args.length === 2 && args[1] !== '--dry-run')) throw Error(usage)
  const next = bump(current, args[0])
  const changes = plan(files, current, next)
  console.log(`v${current} → v${next}\n` + changes.map(c => '  ' + c.path).join('\n'))
  if (args[1] === '--dry-run') return console.log('仅预览，未写入、提交或推送。')
  publish(changes, 'v' + next)
}

try {
  main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
