import { REALTIME_URL } from '#lib/server/api.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ realtimeUrl: REALTIME_URL });
