import { json } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import type { RequestHandler } from './$types';

/**
 * Gets a socket ticket for the browser. The session token stays on this
 * server: the API sees it, signs a ticket that expires in seconds, and the
 * browser sends only that ticket as its first socket message. Logged-out
 * visitors get a spectator ticket.
 */
export const POST: RequestHandler = async ({ locals }) => {
	try {
		const { ticket } = await api<{ ticket: string }>('/api/socket-tickets', {
			method: 'POST',
			token: locals.token
		});
		return json({ ticket }, { headers: { 'Cache-Control': 'no-store' } });
	} catch (error) {
		if (error instanceof ApiError) return json({ error: error.message }, { status: error.status });
		throw error;
	}
};
