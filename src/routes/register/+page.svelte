<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	let submitting = $state(false);
	let errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<svelte:head>
	<title>Register | The Arcade | Zixiao Liu</title>
	<meta name="description" content="Create an account to play Battleship in The Arcade." />
</svelte:head>

<h1 class="page-title">register</h1>
<p>
	Create an account to play Battleship. Already have one? <a href={resolve('/login')}>Log in</a>.
</p>

<form
	class="stack-form"
	method="POST"
	enctype="multipart/form-data"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	}}
>
	{#if form?.error && Object.keys(errors).length === 0}
		<p class="form-error" role="alert">{form.error}</p>
	{/if}

	<div class="field">
		<label for="username">username</label>
		<input
			id="username"
			name="username"
			autocomplete="username"
			required
			minlength="3"
			maxlength="20"
			pattern="[A-Za-z0-9_\-]+"
			aria-describedby="username-hint{errors.username ? ' username-error' : ''}"
			aria-invalid={errors.username ? 'true' : undefined}
			value={form?.values?.username ?? ''}
		/>
		<span id="username-hint" class="hint"
			>3–20 letters, numbers, _ or -. Shown to other players.</span
		>
		{#if errors.username}<span id="username-error" class="field-error">{errors.username}</span>{/if}
	</div>

	<div class="field">
		<label for="email">email</label>
		<input
			id="email"
			name="email"
			type="email"
			autocomplete="email"
			required
			aria-describedby={errors.email ? 'email-error' : undefined}
			aria-invalid={errors.email ? 'true' : undefined}
			value={form?.values?.email ?? ''}
		/>
		{#if errors.email}<span id="email-error" class="field-error">{errors.email}</span>{/if}
	</div>

	<div class="field">
		<label for="password">password</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete="new-password"
			required
			minlength="8"
			maxlength="72"
			aria-describedby="password-hint{errors.password ? ' password-error' : ''}"
			aria-invalid={errors.password ? 'true' : undefined}
		/>
		<span id="password-hint" class="hint">At least 8 characters.</span>
		{#if errors.password}<span id="password-error" class="field-error">{errors.password}</span>{/if}
	</div>

	<div class="field">
		<label for="avatar">picture <span class="hint">(optional)</span></label>
		<input
			id="avatar"
			name="avatar"
			type="file"
			accept="image/png,image/jpeg,image/webp,image/gif"
			aria-describedby="avatar-hint{errors.avatar ? ' avatar-error' : ''}"
			aria-invalid={errors.avatar ? 'true' : undefined}
		/>
		<span id="avatar-hint" class="hint">PNG, JPEG, WebP or GIF, up to 200 KB. Shown at 50×50.</span>
		{#if errors.avatar}<span id="avatar-error" class="field-error">{errors.avatar}</span>{/if}
	</div>

	<div>
		<button class="button" disabled={submitting}>
			{submitting ? 'creating account…' : 'create account'}
		</button>
	</div>
</form>
