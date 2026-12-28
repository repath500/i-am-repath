import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { scenes } from './chapters'
export default function StoryPage() {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    function seek() {
      const start = Number(new URLSearchParams(location.search).get('t'))
      if (ref.current && start >= 0 && start < 62)
        ref.current.currentTime = start
    }
    seek()
    window.addEventListener('popstate', seek)
    return () => window.removeEventListener('popstate', seek)
  }, [])
  return (
    <article className="reading storyPage" id="home">
      <h1>
        Call me Ray<span>.</span>
      </h1>
      <p>
        A 62-second film about Repath Khan, made with code in Waterford,
        Ireland.
      </p>
      <video
        id="film"
        controls
        ref={ref}
        playsInline
        preload="metadata"
        poster="/quay/poster.jpg"
        width="1280"
        height="720"
        src="/quay/story.mp4"
        aria-label="Call me Ray"
      >
        <track
          kind="captions"
          srcLang="en"
          label="English"
          src="/quay/film.vtt"
          default
        />
      </video>
      <h2>Film transcript</h2>
      {scenes.map(({ start, name, text }) => (
        <section key={start}>
          <h3>
            <a
              href={'/story?t=' + start + '#film'}
              onClick={(e) => {
                if (
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey ||
                  e.altKey ||
                  !ref.current
                )
                  return
                e.preventDefault()
                history.pushState(null, '', e.currentTarget.href)
                ref.current.currentTime = start
                ref.current.scrollIntoView({ block: 'center' })
                void ref.current.play().catch(() => {})
              }}
            >
              <time dateTime={`PT${start}S`}>
                0:{String(start).padStart(2, '0')}
              </time>{' '}
              {name}
            </a>
          </h3>
          <p>{text}</p>
        </section>
      ))}
      <p>
        The film uses Canvas for the animation and FFmpeg to render 30 frames
        per second.{' '}
        <a href="https://github.com/repath500/i-am-repath/tree/main/film">
          Explore the source code <ArrowUpRight size={18} />
        </a>
      </p>
      <a href="/about">
        More about Repath Khan <ArrowUpRight />
      </a>
    </article>
  )
}
