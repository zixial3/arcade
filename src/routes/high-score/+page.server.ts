import { error } from '@sveltejs/kit';
import { api, ApiError } from '#lib/server/api.js';
import type { HighScore } from '#lib/types.js';
import type { PageServerLoad } from './$types';

type ErrorStatus = Parameters<typeof error>[0];

export const load: PageServerLoad = async () => {
	try {
		const { scores } = await api<{ scores: HighScore[] }>('/api/high-scores');
		return { scores };
	} catch (cause) {
		if (cause instanceof ApiError) error(cause.status as ErrorStatus, cause.message);
		throw cause;
	}
};
