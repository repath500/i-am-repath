import { ArrowUpRight } from 'lucide-react'
import { email } from './pages'

const skills = [
  [
    'Software engineering',
    'I build web apps with React and TypeScript, and APIs with Node.js and PostgreSQL. At Analog Devices I worked on internal manufacturing software. These days you can read my code for DáilDex.',
    'Explore the DáilDex backend',
    'https://github.com/repath500/daildex-backend',
  ],
  [
    'AI models & evaluation',
    'I fine-tune open models and build tools for evaluating coding agents. I’ve also tested models for Z.ai, xAI and Moonshot AI before release.',
    'See Leemer Labs',
    'https://www.leemerlabs.com',
  ],
  [
    'Product testing',
    'I’ve worked with founders from Y Combinator and founders backed by a16z to trial their products before launch. I look for the places where a new user gets stuck and help the team work out why.',
    'Explore Founder2',
    'https://tryfounder2.com',
  ],
]
export default function Skills({ hello }: { hello: () => void }) {
  return (
    <section id="skills">
      <div className="content skillLayout">
        <div>
          <h2>
            My skills<span>.</span>
          </h2>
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
        </div>
        <div>
          {skills.map(([name, detail, label, url]) => (
            <div className="skill" key={name}>
              <h3>{name}</h3>
              <p>{detail}</p>
              <a href={url}>
                {label}
                <ArrowUpRight size={17} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
