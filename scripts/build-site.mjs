import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(join(root, path), 'utf8')
const site = join(root, 'dist/website')
// Pages supplies the last complete release. Desktop version checks run in CI
// and Release, so an in-progress desktop change cannot block a site update.
const pending = process.env.PUBLISHED_TAG === 'pending'
const published = pending || !process.env.PUBLISHED_TAG
  ? 'v' + JSON.parse(read('apps/desktop/package.json')).version
  : process.env.PUBLISHED_TAG
assert.match(published, /^v\d+\.\d+\.\d+(?:-[\w.-]+)?$/)
const repository = 'https://github.com/wqlttt/paper-maker'
const release = repository + '/releases/'
const progress = repository + '/actions/workflows/release.yml'
const archive = platform => release + 'download/' + published + '/Paper-Maker-' + published.slice(1) + '-' + platform + '.zip'
const copy = (from, to) => {
  const dest = join(site, to)
  mkdirSync(dirname(dest), {recursive:true})
  copyFileSync(join(root,from),dest)
}
const asset = path => copy('apps/website/'+path,path)
let html = read('apps/website/index.html')
// Keep chapter positions in sync with both recordings across Pages cache updates.
for (const name of ['styles.css', 'site.js', 'assets/tour.mp4', 'assets/tour-mobile.mp4', 'assets/library.webp']) {
  asset(name)
  const revision = createHash('sha256').update(readFileSync(join(site,name))).digest('hex').slice(0,12)
  html = html.replaceAll(name + '"', name + '?v=' + revision + '"')
}
for (const name of ['assets/mark.svg','assets/paper-flight.webp','assets/lucide-LICENSE.txt']) asset(name)
for (const [, id] of html.matchAll(/data-template="([a-z0-9-]+)"/g)) {
  for (const ext of ['pdf','webp']) asset('assets/templates/' + id + '.' + ext)
}
for (const ext of ['ris','bib','json']) {
  const from = 'output/compatibility/Zotero/AI论文.' + ext
  const dest = 'assets/papers/Paper-Maker-AI.' + ext
  copy(from, dest)
  html = html.replaceAll('../../'+from,dest)
}
html = html.replaceAll(/<span class="version">v[\w.-]+<\/span>/g,'<span class="version">'+published+'</span>')
  .replace(/releases\/tag\/v[\w.-]+/g,'releases/tag/'+published)
  .replaceAll(/\.\.\/\.\.\/demo\/Paper-Maker-[\w.-]+-(Windows-x64|macOS-arm64)\.zip/g,
    (_,platform) => archive(platform))
if (pending) {
  html = html.replace(/<div class="platform">[\s\S]*?(?=<button id="watch">)/,
    '<a class="primary" href="#writing">试试自动改号</a>\n          ')
    .replaceAll('桌面预览版<span class="version">','正在构建<span class="version">')
    .replaceAll('下载试用','构建进度')
    .replaceAll('下载 Paper Maker','预览版构建进度')
    .replaceAll(/href="https:\/\/github\.com\/wqlttt\/paper-maker\/releases\/download\/[^"]+" download/g,
      'href="'+progress+'" target="_blank" rel="noopener noreferrer"')
    .replaceAll('#i-ArrowDownToLine','#i-ChevronDown')
    .replaceAll('href="'+release+'tag/'+published+'"','href="'+progress+'"')
    .replace('查看发布说明与 SHA-256 校验值 ↗','在 GitHub 上查看实时构建进度 ↗')
    .replace('<p>macOS 版使用本地签名，','<p>双端预览包正在构建，完成后可在此下载。macOS 版使用本地签名，')
}
assert.doesNotMatch(html, /(?:href|src)="\.\.\//)
writeFileSync(join(site,'index.html'),html)
// Stable README links must not point at a version whose build may still fail.
for (const platform of ['macOS-arm64','Windows-x64']) {
  const dir = join(site,'download',platform)
  mkdirSync(dir,{recursive:true})
  const url = pending ? progress : archive(platform)
  const label = pending ? '查看构建进度' : `下载 Paper Maker ${published} · ${platform}`
  writeFileSync(join(dir,'index.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta http-equiv="refresh" content="0;url=${url}">
<title>${label}</title><a href="${url}">${label}</a></html>\n`)
}
console.log('Built dist/website for ' + published)
