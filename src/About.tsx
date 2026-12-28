import { ArrowUpRight } from 'lucide-react'

import Watch from './Watch'

export default function About({ watch }: { watch: () => void }) {
  return (
    <article className="bio" id="home">
      <div className="content">
        <img width="86" src="/quay/face.png" alt="" />
        <h1>
          Call me Ray<span>.</span>
        </h1>
        <p>
          I’m Repath Khan, founder and chief engineer at{' '}
          <a href="https://leemergroup.com">Leemer Group</a> in Waterford,
          Ireland. I still write the code.
        </p>
        <Watch watch={watch} />
      </div>
      <div className="chapters content">
        <section>
          <img
            width="1280"
            height="720"
            src="/quay/counter.jpg"
            alt="A rush of orders at a pixel-art takeaway counter"
          />
          <div>
            <h2>Friday night, Waterford.</h2>
            <p>
              While studying computer science at the University of Limerick, I
              ran a dropshipping business that brought in over 30k a month.
            </p>
            <p>
              I also ran a takeaway here. Imagine a dozen orders landing
              together. One ticket’s missing, the driver’s at the door, and
              somebody wants to know where their chips are.
            </p>
            <p>
              That’s still my favourite test for software. Can the person with
              their hands full find the one thing they need?
            </p>
          </div>
        </section>
        <section>
          <img
            width="1280"
            height="720"
            loading="lazy"
            src="/quay/factory.jpg"
            alt="A pixel-art manufacturing line with a robotic arm and an inspection station"
          />
          <div>
            <h2>Learning on the job.</h2>
            <p>
              I left university before finishing my degree. As a software
              engineer at Analog Devices in Limerick, I worked on internal
              software for the semiconductor manufacturing floor.
            </p>
            <p>
              Later, I started experimenting with open language models. One of
              the problems I kept coming back to was getting a small model to
              work well in both Bengali and English.
            </p>
          </div>
        </section>
        <section>
          <img
            width="1280"
            height="720"
            loading="lazy"
            src="/quay/home.jpg"
            alt="Waterford on the River Suir"
          />
          <div>
            <h2>What I’m building now.</h2>
            <p>
              At Leemer I split my week between deciding what’s worth building
              and trying to break what we just built.{' '}
              <a href="https://www.critique.sh">Critique</a> grew out of that
              second habit. I wanted another pair of eyes on changes made by
              coding agents.
            </p>
            <p>
              Closer to home, I wanted to follow my TD without reading every
              Dáil debate. I built <a href="https://www.daildex.com">DáilDex</a>{' '}
              so the relevant bits could come to me.{' '}
              <a href="/daildex">Here’s how it works.</a>
            </p>
          </div>
        </section>
        <section>
          <img
            width="1280"
            height="720"
            loading="lazy"
            src="/quay/pitch.png"
            alt="A floodlit football pitch beside the Waterford skyline"
          />
          <div>
            <h2>Off the clock.</h2>
            <p>
              I helped co-found Waterford AFC, a community football club in
              Waterford City. We wanted young South Asians to have somewhere to
              play sport and make friends.
            </p>
            <p>
              We finished third at our first BSAI All-Irelands and partnered
              with Azzurri on marketing and our official jerseys.
            </p>
          </div>
        </section>
        <a href="https://leemergroup.com/leadership/repath-khan">
          My letter on running Leemer <ArrowUpRight />
        </a>
      </div>
    </article>
  )
}
