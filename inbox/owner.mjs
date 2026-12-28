// The Cloudflare operator can grant one short-lived owner setup link.
// Only a digest is stored in D1. Never print the link or pass it to the server as a query.
import { createHash, randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const code = randomBytes(32).toString('hex')
const hash = createHash('sha256').update(code).digest('hex')
const sql =
  "DELETE FROM setup; INSERT INTO setup(token,expires) VALUES ('" +
  hash +
  "'," +
  (Date.now() + 600000) +
  ')'
const output = JSON.parse(
  execFileSync(
    'cf',
    ['d1', 'query', 'ce06df32-c11a-434a-bb38-cec64bb9fb93', '--sql', sql],
    { encoding: 'utf8' },
  ),
)
if (!output.every((row) => row.success)) throw Error('Owner setup failed')
execFileSync('open', ['https://www.repath.life/inbox#owner=' + code])
console.log(
  'Choose a password in the browser within ten minutes. Your old sessions will be revoked once you submit.',
)
