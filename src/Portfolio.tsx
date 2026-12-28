import { useState, useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  ArrowUp,
  Play,
  Pause,
  Sun,
  Moon,
  X,
  Plus,
  MapPin,
  Copy,
  Check,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import './portfolio.css'
import About from './About'
import Media from './Media'
import Inbox from './Inbox'
import Opportunities from './Opportunities'
import './portal.css'
import StoryPage from './StoryPage'
import DailDexPage from './DailDexPage'
import { email, linkedin, github, type Page } from './pages'
import Skills from './Skills'
import Watch from './Watch'
import { Activity, Features } from './Activity'

const work = [
  [
    'Founder2',
    'AI co-founder',
    'tryfounder2.com',
    'I wanted a workspace where a solo founder could research an idea, test demand with a landing page and see what changed after launch. Founder2 keeps the evidence next to the plan.',
    'rocket',
  ],
  [
    'Critique',
    'Code review',
    'www.critique.sh',
    'When a coding agent says it’s done, I still want to read the diff. Critique reviews changes locally and points to problems before they reach a pull request.',
    'lens',
  ],
  [
    'DáilDex',
    'Irish politics',
    'www.daildex.com',
    'I built DáilDex to answer a simple question. What did my TD actually say in the Dáil? Search the record, follow representatives and get alerts about the issues you care about.',
    'envelope',
  ],
  [
    'Leemer Labs',
    'AI infrastructure',
    'www.leemerlabs.com',
    'I started by fine-tuning open models, including experiments in Bengali and English. Leemer Labs gives developers a place to try models and use them through an API.',
    'lab',
  ],
]

const clock = new Intl.DateTimeFormat('en-IE', {
  timeZone: 'Europe/Dublin',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
function Time() {
  const [time, set] = useState('')
  useEffect(() => {
    const start = requestAnimationFrame(() => set(clock.format(new Date())))
    const id = setInterval(() => set(clock.format(new Date())), 1000)
    return () => {
      clearInterval(id)
      cancelAnimationFrame(start)
    }
  }, [])
  return (
    <span className="location">
      <MapPin size={16} /> Waterford, IE <span>{time}</span>
    </span>
  )
}

function Landscape({ night }: { night: boolean }) {
  const [line, say] = useState(-1)
  const messages = [
    'Hey, I’m Ray!',
    'This is the Suir.',
    'The cat runs the place.',
    'Meow.',
  ]
  useEffect(() => {
    if (line < 0) return
    const id = setTimeout(() => say(-1), 4200)
    return () => clearTimeout(id)
  }, [line])
  return (
    <div className="world">
      <div className="sky" />
      <div className="clouds" />
      {night && <div className="stars" />}
      <div className="town" />
      <div className="river">
        {Array.from({ length: 42 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 99) + '%',
              top: ((i * 17) % 93) + '%',
              animationDelay: -i * 0.71 + 's',
            }}
          />
        ))}
      </div>
      <div className="boats" />
      <div className="grass" />
      <button
        className="boy"
        aria-label="Chat with Ray and his cat"
        onClick={() => say((line + 1) % messages.length)}
      >
        <span />
        {line >= 0 && <strong aria-live="polite">{messages[line]}</strong>}
      </button>
      {[0, 1, 2, 3, 4].map((i) => (
        <i className={'bird b' + i} key={i} />
      ))}
    </div>
  )
}

export default function Portfolio({ page }: { page: Page }) {
  const [night, toggle] = useState(false)
  const [paused, pause] = useState(true)
  const [copied, copy] = useState(false)
  const film = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const contact = useRef<HTMLDialogElement>(null)
  const about = page === '/about'
  useEffect(() => {
    const start = requestAnimationFrame(() =>
      pause(matchMedia('(prefers-reduced-motion: reduce)').matches),
    )
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: 'instant' })
    return () => cancelAnimationFrame(start)
  }, [])
  const watch = () => {
    film.current?.showModal()
    void video.current?.play().catch(() => {})
  }
  const hello = () => contact.current?.showModal()
  return (
    <main className={about ? 'aboutPage' : night ? 'night' : ''}>
      <header>
        <a className="brand" href="/" aria-label="Repath Khan home">
          <img src="/quay/face.png" alt="" />
          RK.
        </a>
        <nav aria-label="Main">
          <a href="/#work">Work</a>
          <a href="/about">About</a>
          <a href="/media">Media</a>
          <a href="/investors">Investors</a>
          <a href="/inbox">Inbox</a>
        </nav>
        <a
          className="hello"
          href={'mailto:' + email}
          aria-haspopup="dialog"
          onClick={(event) => {
            event.preventDefault()
            hello()
          }}
        >
          Open to work <ArrowUpRight size={18} />
        </a>
      </header>
      {page === '/media' ? (
        <Media />
      ) : page === '/inbox' ? (
        <Inbox />
      ) : page === '/investors' || page === '/hire' ? (
        <Opportunities investors={page === '/investors'} />
      ) : page === '/story' ? (
        <StoryPage />
      ) : page === '/daildex' ? (
        <DailDexPage />
      ) : about ? (
        <>
          <About watch={watch} />
          <Skills hello={hello} />
        </>
      ) : (
        <>
          <section id="home" className={'hero ' + (paused ? 'paused' : '')}>
            <Landscape night={night} />
            <div className="intro">
              <h1>
                Repath Khan<span>.</span>
              </h1>
              <p>
                Founder &amp; engineer at{' '}
                <a href="https://leemergroup.com">
                  Leemer Group
                  <ArrowUpRight size={18} />
                </a>
              </p>
              <Watch watch={watch} />
            </div>
            <div className="controls">
              <Time />
              <div>
                <button
                  aria-label={night ? 'Switch to day' : 'Switch to night'}
                  onClick={() => toggle(!night)}
                >
                  {night ? <Sun /> : <Moon />}
                </button>
                <button
                  aria-label={paused ? 'Play animation' : 'Pause animation'}
                  onClick={() => pause(!paused)}
                >
                  {paused ? (
                    <Play fill="currentColor" />
                  ) : (
                    <Pause fill="currentColor" />
                  )}
                </button>
              </div>
            </div>
          </section>
          <div className="pathways content">
            <a href="/hire">
              Hire me <ArrowUpRight />
            </a>
            <a href="/investors">
              Investor information <ArrowUpRight />
            </a>
            <a href="/media">
              Films & demos <ArrowUpRight />
            </a>
            <a href="/inbox">
              Message me <ArrowUpRight />
            </a>
          </div>
          <section className="content" id="work">
            <h2>
              Selected work<span>.</span>
            </h2>
            {work.map(([name, type, url, description, icon]) => (
              <details key={name}>
                <summary>
                  <img className="symbol" src={`/quay/${icon}.png`} alt="" />
                  {name}
                  <small>{type}</small>
                  <Plus />
                </summary>
                <div className="description">
                  <p>{description}</p>
                  <a href={'https://' + url}>
                    Visit {name} <ArrowUpRight />
                  </a>
                </div>
              </details>
            ))}
          </section>
          <Skills hello={hello} />
          <Activity />
          <Features />
          <section id="about">
            <div className="content">
              <img src="/quay/face.png" alt="" width="78" />
              <h2>
                Call me Ray<span>.</span>
              </h2>
              <p>
                I’m Repath Khan, founder and chief engineer at{' '}
                <a href="https://leemergroup.com">Leemer Group</a> in Waterford,
                Ireland.
              </p>
              <p>
                I build Critique, Founder2, DáilDex and Leemer Labs. I’m open to
                software engineering, AI evaluation and product testing work.{' '}
                <a href={'mailto:' + email}>Email me at {email}</a>.
              </p>
              <a href="/about">
                More about me <ArrowUpRight />
              </a>
            </div>
          </section>
        </>
      )}
      <div className="siteLinks content">
        <a href="/about">About Repath Khan</a>
        <a href="/hire">Hire me</a>
        <a href="/investors">Investors</a>
        <a href="/media">Media</a>
        <a href="/inbox">Inbox</a>
        <a href="/#github">GitHub activity</a>
        <a href="/story">Film &amp; transcript</a>
        <a href="/daildex">Building DáilDex</a>
        <a href={'mailto:' + email}>{email}</a>
      </div>
      <footer className="content">
        <button onClick={hello}>
          Say hello <ArrowUpRight />
        </button>
        <a href={linkedin}>LinkedIn ↗</a>
        <a href={github}>GitHub ↗</a>
        <a href="#home" aria-label="Back to top">
          <ArrowUp />
        </a>
      </footer>
      {page !== '/story' && (
        <dialog
          aria-label="My story"
          className="film"
          ref={film}
          onClick={(e) => {
            if (e.target === film.current) film.current.close()
          }}
          onClose={() => video.current?.pause()}
        >
          <button aria-label="Close film" onClick={() => film.current?.close()}>
            <X />
          </button>
          <video
            ref={video}
            controls
            playsInline
            preload="none"
            src="/quay/story.mp4"
          >
            <track
              kind="captions"
              label="English"
              srcLang="en"
              src="/quay/film.vtt"
              default
            />
          </video>
          <a className="fullFilm" href="/story">
            Film transcript and chapters ↗
          </a>
        </dialog>
      )}
      <dialog
        aria-label="Contact Ray"
        ref={contact}
        onClick={(e) => {
          if (e.target === contact.current) contact.current.close()
        }}
      >
        <div className="contact">
          <button
            aria-label="Close contact"
            onClick={() => contact.current?.close()}
          >
            <X />
          </button>
          <img src="/quay/face.png" width="56" alt="" />
          <h2>
            Say hello<span>.</span>
          </h2>
          <p>
            I’m open to software engineering, AI evaluation and pre-launch
            product testing. Tell me what you’re building and where you could
            use a hand.
          </p>
          <a className="primary" href="/inbox?kind=Hiring">
            Message me <ArrowUpRight />
          </a>
          <a href="/hire">Skills &amp; experience ↗</a>
          <a href="/investors">For investors ↗</a>
          <a href={'mailto:' + email}>
            {email} <ArrowUpRight />
          </a>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email)
                copy(true)
                setTimeout(() => copy(false), 2400)
              } catch {
                location.href = 'mailto:' + email
              }
            }}
          >
            {copied ? (
              <>
                <Check /> Copied
              </>
            ) : (
              <>
                <Copy /> Copy email
              </>
            )}
          </button>
          <a href={linkedin}>
            LinkedIn <ArrowUpRight />
          </a>
        </div>
      </dialog>
    </main>
  )
}
