# Architecture & Component Rules
- **No monolithic files:** Never write all code in a single file. Keep every file under 150 lines.
- **Component-first:** Extract every distinct UI element, form, modal, or list item into its own reusable file inside `src/components/`.
- **Separation of concerns:** Keep UI rendering separate from business logic and API calls. Place data fetching and state logic in `src/hooks/` or `src/services/`.
- **Single responsibility:** One exported component per file. Name the file to match the component (e.g., `UserCard.tsx`).
