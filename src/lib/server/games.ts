import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { GAME_ID } from '#lib/battleship/status.js';
import type { Game, ShotResult } from '#lib/types.js';
import { api, ApiError } from './api.js';

/** Sends logged-out visitors to the login page, then back here. */
export function requireToken({ locals, url }: Pick<RequestEvent, 'locals' | 'url'>) {
	if (!locals.token) redirect(303, `/login?redirectTo=${encodeURIComponent(url.pathname)}`);
	return locals.token;
}

/** Runs an API call for a form action; API errors become a form error instead of a crash. */
export async function attempt<T>(call: () => Promise<T>) {
	try {
		return { ok: true as const, value: await call() };
	} catch (error) {
		if (error instanceof ApiError) {
			return { ok: false as const, failure: fail(error.status, { error: error.message }) };
		}
		throw error;
	}
}

export function createGame(token: string) {
	return api<{ game: Game }>('/api/games', { method: 'POST', body: {}, token });
}

export function joinGame(token: string, id: string, type: 'human' | 'ai') {
	if (!GAME_ID.test(id)) throw new ApiError(400, 'That is not a valid game.');
	return api<{ game: Game; aiShot: ShotResult | null }>(`/api/games/${id}/players`, {
		method: 'POST',
		body: { type },
		token
	});
}
