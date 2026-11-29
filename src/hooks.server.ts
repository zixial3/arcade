import type { Handle } from '@sveltejs/kit/hooks';
import { api, ApiError } from '#lib/server/api.js';
import { clearSessionCookie, SESSION_COOKIE } from '#lib/server/session.js';
import type { User } from '#lib/types.js';

/** Works out who is logged in from the session cookie, once per request. */
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;
	event.locals.token = null;

	const token = event.cookies.get(SESSION_COOKIE);
	if (token && !event.url.pathname.startsWith('/avatars/')) {
		try {
			const { user } = await api<{ user: User }>('/api/auth/me', { token });
			event.locals.user = user;
			event.locals.token = token;
		} catch (error) {
			// An expired or logged-out session: forget the cookie. If the API is
			// just unreachable, keep it and treat this one request as logged out.
			if (error instanceof ApiError && error.status === 401) clearSessionCookie(event.cookies);
		}
	}

	return resolve(event);
};
