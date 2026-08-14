// The landing page is auth-aware: it renders "Log in / Create account" for
// guests and "@username" for signed-in users (see +page.server.ts and
// +page.svelte). Because the rendered output depends on the current session,
// it must be server-rendered on every request.
//
// Prerendering would freeze `data.user` as null at build time and show the
// guest UI to everyone, even authenticated visitors.
export const prerender = false;
