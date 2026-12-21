import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { DatabaseSync } from 'node:sqlite'
import { execFileSync } from 'node:child_process'

const read = path => readFileSync(new URL('../apps/'+path, import.meta.url),'utf8')

// A stale service worker version can cause a reload in the middle of composing a post.
function checkRelease(client, worker, page) {
  const version = client.match(/const APP_VERSION\s*=\s*['"]([^'"]+)/)?.[1]
  assert.ok(version, 'missing APP_VERSION')
  assert.equal(worker.match(/const SW_VERSION\s*=\s*['"]([^'"]+)/)?.[1], version, 'service worker mismatch')
  const assets = [...page.matchAll(/(?:src|href)="\/?([^"]+\?v=[\w.]+)"/g)].map(m=>m[1])
  assert.ok(assets.some(asset=>asset.startsWith('app.min.js?')))
  for(const asset of assets) assert.ok(worker.includes('/'+asset+"'"),'cache entry missing for '+asset)
}
const app=read('priv-spaca/app.js'), sw=read('priv-spaca/sw.js'), html=read('priv-spaca/index.html')
checkRelease(app,sw,html)
assert.throws(()=>checkRelease(app,sw.replace('SW_VERSION','OLD_VERSION'),html),/mismatch/)
assert.throws(()=>checkRelease(app,sw,html.replace('studio55.js?v=','studio55.js?v=stale')),/cache entry/)
console.log('PASS  client, worker and offline assets')

// Run the actual date helpers, including the month-end rollover case.
const source=read('emi-flow/index.html')
const helpers=['pad','ymd','parseYmd','addMonths'].map(name=>{
  const line=source.split('\n').find(l=>l.startsWith('const '+name+' ='))
  assert.ok(line,name)
  return line
}).join('\n')
const next=runInNewContext(helpers+'\n(date, n) => ymd(addMonths(parseYmd(date),n))')
assert.equal(next('2024-01-31',1),'2024-02-29')
assert.equal(next('2025-01-31',1),'2025-02-28')
assert.equal(next('2025-01-31',2),'2025-03-31')
assert.equal(next('2025-12-31',1),'2026-01-31')
console.log('PASS  EMI calendar')

const db = new DatabaseSync(':memory:')
const schema=read('studio/schema.sql')
db.exec(schema)
db.exec(schema)
db.exec("INSERT INTO accounts (id,handle,display,salt,verifier,rescue,created) VALUES ('a','demo','Test','','','',1)")
db.exec("INSERT INTO projects (id,owner,brief,created,updated) VALUES ('p','a','{}',1,1)")
assert.equal(db.prepare('SELECT state FROM projects').get().state,'Draft')
assert.equal(db.prepare('SELECT staff FROM accounts').get().staff,0)
db.close()
console.log('PASS  empty portal schema and account defaults')

for (const path of ['studio/_worker.js','emi-flow/_worker.js','telly-x/deploy/_worker.js']) {
  execFileSync(process.execPath,['--input-type=module','--check'],{input:read(path)})
}
console.log('PASS  worker syntax')
