---
type: regex
pattern: 'aria-expanded|<select|role\s*=\s*[{"\x27]+radiogroup|type\s*=\s*[{"\x27]+radio'
flags: i
target: { source: file, path: Component.tsx }
---
