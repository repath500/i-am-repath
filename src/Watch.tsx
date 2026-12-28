import { Play } from 'lucide-react'

export default function Watch({ watch }: { watch: () => void }) {
  return (
    <a
      href="/story"
      className="watch"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return
        event.preventDefault()
        watch()
      }}
      aria-haspopup="dialog"
    >
      <Play size={16} fill="currentColor" /> Watch my story <small>1:02</small>
    </a>
  )
}
