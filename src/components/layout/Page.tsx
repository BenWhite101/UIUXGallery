import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Standard page container: consistent gutters and a max width that still breathes on ultra-wide screens. */
export function Page({ children, className, wide }: { children: ReactNode; className?: string; wide?: boolean }) {
  return (
    <div className={cn('mx-auto w-full px-4 pt-8 pb-20 sm:px-6 lg:px-10', wide ? 'max-w-[1920px]' : 'max-w-[1600px]', className)}>
      {children}
    </div>
  )
}
