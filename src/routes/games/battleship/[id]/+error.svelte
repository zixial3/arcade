<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	let redirectTo = $derived(encodeURIComponent(page.url.pathname));
</script>

<svelte:head>
	<title>Battleship | The Arcade | Zixiao Liu</title>
	<meta name="description" content="A game of Battleship in The Arcade." />
</svelte:head>

<h1 class="page-title">battleship</h1>

<div class="form-error" role="alert">
	<p>{page.error?.message ?? 'Something went wrong.'}</p>
</div>

<p class="next">
	{#if page.status === 401}
		<a href="{resolve('/login')}?redirectTo={redirectTo}">Log in</a> to see this game.
	{:else if page.status >= 500}
		<button class="button button--quiet" onclick={() => invalidateAll()}>try again</button>
	{/if}
	<a href={resolve('/games/battleship')}>Back to all games</a>
</p>

<style>
	.next {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-4);
		margin-top: var(--space-5);
	}
</style>
