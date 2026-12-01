'use client'

import { IconDownload, IconRotateClockwise } from '@tabler/icons-react'
import { toast } from 'sonner'

import {
  MAX_MASTER_PROMPT_LENGTH,
  type PdfExportSettings,
  type VideoAlignment,
  type VideoTitleSettings,
  type VideoTitleSize
} from '@/lib/content/settings'
import { downloadVideoTitleCard } from '@/lib/content/video-title-card'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

import { VideoTitleCardPreview } from './content/video-title-card-preview'
import { useContentSettings } from './content-settings-provider'
import { useTranslation } from './language-provider'

function SettingRow({
  label,
  description,
  checked,
  onCheckedChange
}: {
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-1">
        <span className="text-sm font-medium">{label}</span>
        {description ? (
          <span className="text-xs text-muted-foreground">{description}</span>
        ) : null}
      </div>
      <Switch
        aria-label={label}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </div>
  )
}

export function ContentSettingsDialog() {
  const { t } = useTranslation()
  const {
    settings,
    updateSettings,
    resetSettings,
    isSettingsOpen,
    closeSettings
  } = useContentSettings()

  const updatePdf = (patch: Partial<PdfExportSettings>) =>
    updateSettings({ pdf: patch })
  const updateVideo = (patch: Partial<VideoTitleSettings>) =>
    updateSettings({ videoTitle: patch })

  return (
    <Dialog
      open={isSettingsOpen}
      onOpenChange={open => {
        if (!open) closeSettings()
      }}
    >
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('Content settings')}</DialogTitle>
          <DialogDescription>
            {t(
              'Configure PDF export, the video title card, and how descriptions are prepared.'
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          <section className="grid gap-4">
            <div className="grid gap-1">
              <h3 className="text-sm font-semibold">{t('PDF export')}</h3>
              <p className="text-xs text-muted-foreground">
                {t('The export button appears in a chat once it has messages.')}
              </p>
            </div>

            <SettingRow
              label={t('Enable PDF export')}
              checked={settings.pdf.enabled}
              onCheckedChange={enabled => updatePdf({ enabled })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="pdf-page-size">{t('Page size')}</Label>
                <Select
                  value={settings.pdf.pageSize}
                  onValueChange={value =>
                    updatePdf({
                      pageSize: value === 'letter' ? 'letter' : 'a4'
                    })
                  }
                >
                  <SelectTrigger id="pdf-page-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a4">A4</SelectItem>
                    <SelectItem value="letter">Letter</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="pdf-orientation">{t('Orientation')}</Label>
                <Select
                  value={settings.pdf.orientation}
                  onValueChange={value =>
                    updatePdf({
                      orientation:
                        value === 'landscape' ? 'landscape' : 'portrait'
                    })
                  }
                >
                  <SelectTrigger id="pdf-orientation">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portrait">{t('Portrait')}</SelectItem>
                    <SelectItem value="landscape">{t('Landscape')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="pdf-margin">{t('Margins')}</Label>
                <Select
                  value={settings.pdf.margin}
                  onValueChange={value =>
                    updatePdf({
                      margin:
                        value === 'compact'
                          ? 'compact'
                          : value === 'wide'
                            ? 'wide'
                            : 'normal'
                    })
                  }
                >
                  <SelectTrigger id="pdf-margin">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">{t('Compact')}</SelectItem>
                    <SelectItem value="normal">{t('Normal')}</SelectItem>
                    <SelectItem value="wide">{t('Wide')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="pdf-font-size">{t('Font size')}</Label>
                <Select
                  value={settings.pdf.fontSize}
                  onValueChange={value =>
                    updatePdf({
                      fontSize:
                        value === 'small'
                          ? 'small'
                          : value === 'large'
                            ? 'large'
                            : 'normal'
                    })
                  }
                >
                  <SelectTrigger id="pdf-font-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">{t('Small')}</SelectItem>
                    <SelectItem value="normal">{t('Normal')}</SelectItem>
                    <SelectItem value="large">{t('Large')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3">
              <SettingRow
                label={t('Include chat title')}
                checked={settings.pdf.includeTitle}
                onCheckedChange={includeTitle => updatePdf({ includeTitle })}
              />
              <SettingRow
                label={t('Include export date')}
                checked={settings.pdf.includeDate}
                onCheckedChange={includeDate => updatePdf({ includeDate })}
              />
              <SettingRow
                label={t('Include research process')}
                description={t(
                  'Search and page-fetch steps are left out when disabled.'
                )}
                checked={settings.pdf.includeResearch}
                onCheckedChange={includeResearch =>
                  updatePdf({ includeResearch })
                }
              />
            </div>
          </section>

          <Separator />

          <section className="grid gap-4">
            <div className="grid gap-1">
              <h3 className="text-sm font-semibold">{t('Video title card')}</h3>
              <p className="text-xs text-muted-foreground">
                {t(
                  'A 1280x720 title card for video openings. Every element below is configurable.'
                )}
              </p>
            </div>

            <SettingRow
              label={t('Enable video title card')}
              checked={settings.videoTitle.enabled}
              onCheckedChange={enabled => updateVideo({ enabled })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="video-title">{t('Title')}</Label>
                <Input
                  id="video-title"
                  value={settings.videoTitle.title}
                  maxLength={120}
                  onChange={event => updateVideo({ title: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="video-subtitle">{t('Subtitle')}</Label>
                <Input
                  id="video-subtitle"
                  value={settings.videoTitle.subtitle}
                  maxLength={160}
                  onChange={event =>
                    updateVideo({ subtitle: event.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="video-background">{t('Background')}</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="video-background"
                    type="color"
                    value={settings.videoTitle.backgroundColor}
                    onChange={event =>
                      updateVideo({ backgroundColor: event.target.value })
                    }
                    className="h-10 w-12 cursor-pointer rounded border border-input bg-background"
                  />
                  <span className="font-mono text-xs text-muted-foreground">
                    {settings.videoTitle.backgroundColor}
                  </span>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="video-text">{t('Text')}</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="video-text"
                    type="color"
                    value={settings.videoTitle.textColor}
                    onChange={event =>
                      updateVideo({ textColor: event.target.value })
                    }
                    className="h-10 w-12 cursor-pointer rounded border border-input bg-background"
                  />
                  <span className="font-mono text-xs text-muted-foreground">
                    {settings.videoTitle.textColor}
                  </span>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="video-accent">{t('Accent')}</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="video-accent"
                    type="color"
                    value={settings.videoTitle.accentColor}
                    onChange={event =>
                      updateVideo({ accentColor: event.target.value })
                    }
                    className="h-10 w-12 cursor-pointer rounded border border-input bg-background"
                  />
                  <span className="font-mono text-xs text-muted-foreground">
                    {settings.videoTitle.accentColor}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="video-alignment">{t('Alignment')}</Label>
                <Select
                  value={settings.videoTitle.alignment}
                  onValueChange={value =>
                    updateVideo({
                      alignment: (value === 'center'
                        ? 'center'
                        : value === 'right'
                          ? 'right'
                          : 'left') as VideoAlignment
                    })
                  }
                >
                  <SelectTrigger id="video-alignment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left">{t('Left')}</SelectItem>
                    <SelectItem value="center">{t('Center')}</SelectItem>
                    <SelectItem value="right">{t('Right')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="video-title-size">{t('Title size')}</Label>
                <Select
                  value={settings.videoTitle.titleSize}
                  onValueChange={value =>
                    updateVideo({
                      titleSize: (value === 'small'
                        ? 'small'
                        : value === 'large'
                          ? 'large'
                          : 'normal') as VideoTitleSize
                    })
                  }
                >
                  <SelectTrigger id="video-title-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">{t('Small')}</SelectItem>
                    <SelectItem value="normal">{t('Normal')}</SelectItem>
                    <SelectItem value="large">{t('Large')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="video-brand">{t('Brand mark')}</Label>
                <div className="flex h-10 items-center justify-between rounded-md border border-input px-3">
                  <span className="text-sm">{t('Show brand')}</span>
                  <Switch
                    id="video-brand"
                    aria-label={t('Show brand')}
                    checked={settings.videoTitle.showBrand}
                    onCheckedChange={showBrand => updateVideo({ showBrand })}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              <VideoTitleCardPreview
                settings={settings.videoTitle}
                className="w-full rounded-lg border border-border"
              />
              <Button
                type="button"
                variant="outline"
                className="w-fit gap-2"
                onClick={() => {
                  downloadVideoTitleCard(settings.videoTitle)
                  toast.success(t('Title card downloaded'))
                }}
              >
                <IconDownload className="size-4" />
                {t('Download PNG')}
              </Button>
            </div>
          </section>

          <Separator />

          <section className="grid gap-4">
            <div className="grid gap-1">
              <h3 className="text-sm font-semibold">{t('Descriptions')}</h3>
              <p className="text-xs text-muted-foreground">
                {t(
                  'These settings shape descriptions, summaries, and video texts written by the assistant.'
                )}
              </p>
            </div>

            <SettingRow
              label={t('Use page headings in descriptions')}
              description={t(
                'When disabled, the assistant relies on page body text instead of source headings.'
              )}
              checked={settings.description.usePageHeadings}
              onCheckedChange={usePageHeadings =>
                updateSettings({ description: { usePageHeadings } })
              }
            />

            <div className="grid gap-2">
              <Label htmlFor="description-master-prompt">
                {t('Master prompt for descriptions')}
              </Label>
              <Textarea
                id="description-master-prompt"
                value={settings.description.masterPrompt}
                maxLength={MAX_MASTER_PROMPT_LENGTH}
                rows={6}
                placeholder={t(
                  'For example: write a 120-word video description, mention the key finding first, keep a neutral tone.'
                )}
                onChange={event =>
                  updateSettings({
                    description: { masterPrompt: event.target.value }
                  })
                }
              />
              <p className="text-xs text-muted-foreground">
                {t(
                  'The master prompt is added to the assistant instructions for every chat. A direct request in a message still takes precedence.'
                )}
              </p>
              <p className="text-right text-xs text-muted-foreground">
                {settings.description.masterPrompt.length} /{' '}
                {MAX_MASTER_PROMPT_LENGTH}
              </p>
            </div>
          </section>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            className="gap-2"
            onClick={() => {
              resetSettings()
              toast.success(t('Content settings reset'))
            }}
          >
            <IconRotateClockwise className="size-4" />
            {t('Reset to defaults')}
          </Button>
          <Button type="button" onClick={closeSettings}>
            {t('Done')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
