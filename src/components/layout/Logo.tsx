import { cn } from '@/lib/cn'

/**
 * The Benjo UI mark. Drawn with the same fixed colours as public/favicon.svg so
 * the sidebar logo matches the browser tab icon in every theme and accent.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-7 shrink-0 rounded-[25%] ring-1 ring-border', className)}>
      <rect width="32" height="32" rx="8" fill="#18181b" />
      <path d="M11.5 7.5v17" fill="none" stroke="#fafafa" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16.5" cy="19.5" r="5" fill="none" stroke="#fafafa" strokeWidth="2.6" />
      <circle cx="22.5" cy="9.5" r="2.4" fill="#f0603a" />
    </svg>
  )
}
