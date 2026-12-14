import { Suspense, useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { Dialog } from 'radix-ui'
import { motion } from 'motion/react'
import { Heart, Keyboard, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react'
import { site } from '@/config/navigation'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useLibrary } from '@/providers/LibraryProvider'
import { useHotkey, modKeyLabel } from '@/hooks/useHotkey'
import { cn } from '@/lib/cn'
import { IconButton, iconButtonClass } from '@/components/ui/IconButton'
import { Tooltip } from '@/components/ui/Tooltip'
import { Kbd } from '@/components/ui/Kbd'
import { LogoMark } from './Logo'
import { SidebarContent } from './SidebarContent'
import { CommandPalette } from './CommandPalette'
import { ShortcutsDialog } from './ShortcutsDialog'
import { PageFallback } from './PageFallback'

export function AppShell() {
  const { preferences, setPreference, resolvedTheme, toggleTheme } = usePreferences()
  const { favourites } = useLibrary()
  const collapsed = preferences.sidebarCollapsed
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  useHotkey('k', () => setPaletteOpen((open) => !open), { mod: true })
  useHotkey('/', () => setPaletteOpen(true))
  useHotkey('[', () => setPreference('sidebarCollapsed', !collapsed))
  useHotkey('t', () => toggleTheme())
  useHotkey('?', () => setShortcutsOpen(true), { shift: true })

  // Reset scroll and move focus to the page on navigation (not on query-string changes).
  useEffect(() => {
    window.scrollTo({ top: 0 })
    setDrawerOpen(false)
  }, [location.pathname])

  const onThemeClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="fixed top-2 left-2 z-[70] -translate-y-16 rounded-md bg-fg px-3 py-2 text-sm font-medium text-inverse transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 256 }}
        transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
        className="fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-bg lg:flex"
      >
        <div className={cn('flex h-14 shrink-0 items-center', collapsed ? 'justify-center' : 'justify-between pr-2 pl-4')}>
          <Link to="/" className="flex items-center gap-2.5 rounded-md" aria-label={`${site.name} home`}>
            <LogoMark />
            {!collapsed && <span className="text-[15px] font-semibold tracking-[-0.01em]">{site.name}</span>}
          </Link>
          {!collapsed && (
            <IconButton label="Collapse sidebar" shortcut="[" size="sm" onClick={() => setPreference('sidebarCollapsed', true)}>
              <PanelLeftClose />
            </IconButton>
          )}
        </div>
        <div className={cn('scrollbar-thin flex-1 overflow-y-auto pb-4', collapsed ? 'px-2' : 'px-3')}>
          {collapsed && (
            <div className="mb-2 flex justify-center">
              <IconButton label="Expand sidebar" shortcut="[" tooltipSide="right" onClick={() => setPreference('sidebarCollapsed', false)}>
                <PanelLeftOpen />
              </IconButton>
            </div>
          )}
          <SidebarContent collapsed={collapsed} />
        </div>
        {!collapsed && (
          <div className="border-t border-border p-3">
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-subtle transition-colors hover:bg-surface-2 hover:text-fg"
            >
              <Keyboard className="size-3.5" aria-hidden /> Keyboard shortcuts
              <Kbd className="ml-auto">?</Kbd>
            </button>
          </div>
        )}
      </motion.aside>

      <div className={cn('flex min-h-dvh flex-col transition-[padding] duration-300 ease-out', collapsed ? 'lg:pl-16' : 'lg:pl-64')}>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-bg/95 px-3 sm:px-5 supports-[backdrop-filter]:bg-bg/85 supports-[backdrop-filter]:backdrop-blur-md">
          <div className="flex items-center gap-1 lg:hidden">
            <IconButton label="Open navigation" onClick={() => setDrawerOpen(true)} tooltip={false}>
              <Menu />
            </IconButton>
            <Link to="/" className="flex items-center gap-2 rounded-md pr-2" aria-label={`${site.name} home`}>
              <LogoMark className="size-6" />
              <span className="text-sm font-semibold max-sm:sr-only">{site.name}</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="group ml-auto flex h-9 items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 text-sm text-subtle shadow-xs transition-colors hover:border-border-strong hover:text-muted sm:w-72 lg:ml-0 lg:w-80"
            aria-label="Search components (Ctrl or Command K)"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Search className="size-4" aria-hidden />
            <span className="hidden sm:inline">Search components…</span>
            <span className="ml-auto hidden items-center gap-0.5 sm:flex">
              <Kbd>{modKeyLabel}</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>

          <div className="flex items-center gap-0.5 lg:ml-auto">
            <Tooltip content="Favourites">
              <Link to="/favourites" aria-label={`Favourites (${favourites.length})`} className={cn(iconButtonClass, 'relative size-9')}>
                <Heart />
                {favourites.length > 0 && (
                  <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent" />
                )}
              </Link>
            </Tooltip>
            <IconButton label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} shortcut="T" onClick={onThemeClick}>
              {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
            </IconButton>
          </div>
        </header>

        <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Mobile navigation drawer */}
      <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_200ms_ease-out] lg:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(320px,86vw)] flex-col border-r border-border bg-bg shadow-xl data-[state=open]:animate-[drawer-in_280ms_var(--ease-out)] lg:hidden"
          >
            <div className="flex h-14 items-center justify-between border-b border-border pr-2 pl-4">
              <Dialog.Title className="flex items-center gap-2.5 text-[15px] font-semibold">
                <LogoMark /> {site.name}
              </Dialog.Title>
              <Dialog.Close asChild>
                <IconButton label="Close navigation" tooltip={false}>
                  <X />
                </IconButton>
              </Dialog.Close>
            </div>
            <div className="scrollbar-thin flex-1 overflow-y-auto p-3">
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </div>
  )
}
