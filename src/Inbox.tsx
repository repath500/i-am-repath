import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Send, Plus, ArrowUpRight, Download } from 'lucide-react'
import { api, SignedOut, type Account, type Message } from './client'
const kinds = ['General', 'Hiring', 'Investment', 'Project', 'Feedback']
const date = (v: number) =>
  new Date(v).toLocaleString('en-IE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
const values = (e: FormEvent<HTMLFormElement>) =>
  Object.fromEntries(new FormData(e.currentTarget))
const query = (key: string) =>
  new URLSearchParams(location.search).get(key) || ''
type Mode = 'register' | 'login' | 'recover' | 'owner'
const titles = {
  register: 'Create account',
  login: 'Sign in',
  recover: 'Reset password',
  owner: 'Set owner password',
}
export default function Inbox() {
  const [account, set] = useState<Account | null>()
  const [mode, change] = useState<Mode>('register')
  const [error, warn] = useState('')
  const [busy, wait] = useState(false)
  const [code, recovery] = useState('')
  const [active, select] = useState('')
  const [posts, show] = useState<Message[]>([])
  const [text, write] = useState('')
  const [filter, search] = useState('')
  const [savedFilm, markSaved] = useState(false)
  const [settings, manage] = useState(false)
  const [ready, loaded] = useState(false)
  const setup = useRef('')
  const stamp = useRef(0)
  const end = useRef<HTMLDivElement>(null)
  const current = account?.topics.find((t) => t.id === active)
  const owner = !!account?.user.owner
  const signed = !!account
  const fresh = active === 'new'
  function switchTo(id: string) {
    stamp.current++
    select(id)
    show([])
    write('')
    warn('')
    loaded(false)
    manage(false)
  }
  async function refresh(room: string) {
    const n = ++stamp.current
    const data = await api<Account>('list')
    if (n !== stamp.current) return
    const topic = data.topics.find((t) => t.id === room)
    if (topic) {
      const { messages } = await api<{ messages: Message[] }>('read', {
        topic: room,
      })
      if (n !== stamp.current) return
      topic.unread = 0
      show(messages)
      loaded(true)
    }
    set(data)
  }
  useEffect(() => {
    const secret = new URLSearchParams(location.hash.slice(1)).get('owner')
    if (secret || setup.current) {
      setup.current = secret || setup.current
      history.replaceState(null, '', '/inbox')
      const frame = requestAnimationFrame(() => {
        change('owner')
        set(null)
      })
      return () => cancelAnimationFrame(frame)
    }
    const picked = query('kind')
    api<Account>('list')
      .then((data) => {
        if (!data.user.owner && kinds.includes(picked)) select('new')
        if (query('save')) {
          void savePending().catch((e) => warn(e.message))
        }
        set(data)
      })
      .catch((e) => {
        if (kinds.includes(picked)) select('new')
        set(null)
        if (!(e instanceof SignedOut)) warn(e.message)
      })
  }, [])
  useEffect(() => {
    if (!signed) return
    let alive = true
    async function poll() {
      if (document.hidden) return
      try {
        await refresh(active)
      } catch (e) {
        if (!alive) return
        if (e instanceof SignedOut) {
          set(null)
          switchTo('')
          change('login')
          recovery('')
        }
        warn((e as Error).message)
      }
    }
    void poll()
    const timer = setInterval(poll, 12000)
    document.addEventListener('visibilitychange', poll)
    return () => {
      alive = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [active, signed])
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight
  }, [posts.length])
  async function run(task: () => Promise<void>) {
    if (busy) return
    wait(true)
    warn('')
    try {
      await task()
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait(false)
    }
  }
  async function savePending() {
    const film = query('save')
    if (film) {
      await api('save', { film, saved: true })
      markSaved(true)
      history.replaceState(null, '', '/inbox')
    }
  }
  function auth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = values(e)
    void run(async () => {
      const result = await api<{ recovery?: string }>(
        mode,
        mode === 'owner'
          ? { ...data, email: 'ray@critique.sh', code: setup.current }
          : data,
      )
      setup.current = ''
      recovery(result.recovery || '')
      const data2 = await api<Account>('list')
      set(data2)
      if (data2.user.owner) switchTo('')
      await savePending()
    })
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = values(e)
    void run(async () => {
      if (fresh) {
        const { topic } = await api<{ topic: string }>('create', data)
        history.replaceState(null, '', '/inbox')
        switchTo(topic)
      } else {
        await api('send', { topic: active, body: text })
        write('')
        await refresh(active)
      }
    })
  }
  function signOut(action: string, password?: string) {
    void run(async () => {
      await api(action, { password })
      location.replace('/inbox')
    })
  }
  function download() {
    const blob = new Blob(
      [
        posts
          .map(
            (m) =>
              date(m.sent) +
              ' · ' +
              (m.owner ? 'Ray' : current?.name) +
              '\n' +
              m.body,
          )
          .join('\n\n'),
      ],
      { type: 'text/plain' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'repath-conversation.txt'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const warning = error && (
    <p role="alert" className="warning">
      {error}
    </p>
  )
  return (
    <article className="portal inbox" id="home">
      {account === undefined ? (
        <>
          <h1>
            Inbox<span>.</span>
          </h1>
          <p>Opening your inbox…</p>
        </>
      ) : !account ? (
        <div className="welcome">
          <div>
            <img src="/quay/envelope.png" width="72" alt="" />
            <h1>
              Message Ray<span>.</span>
            </h1>
            <p>
              Talk to me directly about a job, an investment or something you’re
              building. I reply here myself.
            </p>
            <p className="minor">
              Keep separate conversations, save videos to watch later and
              download your messages. Check back here for replies.
            </p>
            <a href="mailto:ray@critique.sh">
              Prefer email? ray@critique.sh <ArrowUpRight size={17} />
            </a>
          </div>
          <form onSubmit={auth} className="panel" key={mode}>
            <h2>{titles[mode]}</h2>
            {mode === 'register' && (
              <label>
                Your name
                <input
                  name="name"
                  autoComplete="name"
                  maxLength={60}
                  required
                />
              </label>
            )}
            {mode !== 'owner' && (
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </label>
            )}
            {mode === 'recover' && (
              <label>
                Recovery code
                <input name="code" required />
              </label>
            )}
            <label>
              {mode === 'login' ? 'Password' : 'Choose a password'}
              <input
                type="password"
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                name="password"
                minLength={12}
                maxLength={160}
                placeholder="At least 12 characters"
                required
              />
            </label>
            {warning}
            <button className="primary" disabled={busy}>
              {busy ? 'Please wait…' : titles[mode]}
            </button>
            {mode !== 'owner' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    warn('')
                    change(mode === 'login' ? 'register' : 'login')
                  }}
                >
                  {mode === 'login'
                    ? 'New here? Create an account'
                    : 'Already registered? Sign in'}
                </button>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      warn('')
                      change('recover')
                    }}
                  >
                    Use a recovery code
                  </button>
                )}
                <small>
                  Only you and Ray can access your conversations in this app.
                  Your email identifies your account and is visible to Ray. We
                  don’t verify email ownership. Use your recovery code if you
                  forget your password. You can delete your account and messages
                  in Settings.
                </small>
              </>
            )}
          </form>
        </div>
      ) : (
        <>
          <div className="inboxTop">
            <h1>
              Inbox<span>.</span>
            </h1>
            <a href="/media?saved=1">Saved videos</a>
            <button onClick={() => manage(!settings)}>
              {settings ? 'Back' : 'Settings'}
            </button>
            <button disabled={busy} onClick={() => signOut('logout')}>
              Sign out
            </button>
          </div>
          {warning}
          {savedFilm && (
            <p role="status">
              Video added to <a href="/media?saved=1">Saved videos</a>.
            </p>
          )}
          {code && (
            <div className="panel notice">
              <strong>
                Save this recovery code now. It’s shown only once.
              </strong>
              <code>{code}</code>
              <button onClick={() => recovery('')}>I’ve saved it</button>
            </div>
          )}
          {settings ? (
            <section className="panel">
              <h2>{account.user.name}</h2>
              <p>{account.user.email}</p>
              {!owner && (
                <details>
                  <summary>Delete account</summary>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      const password = String(values(e).password)
                      if (
                        confirm(
                          'Permanently delete your account, messages and bookmarks?',
                        )
                      )
                        signOut('delete', password)
                    }}
                  >
                    <label>
                      Confirm password
                      <input type="password" name="password" required />
                    </label>
                    <button disabled={busy}>
                      Delete my account and conversations
                    </button>
                  </form>
                </details>
              )}
            </section>
          ) : (
            <div className="mailbox">
              <aside>
                {!owner && (
                  <button className="primary" onClick={() => switchTo('new')}>
                    <Plus size={18} /> New conversation
                  </button>
                )}
                <input
                  type="search"
                  aria-label="Search conversations"
                  placeholder="Find a conversation"
                  value={filter}
                  onChange={(e) => search(e.target.value)}
                />
                {account.topics
                  .filter((t) =>
                    [t.name, t.email, t.subject, t.kind]
                      .join(' ')
                      .toLowerCase()
                      .includes(filter.toLowerCase()),
                  )
                  .map((t) => (
                    <button
                      key={t.id}
                      className="topic"
                      aria-pressed={t.id === active}
                      onClick={() => switchTo(t.id)}
                    >
                      <small>
                        {t.unread ? '● New · ' : ''}
                        {t.kind} {t.closed ? '· Closed' : ''}
                      </small>
                      <strong>{t.subject}</strong>
                      <small>
                        {owner ? t.name : 'Ray'} · {date(t.updated)}
                      </small>
                    </button>
                  ))}
                {!account.topics.length && <p>No conversations yet.</p>}
              </aside>
              <section className="conversation">
                {fresh && !owner ? (
                  <form onSubmit={submit}>
                    <h2>Start a conversation</h2>
                    <label>
                      Topic
                      <select
                        name="kind"
                        defaultValue={query('kind') || 'General'}
                      >
                        {kinds.map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Subject
                      <input
                        name="subject"
                        defaultValue={query('subject').slice(0, 100)}
                        placeholder="What’s on your mind?"
                        required
                        maxLength={100}
                      />
                    </label>
                    <label>
                      Message
                      <textarea
                        name="body"
                        rows={6}
                        required
                        maxLength={3000}
                        placeholder="Include any useful details, dates or links."
                      />
                    </label>
                    <button className="primary" disabled={busy}>
                      Send to Ray <Send size={17} />
                    </button>
                  </form>
                ) : current ? (
                  <>
                    <h2>{current.subject}</h2>
                    <div className="actions">
                      <small>
                        {owner
                          ? current.name +
                            ' · ' +
                            current.email +
                            ' (unverified)'
                          : 'Ray · ' + current.kind}
                      </small>
                      <button onClick={download} disabled={!ready}>
                        <Download size={15} />
                        Export
                      </button>
                      <button
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            await api('status', {
                              topic: active,
                              closed: !current.closed,
                            })
                            await refresh(active)
                          })
                        }
                      >
                        {current.closed ? 'Reopen' : 'Close thread'}
                      </button>
                    </div>
                    <div className="messages" ref={end} aria-live="polite">
                      {posts.map((m) => (
                        <div
                          key={m.id}
                          className={
                            m.owner === account.user.owner ? 'mine' : ''
                          }
                        >
                          <small>
                            {m.owner ? 'Ray' : current.name} · {date(m.sent)}
                          </small>
                          <p>{m.body}</p>
                        </div>
                      ))}
                    </div>
                    {current.closed ? (
                      <p>This conversation is closed.</p>
                    ) : (
                      <form onSubmit={submit}>
                        <textarea
                          aria-label="Reply"
                          value={text}
                          onChange={(e) => write(e.target.value)}
                          placeholder="Write a reply…"
                          required
                          maxLength={3000}
                        />
                        <button
                          className="primary"
                          disabled={busy || !text.trim()}
                        >
                          Reply <Send size={16} />
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <div className="empty">
                    <img width="66" alt="" src="/quay/envelope.png" />
                    <h2>Hi, {account.user.name}.</h2>
                    <p>
                      {active
                        ? 'Opening conversation…'
                        : owner
                          ? 'Choose a visitor’s conversation to reply.'
                          : 'Choose a conversation or start a new one with Ray.'}
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </article>
  )
}
