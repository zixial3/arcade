<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import Avatar from '#lib/components/Avatar.svelte';
	import type { User } from '#lib/types.js';

	interface Props {
		user: User | null;
		currentPath: string;
	}

	let { user, currentPath }: Props = $props();

	let loggingOut = $state(false);
</script>

<div class="account">
	{#if user}
		<Avatar userId={user.id} username={user.username} hasAvatar={user.hasAvatar} />
		<div class="details">
			<span class="username">{user.username}</span>
			<form
				method="POST"
				action={resolve('/logout')}
				use:enhance={() => {
					loggingOut = true;
					return async ({ update }) => {
						await update();
						loggingOut = false;
					};
				}}
			>
				<button class="link-button" disabled={loggingOut}>
					{loggingOut ? 'logging out…' : 'log out'}
				</button>
			</form>
		</div>
	{:else}
		<a
			class="account-link"
			href={resolve('/login')}
			aria-current={currentPath === '/login' ? 'page' : undefined}>log in</a
		>
		<a
			class="account-link"
			href={resolve('/register')}
			aria-current={currentPath === '/register' ? 'page' : undefined}>register</a
		>
	{/if}
</div>

<style>
	.account {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.details {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}

	.username {
		font-family: var(--font-serif);
		font-size: var(--step-0);
		overflow-wrap: anywhere;
	}

	.link-button,
	.account-link {
		display: inline-flex;
		align-items: center;
		min-height: 2rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-ink);
		font-family: var(--font-serif);
		font-size: var(--step-0);
		font-weight: 300;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}

	.link-button:hover,
	.account-link:hover {
		color: var(--color-accent);
	}

	.account-link[aria-current='page'] {
		color: var(--color-accent);
	}

	.account-link {
		min-height: var(--tap-target);
	}

	@media (min-width: 48rem) {
		.account {
			flex-direction: row-reverse;
			text-align: right;
		}

		.account:not(:has(.details)) {
			flex-direction: column;
			align-items: flex-end;
			gap: 0;
		}
	}
</style>
