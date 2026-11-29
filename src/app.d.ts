import type { User } from '#lib/types.js';

// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		interface Locals {
			/** The logged-in user, or null. Set in hooks.server.ts. */
			user: User | null;
			/** The session token from the cookie, passed on to arcade-api. */
			token: string | null;
		}
	}
}

export {};
