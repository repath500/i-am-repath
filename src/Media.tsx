import { useEffect, useRef, useState } from 'react'
import { Bookmark, Play, X, ArrowUpRight } from 'lucide-react'
import videos from './videos.json'
import { api, SignedOut, type Account } from './client'
const brands = [
  'All',
  'Critique',
  'Founder2',
  'Leemer Group',
  'DáilDex',
  'Personal',
  'Saved',
]
const key = (v: (typeof videos)[number]) => v.poster.split('/').pop()!
const duration = (s: number) =>
  Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
export default function Media() {
  const [active, choose] = useState<(typeof videos)[number]>()
  const [brand, filter] = useState('All')
  const [term, search] = useState('')
  const [saved, setSaved] = useState<string[]>()
  const [error, setError] = useState('')
  const [limit, more] = useState(12)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const project = params.get('project')
    const frame = requestAnimationFrame(() => {
      if (params.has('saved')) filter('Saved')
      else if (project && brands.includes(project)) filter(project)
    })
    api<Account>('list')
      .then((account) => setSaved(account.saved))
      .catch((e) => {
        if (!(e instanceof SignedOut)) setError(e.message)
      })
    return () => cancelAnimationFrame(frame)
  }, [])
  const list = videos.filter(
    (v) =>
      (brand === 'All' ||
        brand === v.brand ||
        (brand === 'Saved' && saved?.includes(key(v)))) &&
      (v.brand + ' ' + v.title)
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  )
  async function save(v: (typeof videos)[number]) {
    if (!saved) {
      location.href = '/inbox?save=' + encodeURIComponent(key(v))
      return
    }
    try {
      const next = await api<Account>('save', {
        film: key(v),
        saved: !saved.includes(key(v)),
      })
      setSaved(next.saved)
      setError('')
    } catch (e) {
      if (e instanceof SignedOut) setSaved(undefined)
      setError((e as Error).message)
    }
  }
  return (
    <article className="portal media" id="home">
      <h1>
        Media<span>.</span>
      </h1>
      <p>
        Films, demos and short clips I’ve made across Leemer Group and my own
        projects.
      </p>
      <div className="mediaTools">
        <div className="filters">
          {brands.map((b) => (
            <button
              key={b}
              aria-pressed={brand === b}
              onClick={() => {
                filter(b)
                more(12)
              }}
            >
              {b}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search videos"
          placeholder="Search videos"
          value={term}
          onChange={(e) => {
            search(e.target.value)
            more(12)
          }}
        />
      </div>
      <p className="minor" aria-live="polite">
        {list.length} videos ·{' '}
        {saved ? (
          'Your bookmarks are synced.'
        ) : (
          <a href="/inbox">Sign in to save videos ↗</a>
        )}
      </p>
      {error && <p role="alert">{error}</p>}
      {!list.length && (
        <p>
          {brand === 'Saved'
            ? 'Use the bookmark on a film to add it here.'
            : 'Try a different title or project.'}
        </p>
      )}
      <div className="videoGrid">
        {list.slice(0, limit).map((v, i) => (
          <div key={v.url}>
            <a
              href={v.url}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey) return
                e.preventDefault()
                choose(v)
                dialog.current?.showModal()
              }}
            >
              <div className="poster">
                <img alt="" src={v.poster} loading={i < 3 ? 'eager' : 'lazy'} />
                <Play size={26} fill="white" />
                <small>{duration(v.seconds)}</small>
              </div>
              <small>
                {v.brand}
                {v.short ? ' · Blog clip' : ''}
              </small>
              <strong>{v.title}</strong>
            </a>
            <button
              className="save"
              aria-label={'Save ' + v.title}
              aria-pressed={!!saved?.includes(key(v))}
              onClick={() => save(v)}
            >
              <Bookmark
                size={20}
                fill={saved?.includes(key(v)) ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        ))}
      </div>
      {limit < list.length && (
        <button className="primary" onClick={() => more(limit + 24)}>
          Show more videos
        </button>
      )}
      <details className="archive">
        <summary>Full video index ({videos.length})</summary>
        {videos.map((v) => (
          <a key={v.url} href={v.url}>
            {v.brand} · {v.title} · {duration(v.seconds)}
          </a>
        ))}
      </details>
      <dialog
        ref={dialog}
        className="film"
        aria-label={active?.title || 'Watch video'}
        onClose={() => choose(undefined)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <button
          aria-label="Close video"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {active && (
          <>
            <video
              key={active.url}
              src={active.url}
              controls
              autoPlay
              playsInline
            >
              {active.brand === 'Personal' && (
                <track
                  kind="captions"
                  src="/quay/film.vtt"
                  srcLang="en"
                  default
                />
              )}
            </video>
            <a className="fullFilm" href={active.url}>
              Open original <ArrowUpRight size={16} />
            </a>
            <a
              href={
                '/inbox?kind=Feedback&subject=' +
                encodeURIComponent(active.title.slice(0, 100))
              }
            >
              Discuss with Ray
            </a>
          </>
        )}
      </dialog>
    </article>
  )
}
