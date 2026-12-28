import { useEffect, useState } from 'react'
import { ArrowUpRight, GitCommitHorizontal } from 'lucide-react'

type Day = { date: string; count: number; level: number }
type Push = {
  type: string
  repo: { name: string }
  payload: { head?: string }
  created_at: string
}
const profile = 'https://github.com/repath500'
const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
function useFeed<T>(url: string) {
  const [data, show] = useState<T | null>()
  useEffect(() => {
    const abort = new AbortController()
    let lastAttempt = 0
    async function refresh() {
      if (document.hidden || Date.now() - lastAttempt < 290000) return
      lastAttempt = Date.now()
      try {
        const res = await fetch(url, {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10000)]),
        })
        if (!res.ok) throw Error()
        show(await res.json())
      } catch {
        if (!abort.signal.aborted) show(null)
      }
    }
    void refresh()
    document.addEventListener('visibilitychange', refresh)
    const timer = setInterval(refresh, 300000)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      clearInterval(timer)
      abort.abort()
    }
  }, [url])
  return data
}

export function Activity() {
  const stats = useFeed<{ contributions: Day[] }>(
    'https://github-contributions-api.jogruber.de/v4/repath500?y=last',
  )
  const events = useFeed<Push[]>(
    'https://api.github.com/users/repath500/events/public?per_page=100',
  )
  const [hover, select] = useState<Day>()
  const days = stats?.contributions ?? []
  const seen = new Set<string>()
  const latest = events
    ?.filter((e) => {
      if (e.type !== 'PushEvent' || !e.payload.head || seen.has(e.repo.name))
        return false
      seen.add(e.repo.name)
      return true
    })
    .slice(0, 4)
  return (
    <section className="activity" id="github">
      <div className="content">
        <a href={profile}>
          @repath500 <ArrowUpRight />
        </a>
        <h2>
          On GitHub<span>.</span>
        </h2>
        {days.length ? (
          <>
            <div className="stats">
              <strong>
                {days.reduce((a, b) => a + b.count, 0).toLocaleString('en-IE')}{' '}
                contributions this past year
              </strong>
              <span>
                {hover
                  ? dateLabel(hover.date) +
                    ' · ' +
                    hover.count +
                    ' contributions'
                  : 'Through ' + dateLabel(days.at(-1)!.date)}
              </span>
            </div>
            <div
              className="calendar"
              onMouseLeave={() => select(undefined)}
              aria-hidden="true"
            >
              {days.map((day, i) => (
                <i
                  key={day.date}
                  style={
                    i === 0
                      ? { gridRowStart: new Date(day.date).getUTCDay() + 1 }
                      : undefined
                  }
                  data-level={day.level}
                  onPointerEnter={() => select(day)}
                />
              ))}
            </div>
          </>
        ) : (
          <p>
            {stats === undefined
              ? 'See my contribution calendar on GitHub.'
              : 'Contribution calendar unavailable.'}
          </p>
        )}
        <h3>Latest public pushes</h3>
        {latest?.length ? (
          latest.map(({ repo, payload, created_at }) => (
            <a
              key={repo.name}
              className="push"
              href={
                'https://github.com/' + repo.name + '/commit/' + payload.head
              }
            >
              <GitCommitHorizontal />
              {repo.name.replace('repath500/', '')}{' '}
              <time>{dateLabel(created_at)}</time>
              <ArrowUpRight />
            </a>
          ))
        ) : (
          <p>
            {events === undefined
              ? 'Browse the public repositories on my profile.'
              : events
                ? 'No recent public pushes.'
                : 'Public activity unavailable.'}
          </p>
        )}
        <a className="allRepos" href={profile + '?tab=repositories'}>
          All repositories <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}

const coverage = [
  [
    'Ireland’s Open Data Portal',
    'Open data showcase',
    'https://data.gov.ie/showcase/daildex-making-irish-parliamentary-open-data-accessible',
  ],
  [
    'Open Parliament TV',
    'Speech and vote alerts',
    'https://research.openparliament.tv/updates/IE/#2026-09-27-daildex-alerts-on-members-speeches-and-votes',
  ],
  [
    'Irish Politics Data',
    'Parliamentary tools directory',
    'https://irishpoliticsdata.com/republic-of-ireland/index.html#dáildex',
  ],
  [
    'Citizen Data',
    'Civic project profile',
    'https://citizendata.ie/project/daildex/',
  ],
]
export function Features({ link = true }: { link?: boolean }) {
  return (
    <section className="content coverage">
      <img width="58" src="/quay/envelope.png" alt="" />
      <h2>
        DáilDex in the wild<span>.</span>
      </h2>
      {link && (
        <p>
          <a href="/daildex">How I built DáilDex with Oireachtas open data →</a>
        </p>
      )}
      {coverage.map(([name, detail, url]) => (
        <a href={url} key={url}>
          <strong>{name}</strong>
          <span>{detail}</span>
          <ArrowUpRight />
        </a>
      ))}
    </section>
  )
}
