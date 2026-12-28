import { ArrowUpRight } from 'lucide-react'
import { Features } from './Activity'

export default function DailDexPage() {
  return (
    <div id="home">
      <article className="reading">
        <a href="/#work">← Selected work</a>
        <h1>
          How I built DáilDex<span>.</span>
        </h1>
        <p>
          By <a href="/about">Repath Khan</a> · Waterford, Ireland
        </p>
        <p>
          I built <a href="https://www.daildex.com">DáilDex</a> so you can
          follow a local TD, a member of Ireland’s lower house of parliament,
          and get an email when they vote, speak or ask a parliamentary
          question. Each alert links back to the official record.
        </p>
        <img
          src="/quay/daildex.jpg"
          width="1280"
          height="720"
          alt="DáilDex collecting parliamentary papers in my animated film"
        />
        <h2>How did my TD vote?</h2>
        <p>
          I could already look up the answer on the Oireachtas website. The part
          I kept missing was knowing when to look. I wanted to choose a
          representative once and hear from the system when something happened.
        </p>
        <p>
          Take a vote on a bill. The starting point for the software is a
          division, the record of a vote in the chamber. The starting point for
          a reader is a person. Connecting those two is the job of the backend.
        </p>
        <h2>From the public record to an email</h2>
        <ol>
          <li>
            <strong>Collect the records.</strong> The ingestion service fetches
            members, votes, debates, questions and legislation from the{' '}
            <a href="https://api.oireachtas.ie/">
              Houses of the Oireachtas API
            </a>
            . PostgreSQL stores the data.
          </li>
          <li>
            <strong>Match the representative.</strong> A subscription tells
            DáilDex which TD someone follows. The alert queue connects relevant
            activity to the people who asked for it.
          </li>
          <li>
            <strong>Send the source.</strong> A background worker handles email
            delivery. A reader can go from the alert to the original vote or
            debate to check the context.
          </li>
        </ol>
        <h2>Try the open-source backend</h2>
        <p>
          I published the backend under the MIT licence. You can run the record
          API locally without a DáilDex account, an email provider or an AI
          model. The hosted website and chat interface are separate.
        </p>
        <p>
          After following the{' '}
          <a href="https://github.com/repath500/daildex-backend#run-locally">
            local setup instructions
          </a>
          , open <code>/v1/representatives</code> to see the members you’ve
          imported. The <code>/docs</code> route describes the available
          queries.
        </p>
        <a href="https://github.com/repath500/daildex-backend">
          Read the backend code <ArrowUpRight />
        </a>
      </article>
      <Features link={false} />
    </div>
  )
}
