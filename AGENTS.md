<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep existing campus prototype modules in their client provider and isolate Cloud administration under `/admin`; this preserves student and lab assistant flows while adding persistent admin records.
- Protect admin server functions with authenticated role and enabled-account checks, with roles stored separately; route guards alone cannot secure private records.
- Use public `/equipment/$assetId` QR pages for Cloud inventory and keep existing `/assets/$assetId` URLs unchanged; each module retains its own data source.
- Handle recovery and invitation sessions on public `/reset-password`, and defer auth-callback query reads until the auth lock releases; this prevents password-reset redirects and deadlocks.
- Student home reads only public Cloud inventory summaries; operational complaint and repair totals stay in the protected admin workspace to preserve the existing data and access boundaries.
- Dashboard category links encode optional status filters in the existing list URLs, so navigation, refresh and browser history retain the selected category.
