---
type: regex
pattern: '<progress|role\s*=\s*[{"\x27]+progressbar'
flags: i
match: not_contains
target: { source: file, path: Component.tsx }
---
