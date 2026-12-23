---
type: regex
pattern: 'aria-live\s*=\s*[{"\x27]+polite|role\s*=\s*[{"\x27]+status'
flags: i
target: { source: file, path: Component.tsx }
---
