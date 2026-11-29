<script lang="ts">
	import { resolve } from '$app/paths';

	interface Props {
		userId: string | null;
		username: string;
		hasAvatar: boolean;
		isAi?: boolean;
	}

	let { userId, username, hasAvatar, isAi = false }: Props = $props();

	let initial = $derived(isAi ? 'AI' : username.charAt(0).toUpperCase());
</script>

<!-- Always 50×50. Decorative: the username is always shown next to it. -->
{#if hasAvatar && userId}
	<img
		class="avatar"
		src={resolve('/avatars/[id]', { id: userId })}
		width="50"
		height="50"
		alt=""
		loading="lazy"
	/>
{:else}
	<span class="avatar avatar--initial" class:avatar--ai={isAi} aria-hidden="true">{initial}</span>
{/if}

<style>
	.avatar {
		flex-shrink: 0;
		width: 50px;
		height: 50px;
		border: 1px solid var(--color-ink);
		object-fit: cover;
	}

	.avatar--initial {
		display: grid;
		place-items: center;
		background-color: var(--color-wash);
		color: var(--color-ink);
		font-family: var(--font-serif);
		font-size: var(--step-1);
		font-weight: 300;
	}

	.avatar--ai {
		background-color: var(--color-ink);
		color: var(--color-bg);
		font-family: var(--font-sans);
		font-size: var(--step--1);
		letter-spacing: 0.08em;
	}
</style>
