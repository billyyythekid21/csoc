// VITE_API_URL overrides. Otherwise dev talks to the local backend and
// production builds use /api, which vercel.json routes to the backend service.
export const API_BASE =
	import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
	(import.meta.env.DEV ? "http://localhost:8000" : "/api");
