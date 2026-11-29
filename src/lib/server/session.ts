import type { Cookies } from '@sveltejs/kit';

export const SESSION_COOKIE = 'arcade_session';

/** The session token lives in an httpOnly cookie, out of reach of page scripts. */
export function setSessionCookie(cookies: Cookies, token: string, expiresAt: string) {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		expires: new Date(expiresAt)
	});
}

export function clearSessionCookie(cookies: Cookies) {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

/** Only follow redirects back into this site. */
export function safeRedirect(target: string | null, fallback: string) {
	return target && target.startsWith('/') && !target.startsWith('//') ? target : fallback;
}
