import { Play } from 'lucide-react'

export default function Watch({ watch }: { watch: () => void }) {
  return (
    <button className="watch" onClick={watch} aria-haspopup="dialog">
      <Play size={16} fill="currentColor" /> Watch my story <small>1:02</small>
    </button>
  )
}
