import { ArrowUpRight } from 'lucide-react'
import { email } from './pages'

export default function Opportunities({ investors }: { investors: boolean }) {
  return (
    <article className="reading opportunities" id="home">
      {investors ? (
        <>
          <img className="pixel" src="/quay/rocket.png" alt="" />
          <h1>
            Invest in what I’m building<span>.</span>
          </h1>
          <p>
            I’m Repath Khan, founder and chief engineer of{' '}
            <a href="https://leemergroup.com">Leemer Group</a> in Waterford,
            Ireland. I’m open to conversations with angel investors and
            early-stage funds interested in AI developer tools, model
            infrastructure and software for small teams.
          </p>
          <a className="primary" href="/inbox?kind=Investment">
            Introduce yourself <ArrowUpRight />
          </a>
          <h2>Why I started with code review</h2>
          <p>
            A coding agent can produce a large change in minutes. Someone still
            has to work out whether it actually fixed the problem. That’s where
            I see room for independent tools that check the result.
          </p>
          <p>
            <a href="https://www.critique.sh/irish-ai-startup">Critique</a>{' '}
            brings that review into a developer’s workflow. You can inspect the{' '}
            <a href="https://github.com/repath500/critique-code">
              open-source code
            </a>{' '}
            and watch the <a href="/media?project=Critique">product demos</a>.
          </p>
          <h2>Beyond developer tools</h2>
          <p>
            <a href="https://tryfounder2.com">Founder2</a> helps solo founders
            research a market, publish an idea and see what customers do next.{' '}
            <a href="https://www.leemerlabs.com">Leemer Labs</a> gives
            developers a place to work with open models and use them through an
            API.
          </p>
          <p>
            My civic project <a href="/daildex">DáilDex</a> is a different test
            of the same approach. Can a small team turn a complicated public
            record into an email that’s useful to someone in their own
            constituency?
          </p>
          <h2>Talk to me directly</h2>
          <p>
            Tell me which product you’re interested in, your investment focus
            and what you’d like to see. We can discuss a demo, the technology
            and current funding plans privately.
          </p>
        </>
      ) : (
        <>
          <img className="pixel" src="/quay/face.png" alt="" />
          <h1>
            Hire a software engineer in Waterford<span>.</span>
          </h1>
          <p>
            I’m Repath Khan, a full-stack web developer and AI engineer based in
            Waterford, Ireland. I’m open to software engineering roles, web
            development projects and pre-release AI testing.
          </p>
          <a className="primary" href="/inbox?kind=Hiring">
            Tell me about the role <ArrowUpRight />
          </a>
          <h2>Web development</h2>
          <p>
            I build React and TypeScript interfaces, Node.js APIs and PostgreSQL
            backends. If you have an idea for a web app, I can help define the
            first customer journey, build it and connect it to your data. See{' '}
            <a href="https://tryfounder2.com">Founder2</a> and my{' '}
            <a href="/daildex">DáilDex engineering write-up</a>.
          </p>
          <h2>AI development and model testing</h2>
          <p>
            I’ve tested models for Z.ai, xAI and Moonshot AI before release, and
            trialled products for YC and a16z founders. I can help you compare
            models on real tasks, evaluate a coding agent’s output or integrate
            an AI feature into an existing product.
          </p>
          <p>
            Explore <a href="https://www.critique.sh">Critique</a> for code
            review and <a href="https://www.leemerlabs.com">Leemer Labs</a> for
            model infrastructure.
          </p>
          <h2>Internal software and automation</h2>
          <p>
            At Analog Devices in Limerick I worked on internal semiconductor
            manufacturing software. I’m interested in tools that help people
            spot a problem early, follow an order or find the right record
            during a busy shift.
          </p>
          <h2>What do you need built?</h2>
          <p>
            Send me the role or project, your stack, timing and budget if you
            know them. I’ll reply in your inbox.
          </p>
        </>
      )}
      <a href={'/inbox?kind=' + (investors ? 'Investment' : 'Hiring')}>
        Message Ray <ArrowUpRight />
      </a>{' '}
      or <a href={'mailto:' + email}>{email}</a>
    </article>
  )
}
