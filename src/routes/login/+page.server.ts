import { fail, redirect } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import { text } from '#lib/server/forms.js';
import { safeRedirect, setSessionCookie } from '#lib/server/session.js';
import type { User } from '#lib/types.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user)
		redirect(303, safeRedirect(url.searchParams.get('redirectTo'), '/games/battleship'));
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const email = text(form, 'email');
		const password = String(form.get('password') ?? '');

		if (!email || !password) {
			return fail(400, { email, error: 'Enter your email and password.' });
		}

		try {
			const session = await api<{ token: string; expiresAt: string; user: User }>(
				'/api/auth/login',
				{ method: 'POST', body: { email, password } }
			);
			setSessionCookie(cookies, session.token, session.expiresAt);
		} catch (error) {
			if (error instanceof ApiError) return fail(error.status, { email, error: error.message });
			throw error;
		}

		redirect(303, safeRedirect(url.searchParams.get('redirectTo'), '/games/battleship'));
	}
};
