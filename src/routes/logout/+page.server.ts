import { redirect } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import { clearSessionCookie } from '#lib/server/session.js';
import type { Actions, PageServerLoad } from './$types';

// Logging out changes state, so it is a POST (the navbar's form); a plain visit just goes home.
export const load: PageServerLoad = () => redirect(303, '/');

export const actions: Actions = {
	default: async ({ locals, cookies }) => {
		if (locals.token) {
			try {
				// Deletes the session in the database, so the token stops working everywhere.
				await api('/api/auth/logout', { method: 'POST', token: locals.token });
			} catch (error) {
				if (!(error instanceof ApiError)) throw error;
			}
		}
		clearSessionCookie(cookies);
		redirect(303, '/');
	}
};
