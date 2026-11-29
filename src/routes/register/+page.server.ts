import { fail, redirect } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import { fieldErrors, text } from '#lib/server/forms.js';
import { setSessionCookie } from '#lib/server/session.js';
import type { User } from '#lib/types.js';
import type { Actions, PageServerLoad } from './$types';

const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_AVATAR_BYTES = 200 * 1024;

export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) redirect(303, '/games/battleship');
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await request.formData();
		const email = text(form, 'email');
		const username = text(form, 'username');
		const password = String(form.get('password') ?? '');
		const values = { email, username };

		// Optional avatar: checked here, then sent to the API as base64.
		const file = form.get('avatar');
		let avatar: { contentType: string; data: string } | undefined;
		if (file instanceof File && file.size > 0) {
			if (!AVATAR_TYPES.includes(file.type)) {
				return fail(400, { values, errors: { avatar: 'Use a PNG, JPEG, WebP or GIF image.' } });
			}
			if (file.size > MAX_AVATAR_BYTES) {
				return fail(400, { values, errors: { avatar: 'Images must be 200 KB or smaller.' } });
			}
			avatar = {
				contentType: file.type,
				data: Buffer.from(await file.arrayBuffer()).toString('base64')
			};
		}

		try {
			await api<{ user: User }>('/api/auth/signup', {
				method: 'POST',
				body: { email, username, password, ...(avatar && { avatar }) }
			});
			const session = await api<{ token: string; expiresAt: string }>('/api/auth/login', {
				method: 'POST',
				body: { email, password }
			});
			setSessionCookie(cookies, session.token, session.expiresAt);
		} catch (error) {
			if (error instanceof ApiError) {
				return fail(error.status, {
					values,
					error: error.message,
					errors: fieldErrors(error.issues)
				});
			}
			throw error;
		}

		redirect(303, '/games/battleship');
	}
};
