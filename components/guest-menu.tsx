'use client'

import Link from 'next/link'

import {
  IconAdjustmentsHorizontal,
  IconLink as Link2,
  IconLogin as LogIn,
  IconPalette as Palette,
  IconSettings as Settings2
} from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { useContentSettings } from '@/components/content-settings-provider'
import { LanguageMenu } from '@/components/language-menu'
import { T } from '@/components/language-provider'

import { ExternalLinkItems } from './external-link-items'
import { ThemeMenuItems } from './theme-menu-items'

export default function GuestMenu() {
  const { openSettings } = useContentSettings()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-6">
          <Settings2 className="size-4" />
          <span className="sr-only">
            <T text={'Open menu'} />
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuItem asChild>
          <Link href="/auth/login">
            <LogIn className="size-4" />
            <span>
              <T text={'Sign In'} />
            </span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => openSettings()}>
          <IconAdjustmentsHorizontal className="size-4" />
          <span>
            <T text={'Content settings'} />
          </span>
        </DropdownMenuItem>
        <LanguageMenu />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Palette className="size-4" />
            <span>
              <T text={'Theme'} />
            </span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <ThemeMenuItems />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Link2 className="size-4" />
            <span>
              <T text={'Links'} />
            </span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <ExternalLinkItems />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
