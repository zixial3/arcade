import { error } from '@sveltejs/kit';
import { apiRaw } from '#lib/server/api.js';
import type { RequestHandler } from './$types';

/** Serves a user's avatar through the SvelteKit server, so the browser never calls the API. */
export const GET: RequestHandler = async ({ params }) => {
	if (!/^[a-f\d]{24}$/i.test(params.id)) error(404, 'No such avatar');

	const response = await apiRaw(`/api/users/${params.id}/avatar`).catch(() => null);
	if (!response?.ok) error(response?.status === 404 ? 404 : 502, 'Avatar unavailable');

	return new Response(response.body, {
		headers: {
			'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=86400',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
