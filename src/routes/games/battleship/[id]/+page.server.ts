import { error, fail } from '@sveltejs/kit';
import { GAME_ID } from '#lib/battleship/status.js';
import { api, ApiError } from '#lib/server/api.js';
import { attempt, joinGame, requireToken } from '#lib/server/games.js';
import { text } from '#lib/server/forms.js';
import type { Game, ShotResult } from '#lib/types.js';
import type { Actions, PageServerLoad } from './$types';

type ErrorStatus = Parameters<typeof error>[0];

export const load: PageServerLoad = async ({ params, locals, depends }) => {
	// Polling and form actions re-run this load without reloading the page.
	depends('app:game');
	if (!GAME_ID.test(params.id)) error(404, 'That game does not exist.');

	try {
		const { game } = await api<{ game: Game }>(`/api/games/${params.id}`, { token: locals.token });
		return { game };
	} catch (cause) {
		if (cause instanceof ApiError) error(cause.status as ErrorStatus, cause.message);
		throw cause;
	}
};

export const actions: Actions = {
	shoot: async (event) => {
		const token = requireToken(event);
		const [x, y] = text(await event.request.formData(), 'square')
			.split(',')
			.map(Number);
		if (!Number.isInteger(x) || !Number.isInteger(y)) {
			return fail(400, { error: 'Pick a square on the enemy board.' });
		}

		const result = await attempt(() =>
			api<{ shot: ShotResult; aiShot: ShotResult | null }>(`/api/games/${event.params.id}/shots`, {
				method: 'POST',
				body: { x, y },
				token
			})
		);
		if (!result.ok) return result.failure;
		return { shot: result.value.shot, aiShot: result.value.aiShot };
	},

	join: async (event) => {
		const token = requireToken(event);
		const result = await attempt(() => joinGame(token, event.params.id, 'human'));
		if (!result.ok) return result.failure;
		return { joined: true };
	},

	challengeAi: async (event) => {
		const token = requireToken(event);
		const result = await attempt(() => joinGame(token, event.params.id, 'ai'));
		if (!result.ok) return result.failure;
		return { aiShot: result.value.aiShot };
	}
};
