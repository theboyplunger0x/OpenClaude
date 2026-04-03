# Coding Style

- Immutability: new objects, never mutate
- Files: 200-400 lines ideal, 800 max
- Functions: <50 lines
- No console.log in production
- No hardcoded secrets — env vars always
- Validate inputs only at boundaries (user input, external APIs)
- Handle errors explicitly, never swallow them
- Don't add features/refactors that weren't asked for
- Don't add docstrings/comments to code you didn't change
