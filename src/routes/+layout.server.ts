import type { LayoutServerLoad } from './$types';

/** Every page knows who is logged in, for the navbar. */
export const load: LayoutServerLoad = ({ locals }) => ({ user: locals.user });
