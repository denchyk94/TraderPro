import { AlertTriangle } from 'lucide-react'

interface Props {
  message?: string
}

export default function ErrorMessage({ message = 'Failed to load data. Please try again later.' }: Props) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-lg bg-loss/10 border border-loss/20 text-loss text-sm">
      <AlertTriangle size={16} className="shrink-0" />
      <span>{message}</span>
    </div>
  )
}
