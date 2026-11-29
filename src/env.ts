import { defineEnvVars } from '@sveltejs/kit/env';

/** Server-only settings, read when the app starts. Available from `$app/env/private`. */
export const variables = defineEnvVars({
	API_URL: {
		description: 'Base URL of arcade-api, e.g. https://arcade-api.onrender.com',
		schema: (value) => (value || 'http://localhost:3000').replace(/\/$/, '')
	}
});
