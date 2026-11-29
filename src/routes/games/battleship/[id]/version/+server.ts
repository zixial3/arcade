import { json } from '@sveltejs/kit';
import { GAME_ID } from '#lib/battleship/status.js';
import { api, ApiError } from '#lib/server/api.js';
import type { Game } from '#lib/types.js';
import type { RequestHandler } from './$types';

/**
 * Polled every 15 seconds while a player waits for their opponent. Returns
 * only the game's version, so the page can tell whether anything changed
 * before reloading the whole game.
 */
export const GET: RequestHandler = async ({ params, locals }) => {
	if (!GAME_ID.test(params.id)) return json({ error: 'Not found' }, { status: 404 });
	try {
		const { game } = await api<{ game: Game }>(`/api/games/${params.id}`, { token: locals.token });
		return json(
			{ version: game.version, status: game.status },
			{ headers: { 'Cache-Control': 'no-store' } }
		);
	} catch (error) {
		if (error instanceof ApiError) return json({ error: error.message }, { status: error.status });
		throw error;
	}
};
