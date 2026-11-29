<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	let submitting = $state(false);
</script>

<svelte:head>
	<title>Log in | The Arcade | Zixiao Liu</title>
	<meta name="description" content="Log in to play Battleship in The Arcade." />
</svelte:head>

<h1 class="page-title">log in</h1>
<p>Log in to play Battleship. No account yet? <a href={resolve('/register')}>Register</a>.</p>

<form
	class="stack-form"
	method="POST"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update();
			submitting = false;
		};
	}}
>
	{#if form?.error}
		<p class="form-error" role="alert">{form.error}</p>
	{/if}

	<div class="field">
		<label for="email">email</label>
		<input
			id="email"
			name="email"
			type="email"
			autocomplete="email"
			required
			value={form?.email ?? ''}
		/>
	</div>

	<div class="field">
		<label for="password">password</label>
		<input id="password" name="password" type="password" autocomplete="current-password" required />
	</div>

	<div>
		<button class="button" disabled={submitting}>{submitting ? 'logging in…' : 'log in'}</button>
	</div>
</form>
