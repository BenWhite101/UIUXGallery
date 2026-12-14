/**
 * Minimal TSX/TS/CSS tokenizer for read-only code display.
 * It is intentionally small: it recognises comments, strings, template literals,
 * numbers, keywords, JSX tags/attributes, types and function calls. Good enough to
 * make code scannable without shipping a full highlighter to the client.
 */
export type TokenKind = 'keyword' | 'string' | 'comment' | 'number' | 'tag' | 'attr' | 'type' | 'fn' | 'punct' | 'plain'

export interface Token {
  kind: TokenKind
  text: string
}

const KEYWORDS = new Set(
  'import export from default const let var function return if else for while switch case break continue new typeof instanceof in of as interface type extends implements class this null undefined true false async await try catch finally throw void readonly keyof satisfies'.split(
    ' ',
  ),
)

const PATTERN = new RegExp(
  [
    String.raw`(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
    String.raw`(?<string>'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|` + '`(?:\\\\.|[^`\\\\])*`)',
    String.raw`(?<tag><\/?[A-Za-z][\w.]*)`,
    String.raw`(?<number>\b\d[\d_.]*(?:px|ms|rem|%|s)?\b)`,
    String.raw`(?<word>[A-Za-z_$][\w$-]*)`,
    String.raw`(?<punct>[{}()[\];,.<>/=+\-*!?:&|%]+)`,
  ].join('|'),
  'g',
)

export function tokenize(code: string): Token[] {
  const tokens: Token[] = []
  let last = 0
  let insideTag = false
  for (const match of code.matchAll(PATTERN)) {
    const index = match.index ?? 0
    if (index > last) tokens.push({ kind: 'plain', text: code.slice(last, index) })
    const text = match[0]
    const groups = match.groups ?? {}
    let kind: TokenKind = 'plain'
    if (groups.comment) kind = 'comment'
    else if (groups.string) kind = 'string'
    else if (groups.tag) {
      kind = 'tag'
      insideTag = !text.startsWith('</')
    } else if (groups.number) kind = 'number'
    else if (groups.word) {
      const next = code[index + text.length]
      if (KEYWORDS.has(text)) kind = 'keyword'
      else if (insideTag && next === '=') kind = 'attr'
      else if (next === '(') kind = 'fn'
      else if (/^[A-Z]/.test(text)) kind = 'type'
    } else if (groups.punct) {
      kind = 'punct'
      if (text.includes('>')) insideTag = false
    }
    tokens.push({ kind, text })
    last = index + text.length
  }
  if (last < code.length) tokens.push({ kind: 'plain', text: code.slice(last) })
  return tokens
}
