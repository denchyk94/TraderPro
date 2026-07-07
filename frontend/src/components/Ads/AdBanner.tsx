import { useEffect } from 'react'
import { clsx } from 'clsx'

interface Props {
  slot?: string
  format?: 'leaderboard' | 'rectangle' | 'banner'
  className?: string
}

const HEIGHT: Record<string, string> = {
  leaderboard: 'h-[90px]',
  rectangle: 'h-[250px]',
  banner: 'h-[60px]',
}

export default function AdBanner({ slot, format = 'leaderboard', className }: Props) {
  const publisherId = import.meta.env.VITE_ADSENSE_PUBLISHER_ID as string | undefined

  useEffect(() => {
    if (publisherId && slot) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({})
      } catch {
        // AdSense not loaded
      }
    }
  }, [publisherId, slot])

  if (!publisherId || !slot) {
    return (
      <div
        className={clsx(
          'flex items-center justify-center rounded-lg border border-dashed border-white/10 bg-white/[0.02] text-xs text-white/15',
          HEIGHT[format],
          className,
        )}
      >
        Ad Banner
      </div>
    )
  }

  return (
    <div className={clsx(HEIGHT[format], className)}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={publisherId}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
