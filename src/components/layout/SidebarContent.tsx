import { Link, useLocation, useSearchParams } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import { primaryNav, toolNav } from '@/config/navigation'
import { categories } from '@/registry/categories'
import { countByCategory } from '@/registry'
import { useLibrary } from '@/providers/LibraryProvider'
import { Tooltip } from '@/components/ui/Tooltip'
import { cn } from '@/lib/cn'

const counts = countByCategory()

interface ItemProps {
  to: string
  label: string
  icon: LucideIcon
  collapsed: boolean
  active: boolean
  badge?: number
  onNavigate?: () => void
}

function SidebarItem({ to, label, icon: Icon, collapsed, active, badge, onNavigate }: ItemProps) {
  const link = (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      className={cn(
        'group relative flex h-8 items-center gap-2.5 rounded-md text-sm transition-colors duration-150',
        collapsed ? 'w-9 justify-center' : 'px-2.5',
        active ? 'bg-surface-2 font-medium text-fg' : 'text-muted hover:bg-surface-2/70 hover:text-fg',
      )}
    >
      {active && !collapsed && <span aria-hidden className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-accent" />}
      <Icon className={cn('size-4 shrink-0', active ? 'text-fg' : 'text-subtle group-hover:text-muted')} aria-hidden />
      {!collapsed && <span className="truncate">{label}</span>}
      {!collapsed && badge !== undefined && badge > 0 && (
        <span className="ml-auto font-mono text-2xs text-subtle tabular">{badge}</span>
      )}
    </Link>
  )
  return collapsed ? (
    <Tooltip content={label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  )
}

function SectionLabel({ collapsed, children }: { collapsed: boolean; children: string }) {
  return collapsed ? (
    <div aria-hidden className="mx-auto my-3 h-px w-5 bg-border" />
  ) : (
    <div className="mt-5 mb-1 px-2.5 text-2xs font-medium tracking-wide text-subtle uppercase">{children}</div>
  )
}

export function SidebarContent({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const { favourites } = useLibrary()
  const activeCategory = pathname === '/components' ? params.get('category') : null

  return (
    <nav aria-label="Main" className={cn('flex flex-col gap-0.5', collapsed && 'items-center')}>
      {primaryNav.map((item) => (
        <SidebarItem
          key={item.to}
          {...item}
          collapsed={collapsed}
          onNavigate={onNavigate}
          badge={item.to === '/favourites' ? favourites.length : undefined}
          active={item.to === '/' ? pathname === '/' : item.to === '/components' ? pathname === '/components' && !activeCategory : pathname.startsWith(item.to)}
        />
      ))}

      <SectionLabel collapsed={collapsed}>Categories</SectionLabel>
      {categories.map((category) => (
        <SidebarItem
          key={category.id}
          to={`/components?category=${category.id}`}
          label={category.name}
          icon={category.icon}
          collapsed={collapsed}
          onNavigate={onNavigate}
          badge={counts[category.id] ?? 0}
          active={activeCategory === category.id}
        />
      ))}

      <SectionLabel collapsed={collapsed}>Tools</SectionLabel>
      {toolNav.map((item) => (
        <SidebarItem key={item.to} {...item} collapsed={collapsed} onNavigate={onNavigate} active={pathname.startsWith(item.to)} />
      ))}
    </nav>
  )
}

