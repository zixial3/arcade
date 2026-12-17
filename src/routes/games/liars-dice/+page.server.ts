import { fail, redirect } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import { text } from '#lib/server/forms.js';
import { attempt, requireToken } from '#lib/server/games.js';
import type { RoomSummary } from '#lib/types.js';
import type { Actions, PageServerLoad } from './$types';

type RoomsResult = { ok: true; rooms: RoomSummary[] } | { ok: false; error: string };

export const load: PageServerLoad = () => {
	// Streamed: the page shows a loading state while the list arrives.
	const rooms: Promise<RoomsResult> = api<{ rooms: RoomSummary[] }>('/api/rooms').then(
		({ rooms }) => ({ ok: true, rooms }),
		(error) => ({
			ok: false,
			error: error instanceof ApiError ? error.message : 'Something went wrong loading rooms.'
		})
	);
	return { rooms };
};

export const actions: Actions = {
	create: async (event) => {
		const token = requireToken(event);
		const result = await attempt(() =>
			api<{ room: RoomSummary }>('/api/rooms', { method: 'POST', body: {}, token })
		);
		if (!result.ok) return result.failure;
		redirect(303, `/games/liars-dice/${result.value.room.id}`);
	},

	/** Join by typing a code (or pasting a whole link). */
	join: async (event) => {
		const token = requireToken(event);
		const raw = text(await event.request.formData(), 'code').toLowerCase();
		const code = raw.split('/').filter(Boolean).at(-1) ?? '';
		if (!/^[a-z0-9]{6}$/.test(code)) {
			return fail(400, { code: raw, error: 'Room codes are six letters and numbers.' });
		}
		const result = await attempt(() =>
			api(`/api/rooms/${code}/players`, { method: 'POST', body: {}, token })
		);
		if (!result.ok) return result.failure;
		redirect(303, `/games/liars-dice/${code}`);
	}
};
