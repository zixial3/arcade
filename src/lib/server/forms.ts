import type { FieldIssue } from './api.js';

/** Reads a text field from a submitted form. */
export const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim();

/** Turns the API's validation issues into `{ field: message }` for the form. */
export function fieldErrors(issues: FieldIssue[]) {
	const errors: Record<string, string> = {};
	for (const { field, message } of issues) {
		const name = field.split('.')[0] || 'form';
		errors[name] ??= message;
	}
	return errors;
}
