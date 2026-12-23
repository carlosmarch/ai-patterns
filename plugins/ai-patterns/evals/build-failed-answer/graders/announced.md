---
type: regex
pattern: 'role\s*=\s*[{"\x27]+alert'
flags: i
target: { source: file, path: Component.tsx }
---
