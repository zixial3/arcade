import { API_URL } from '$app/env/private';

/** Where browsers open their WebSocket: the API itself, at /ws (ws:// or wss://). */
export const REALTIME_URL = `${API_URL.replace(/^http/, 'ws')}/ws`;

/**
 * The only way the app talks to arcade-api over HTTP. It runs on the SvelteKit server,
 * so the browser never sees the API's address or the session token.
 */

export interface FieldIssue {
	field: string;
	message: string;
}

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly issues: FieldIssue[] = []
	) {
		super(message);
	}
}

interface Options {
	method?: 'GET' | 'POST';
	body?: unknown;
	/** Session token from the user's cookie. */
	token?: string | null;
}

export async function api<T>(path: string, { method = 'GET', body, token }: Options = {}) {
	const headers: Record<string, string> = { Accept: 'application/json' };
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	if (token) headers.Authorization = `Bearer ${token}`;

	let response: Response;
	try {
		response = await fetch(`${API_URL}${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new ApiError(
			503,
			'The game server is not responding. It may be waking up; try again in a minute.'
		);
	}

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new ApiError(
			response.status,
			data?.error ?? `The game server answered ${response.status}.`,
			data?.issues ?? []
		);
	}
	return data as T;
}

/** Fetches a raw (non-JSON) response, e.g. an avatar image. */
export function apiRaw(path: string) {
	return fetch(`${API_URL}${path}`);
}
