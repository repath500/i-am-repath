import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import worker from './worker.mjs'

test('private visitor threads and one-time owner activation', async () => {
  crypto.subtle.timingSafeEqual ??= timingSafeEqual
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  const DB = {
    prepare(sql) {
      const statement = db.prepare(sql)
      return {
        bind: (...params) => ({
          first: () => statement.get(...params),
          all: () => ({ results: statement.all(...params) }),
          run: () => ({ meta: statement.run(...params) }),
        }),
      }
    },
    batch: (statements) => statements.map((s) => s.run()),
  }
  function browser() {
    let cookie = ''
    return async (action, data = {}, expected = 200) => {
      const response = await worker.fetch(
        new Request('https://www.repath.life/api/inbox', {
          method: 'POST',
          headers: {
            cookie,
            origin: 'https://www.repath.life',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ action, ...data }),
        }),
        { DB },
      )
      const result = await response.json()
      assert.equal(
        response.status,
        expected,
        action + ' ' + (result.error || ''),
      )
      if (response.headers.has('set-cookie'))
        cookie = response.headers.get('set-cookie').split(';')[0]
      return result
    }
  }
  const ray = browser(),
    visitor = browser(),
    stranger = browser()
  const code = randomUUID(),
    password = ' ' + randomUUID() + ' '
  const owner = { email: 'ray@critique.sh', password, code }
  db.prepare('INSERT INTO setup VALUES (?,?)').run(
    createHash('sha256').update(code).digest('hex'),
    Date.now() + 60000,
  )
  await stranger('register', { ...owner, name: 'Fake' }, 409)
  await ray('owner', owner)
  await stranger('owner', owner, 403)
  await visitor('register', {
    name: 'Investor',
    email: 'a@example.invalid',
    password,
  })
  await stranger('register', {
    name: 'Other',
    email: 'b@example.invalid',
    password,
  })
  const { topic } = await visitor('create', {
    kind: 'Investment',
    subject: 'Intro',
    body: 'Hello',
  })
  assert.equal((await stranger('list')).topics.length, 0)
  for (const action of ['read', 'send', 'status'])
    await stranger(action, { topic, body: 'Fake' }, 404)
  assert.equal((await ray('list')).topics[0].unread, 1)
  assert.equal((await ray('read', { topic })).messages[0].body, 'Hello')
  assert.equal((await ray('list')).topics[0].unread, 0)
  await ray('send', { topic, body: 'Hi there' })
  assert.equal((await visitor('list')).topics[0].unread, 1)
  const reply = (await visitor('read', { topic })).messages[1]
  assert.equal(reply.body, 'Hi there')
  assert.equal(reply.owner, 1)
  await visitor('delete', { password })
  assert.equal((await ray('list')).topics.length, 0)
  assert.equal(db.prepare('SELECT count(*) n FROM message').get().n, 0)
  db.close()
})
