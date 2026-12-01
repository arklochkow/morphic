'use client'

import { useEffect, useRef } from 'react'

import type { VideoTitleSettings } from '@/lib/content/settings'
import {
  drawVideoTitleCard,
  VIDEO_TITLE_HEIGHT,
  VIDEO_TITLE_WIDTH
} from '@/lib/content/video-title-card'

export function VideoTitleCardPreview({
  settings,
  className
}: {
  settings: VideoTitleSettings
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current) drawVideoTitleCard(canvasRef.current, settings)
  }, [settings])

  return (
    <canvas
      ref={canvasRef}
      width={VIDEO_TITLE_WIDTH}
      height={VIDEO_TITLE_HEIGHT}
      className={className}
      aria-label={settings.title}
      role="img"
    />
  )
}
