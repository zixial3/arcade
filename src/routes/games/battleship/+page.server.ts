import { redirect } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import { attempt, createGame, joinGame, requireToken } from '#lib/server/games.js';
import { text } from '#lib/server/forms.js';
import type { GameLists } from '#lib/types.js';
import type { Actions, PageServerLoad } from './$types';

type ListsResult = { ok: true; lists: GameLists } | { ok: false; error: string };

export const load: PageServerLoad = ({ locals, depends }) => {
	depends('app:games');
	// Not awaited: the page shows a loading state while the list streams in.
	const lists: Promise<ListsResult> = api<GameLists>('/api/games', { token: locals.token }).then(
		(lists) => ({ ok: true, lists }),
		(error) => ({
			ok: false,
			error: error instanceof ApiError ? error.message : 'Something went wrong loading games.'
		})
	);
	return { lists };
};

export const actions: Actions = {
	create: async (event) => {
		const token = requireToken(event);
		const result = await attempt(() => createGame(token));
		if (!result.ok) return result.failure;
		redirect(303, `/games/battleship/${result.value.game.id}`);
	},

	join: async (event) => {
		const token = requireToken(event);
		const id = text(await event.request.formData(), 'gameId');
		const result = await attempt(() => joinGame(token, id, 'human'));
		if (!result.ok) return result.failure;
		redirect(303, `/games/battleship/${id}`);
	},

	challengeAi: async (event) => {
		const token = requireToken(event);
		const id = text(await event.request.formData(), 'gameId');
		const result = await attempt(() => joinGame(token, id, 'ai'));
		if (!result.ok) return result.failure;
		redirect(303, `/games/battleship/${id}`);
	}
};
