import { cn } from '@/lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-7 shrink-0', className)}>
      <rect width="32" height="32" rx="8" className="fill-fg" />
      <path d="M11.5 7.5v17" fill="none" className="stroke-bg" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16.5" cy="19.5" r="5" fill="none" className="stroke-bg" strokeWidth="2.6" />
      <circle cx="22.5" cy="9.5" r="2.4" className="fill-accent" />
    </svg>
  )
}
