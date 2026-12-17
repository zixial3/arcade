import { error } from '@sveltejs/kit';
import { api, ApiError, REALTIME_URL } from '#lib/server/api.js';
import { attempt, requireToken } from '#lib/server/games.js';
import type { RoomSummary } from '#lib/types.js';
import type { Actions, PageServerLoad } from './$types';

type ErrorStatus = Parameters<typeof error>[0];

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!/^[a-z0-9]{6}$/.test(params.id)) error(404, 'That room does not exist.');
	try {
		const { room } = await api<{ room: RoomSummary }>(`/api/rooms/${params.id}`);
		const isMember = room.players.some((player) => player.id === locals.user?.id);
		// The browser connects straight to the API's WebSocket; everything else stays on this server.
		return { room, isMember, realtimeUrl: REALTIME_URL };
	} catch (cause) {
		if (cause instanceof ApiError) error(cause.status as ErrorStatus, cause.message);
		throw cause;
	}
};

export const actions: Actions = {
	/** Takes a seat. The API answers 409 once the game has started. */
	join: async (event) => {
		const token = requireToken(event);
		const result = await attempt(() =>
			api(`/api/rooms/${event.params.id}/players`, { method: 'POST', body: {}, token })
		);
		if (!result.ok) return result.failure;
		return { joined: true };
	}
};
