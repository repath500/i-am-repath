const ownerEmail = 'ray@critique.sh'
const cookie = '__Host-repath'
const lifetime = 14 * 86400
const text = new TextEncoder()
const hex = (b) =>
  Array.from(new Uint8Array(b), (n) => n.toString(16).padStart(2, '0')).join('')
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)))
const digest = async (s) =>
  hex(await crypto.subtle.digest('SHA-256', text.encode(s)))
const equal = (a, b) =>
  a.length === b.length &&
  crypto.subtle.timingSafeEqual(text.encode(a), text.encode(b))
async function verifier(password, salt) {
  const key = await crypto.subtle.importKey(
    'raw',
    text.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: text.encode(salt),
        iterations: 100000,
        hash: 'SHA-256',
      },
      key,
      256,
    ),
  )
}
function reply(data, status = 200, session) {
  const headers = {
    'cache-control': 'private, no-store',
    'X-Robots-Tag': 'noindex',
    'X-Content-Type-Options': 'nosniff',
  }
  if (session !== undefined)
    headers['Set-Cookie'] =
      cookie +
      '=' +
      session +
      '; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=' +
      (session ? lifetime : 0)
  return Response.json(data, { headers, status })
}
function guard(ok, error = 'Check your details.', code = 400) {
  if (!ok) throw reply({ error }, code)
}
function field(s, n) {
  guard(typeof s === 'string' && s.trim() && s.length <= n)
  return s.trim()
}
async function handle(request, db) {
  guard(
    request.method === 'POST' &&
      request.headers.get('content-type')?.split(';')[0] === 'application/json',
    'Use a JSON POST.',
    405,
  )
  guard(
    ['https://www.repath.life', 'https://repath.life'].includes(
      request.headers.get('origin'),
    ),
    'Invalid origin.',
    403,
  )
  guard(Number(request.headers.get('content-length')) <= 24000)
  const raw = await request.text()
  guard(raw.length <= 16000)
  const data = JSON.parse(raw)
  guard(data && typeof data.action === 'string')
  const { action } = data,
    now = Date.now()
  const sql = (q, ...args) => db.prepare(q).bind(...args)
  const first = (q, ...args) => sql(q, ...args).first()
  const rows = async (q, ...args) => (await sql(q, ...args).all()).results
  async function limit(key, count, seconds) {
    const window = seconds * 1000
    const k = await digest(key + ':' + Math.floor(now / window))
    const usage = await first(
      'INSERT INTO limits VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n',
      k,
      now + window,
    )
    guard(usage.n <= count, 'Too many attempts. Please try again later.', 429)
  }
  const sid = await digest(
    request.headers
      .get('cookie')
      ?.match(/(?:^|; *)__Host-repath=([a-f0-9]{64})(?:;|$)/)?.[1] || '',
  )
  if (action === 'logout') {
    await sql('DELETE FROM session WHERE token=?', sid).run()
    return reply({}, 200, '')
  }
  if (['register', 'login', 'recover', 'owner'].includes(action)) {
    const email = field(data.email, 254).toLowerCase()
    guard(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
      'Use a valid email address.',
    )
    const password = data.password
    guard(
      typeof password === 'string' &&
        password.length >= 12 &&
        password.length <= 160,
      'Use 12 to 160 characters for your password.',
    )
    await limit('address:' + email, 12, 900)
    await limit('client:' + request.headers.get('cf-connecting-ip'), 60, 600)
    const person = await first('SELECT * FROM person WHERE email=?', email)
    const admin = action === 'owner'
    let recovery,
      uid = person?.id
    if (action === 'login') {
      const hash = await verifier(password, person?.salt || token())
      guard(
        person && equal(person.verifier, hash),
        'Email or password incorrect.',
        401,
      )
    } else {
      if (admin) {
        guard(email === ownerEmail)
        const setup = await first(
          'DELETE FROM setup WHERE token=? AND expires>? RETURNING token',
          await digest(field(data.code, 100)),
          now,
        )
        guard(setup, 'Owner setup has expired.', 403)
      } else if (action === 'recover') {
        const hash = await digest(field(data.code, 100))
        guard(
          person && !person.owner && equal(person.recovery, hash),
          'Invalid recovery details.',
          403,
        )
      } else
        guard(
          !person && email !== ownerEmail,
          'Account unavailable. Sign in or recover your account.',
          409,
        )
      const salt = token(),
        hash = await verifier(password, salt)
      recovery = token()
      const secret = await digest(recovery)
      if (person) {
        guard(!!person.owner === admin)
        const result = await first(
          'UPDATE person SET verifier=?,salt=?,recovery=? WHERE id=? AND recovery=? RETURNING id',
          hash,
          salt,
          secret,
          uid,
          person.recovery,
        )
        guard(result, 'Please try again.', 409)
        await sql('DELETE FROM session WHERE uid=?', uid).run()
      } else {
        uid = crypto.randomUUID()
        const name = admin ? 'Ray' : field(data.name, 60)
        const result = await first(
          'INSERT OR IGNORE INTO person VALUES (?,?,?,?,?,?,?,?) RETURNING id',
          uid,
          email,
          name,
          salt,
          hash,
          secret,
          admin ? 1 : 0,
          now,
        )
        guard(result, 'Account unavailable.', 409)
      }
    }
    const session = token()
    await db.batch([
      sql('DELETE FROM limits WHERE expires<?', now),
      sql('DELETE FROM setup WHERE expires<?', now),
      sql('DELETE FROM session WHERE expires<? OR token=?', now, sid),
      sql(
        'INSERT INTO session VALUES(?,?,?)',
        await digest(session),
        uid,
        now + lifetime * 1000,
      ),
    ])
    return reply({ recovery: admin ? undefined : recovery }, 200, session)
  }
  const user = await first(
    'SELECT p.id,p.email,p.name,p.owner FROM session s JOIN person p ON s.uid=p.id WHERE s.token=? AND s.expires>?',
    sid,
    now,
  )
  guard(user, 'Sign in to continue.', 401)
  const { id, owner } = user
  if (action === 'delete') {
    guard(!owner, 'Owner accounts cannot be deleted here.', 403)
    const row = await first('SELECT salt,verifier FROM person WHERE id=?', id)
    await limit('delete:' + id, 6, 900)
    guard(typeof data.password === 'string' && data.password.length <= 160)
    guard(
      equal(row.verifier, await verifier(data.password, row.salt)),
      'Incorrect password.',
      403,
    )
    await sql('DELETE FROM person WHERE id=?', id).run()
    return reply({}, 200, '')
  }
  if (action === 'save') {
    await limit('save:' + id, 100, 60)
    const film = field(data.film, 160)
    guard(/^[\w.-]+$/.test(film))
    if (data.saved === true)
      await sql('INSERT OR IGNORE INTO saved VALUES (?,?)', id, film).run()
    else await sql('DELETE FROM saved WHERE uid=? AND film=?', id, film).run()
  }
  if (action === 'list' || action === 'save') {
    const topics = await rows(
      `SELECT t.id,t.kind,t.subject,t.closed,t.updated,p.name,p.email,
    EXISTS(SELECT 1 FROM message m WHERE m.topic=t.id AND m.id>CASE WHEN ?=1 THEN t.ray_read ELSE t.visitor_read END AND m.sender!=?) unread
    FROM topic t JOIN person p ON t.uid=p.id WHERE (?=1 OR t.uid=?) ORDER BY t.updated DESC`,
      owner,
      id,
      owner,
      id,
    )
    const saved = (await rows('SELECT film FROM saved WHERE uid=?', id)).map(
      (r) => r.film,
    )
    return reply({ user, topics, saved })
  }
  if (action === 'create') {
    guard(!owner, 'Choose a conversation to reply to.')
    await limit('topic:' + id, 10, 3600)
    const subject = field(data.subject, 100),
      kind = field(data.kind, 32),
      body = field(data.body, 3000)
    guard(
      ['Hiring', 'Investment', 'Project', 'Feedback', 'General'].includes(kind),
    )
    const topic = crypto.randomUUID()
    await db.batch([
      sql(
        'INSERT INTO topic(id,uid,kind,subject,updated) VALUES (?,?,?,?,?)',
        topic,
        id,
        kind,
        subject,
        now,
      ),
      sql(
        'INSERT INTO message(topic,sender,body,sent) VALUES (?,?,?,?)',
        topic,
        id,
        body,
        now,
      ),
    ])
    return reply({ topic })
  }
  const topic = field(data.topic, 50)
  const room = await first(
    'SELECT * FROM topic WHERE id=? AND (uid=? OR ?=1)',
    topic,
    id,
    owner,
  )
  guard(room, 'Conversation not found.', 404)
  if (action === 'status') {
    await limit('status:' + id, 30, 60)
    await sql(
      'UPDATE topic SET closed=? WHERE id=?',
      data.closed ? 1 : 0,
      topic,
    ).run()
    return reply({})
  }
  if (action === 'send') {
    await limit('send:' + id, 35, 60)
    const body = field(data.body, 3000)
    const [result] = await db.batch([
      sql(
        'INSERT INTO message(topic,sender,body,sent) SELECT id,?,?,? FROM topic WHERE id=? AND closed=0',
        id,
        body,
        now,
        topic,
      ),
      sql('UPDATE topic SET updated=? WHERE id=? AND closed=0', now, topic),
    ])
    guard(result.meta.changes, 'Reopen this conversation to reply.', 409)
    return reply({})
  }
  guard(action === 'read')
  const messages = await rows(
    'SELECT m.id,m.body,m.sent,p.owner FROM message m JOIN person p ON p.id=m.sender WHERE m.topic=? ORDER BY m.id',
    topic,
  )
  const col = owner ? 'ray_read' : 'visitor_read'
  const last = messages.at(-1)?.id || 0
  if (room[col] < last)
    await sql(
      'UPDATE topic SET ' + col + '=max(' + col + ',?) WHERE id=?',
      last,
      topic,
    ).run()
  return reply({ messages })
}
export default {
  async fetch(request, env) {
    try {
      return await handle(request, env.DB)
    } catch (error) {
      if (error instanceof Response) return error
      if (error instanceof SyntaxError)
        return reply({ error: 'Invalid request.' }, 400)
      return reply({ error: 'Inbox unavailable. Try again shortly.' }, 503)
    }
  },
}
