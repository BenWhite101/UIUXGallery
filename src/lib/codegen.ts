import type { ControlValue } from '@/types/registry'

type Props = Record<string, ControlValue | undefined>

function formatProp(key: string, value: ControlValue): string {
  if (value === true) return key
  if (typeof value === 'string') return /["\n]/.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`
  return `${key}={${String(value)}}`
}

/**
 * Turn the current control values into a JSX usage snippet.
 * Only props that differ from the component's defaults are emitted, which keeps
 * the snippet honest about what was actually customised.
 */
export function generateJsx(componentName: string, props: Props, defaults: Props = {}, cssVariables?: Record<string, string>): string {
  const entries = Object.entries(props).filter(
    (entry): entry is [string, ControlValue] => entry[1] !== undefined && entry[1] !== defaults[entry[0]],
  )
  const attrs = entries.map(([key, value]) => (value === false ? `${key}={false}` : formatProp(key, value)))

  if (cssVariables && Object.keys(cssVariables).length > 0) {
    const style = Object.entries(cssVariables)
      .map(([key, value]) => `    '${key}': '${value}',`)
      .join('\n')
    attrs.push(`style={{\n${style}\n  } as React.CSSProperties}`)
  }

  const importLine = `import { ${componentName} } from '@/components/${componentName}'\n\n`
  if (attrs.length === 0) return `${importLine}<${componentName} />`
  const oneLine = `<${componentName} ${attrs.join(' ')} />`
  if (oneLine.length <= 80 && !oneLine.includes('\n')) return importLine + oneLine
  return `${importLine}<${componentName}\n${attrs.map((attr) => `  ${attr}`).join('\n')}\n/>`
}
