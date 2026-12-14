import { useMemo } from 'react'
import { Check, Copy } from 'lucide-react'
import { tokenize } from '@/lib/highlight'
import { cn } from '@/lib/cn'
import { useCopy } from '@/hooks/useCopy'
import { usePreferences } from '@/providers/PreferencesProvider'

interface CodeBlockProps {
  code: string
  filename?: string
  language?: string
  className?: string
  maxHeight?: number
  showLineNumbers?: boolean
}

export function CodeBlock({ code, filename, language = 'tsx', className, maxHeight, showLineNumbers = true }: CodeBlockProps) {
  const { copied, copy } = useCopy()
  const { preferences } = usePreferences()
  const lines = useMemo(() => {
    // Tokenize once, then split tokens across lines to render line numbers.
    const result: { kind: string; text: string }[][] = [[]]
    for (const token of tokenize(code.replace(/\s+$/, ''))) {
      const parts = token.text.split('\n')
      parts.forEach((part, i) => {
        if (i > 0) result.push([])
        if (part) result[result.length - 1]!.push({ kind: token.kind, text: part })
      })
    }
    return result
  }, [code])

  return (
    <div className={cn('group relative overflow-hidden rounded-lg border border-border bg-[var(--code-bg)]', className)}>
      <div className="flex h-10 items-center justify-between border-b border-border pr-1.5 pl-3.5">
        <span className="truncate font-mono text-xs text-muted">{filename ?? language}</span>
        <button
          type="button"
          onClick={() => void copy(code)}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          aria-label={copied ? 'Copied to clipboard' : 'Copy code'}
        >
          {copied ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre
        className={cn(
          'scrollbar-thin overflow-auto py-3 text-[12.5px] leading-[1.7]',
          preferences.codeWrap === 'wrap' && 'whitespace-pre-wrap break-words',
        )}
        style={maxHeight ? { maxHeight } : undefined}
        tabIndex={0}
        aria-label={filename ? `Source of ${filename}` : 'Code sample'}
      >
        <code className="grid min-w-max">
          {lines.map((line, index) => (
            <span key={index} className="flex px-3.5 hover:bg-surface-2/60">
              {showLineNumbers && (
                <span aria-hidden className="mr-4 inline-block w-6 shrink-0 text-right text-subtle/70 select-none">
                  {index + 1}
                </span>
              )}
              <span>
                {line.length === 0 ? ' ' : line.map((token, i) => (
                  <span key={i} className={token.kind === 'plain' ? undefined : `tok-${token.kind}`}>
                    {token.text}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
