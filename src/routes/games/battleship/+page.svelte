<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ActionForm from '#lib/components/ActionForm.svelte';
	import GameList from '#lib/components/battleship/GameList.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Battleship | The Arcade | Zixiao Liu</title>
	<meta name="description" content="Two-player Battleship: start a game or join one." />
</svelte:head>

<h1 class="page-title">battleship</h1>
<p>Sink the other fleet before it sinks yours. Start a game, or join one that's waiting.</p>

<div class="intro-actions">
	{#if data.user}
		<ActionForm action="?/create" label="new game" busyLabel="creating…" />
	{:else}
		<p>
			<a href={resolve('/login')}>Log in</a> or <a href={resolve('/register')}>register</a> to play. Anyone
			can watch a finished game.
		</p>
	{/if}
</div>

{#if form?.error}
	<p class="form-error" role="alert">{form.error}</p>
{/if}

{#await data.lists}
	<div class="loading" role="status">
		<span class="spinner" aria-hidden="true"></span>
		Loading games…
	</div>
{:then result}
	{#if !result.ok}
		<div class="form-error" role="alert">
			<p>Couldn't load the games: {result.error}</p>
			<button class="button button--quiet" onclick={() => invalidate('app:games')}>try again</button
			>
		</div>
	{:else}
		{#if data.user}
			<section aria-labelledby="mine-title">
				<h2 id="mine-title">your games</h2>
				<GameList games={result.lists.mine} empty="You're not in any games yet. Start one above.">
					{#snippet actions(game)}
						{#if game.status === 'waiting' && game.viewerSeat === 0}
							<ActionForm
								action="?/challengeAi"
								label="challenge AI"
								busyLabel="starting…"
								fields={{ gameId: game.id }}
								quiet
							/>
						{/if}
					{/snippet}
				</GameList>
			</section>
		{/if}

		<section aria-labelledby="open-title">
			<h2 id="open-title">open games</h2>
			<GameList games={result.lists.open} empty="No one is waiting for an opponent right now.">
				{#snippet actions(game)}
					{#if data.user}
						<ActionForm
							action="?/join"
							label="join"
							busyLabel="joining…"
							fields={{ gameId: game.id }}
						/>
					{/if}
				{/snippet}
			</GameList>
		</section>

		<section aria-labelledby="finished-title">
			<h2 id="finished-title">recent results</h2>
			<GameList games={result.lists.finished} empty="No games have finished yet." />
		</section>
	{/if}
{/await}

<style>
	.intro-actions {
		margin-block: var(--space-5);
	}

	section {
		margin-top: var(--space-6);
	}

	h2 {
		margin-bottom: var(--space-3);
		font-size: var(--step-1);
	}

	.loading {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin-top: var(--space-6);
		color: var(--color-muted);
	}

	.spinner {
		width: 1rem;
		height: 1rem;
		border: 2px solid var(--color-accent);
		border-top-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	.form-error :global(.button) {
		margin-top: var(--space-2);
	}

	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
</style>
