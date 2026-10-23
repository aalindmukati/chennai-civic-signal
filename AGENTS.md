<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Surround 360 architecture
- Keep the civic issue model, simulated Chennai seed data, and browser-local persistence helpers centralized in `src/lib/civic-data.ts` so every route shares consistent demo records and metrics.
- Use one shared visual shell in `src/components/civic.tsx` and separate TanStack route files for each user-facing page, preserving the citizen and explicitly simulated admin workflows without backend claims.
