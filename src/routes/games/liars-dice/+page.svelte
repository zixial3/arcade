<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { MIN_PLAYERS } from '@zixial3/arcade-core';
	import ActionForm from '#lib/components/ActionForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let joining = $state(false);
</script>

<svelte:head>
	<title>Liar's Dice | The Arcade | Zixiao Liu</title>
	<meta name="description" content="Live Liar's Dice for three to six players." />
</svelte:head>

<h1 class="page-title">liar's dice</h1>
<p>
	Everyone rolls in secret, then bids on how many of a face are on the whole table. Ones are wild.
	Call a bid a lie, and whoever was wrong loses a die.
</p>

{#if data.user}
	<div class="start">
		<ActionForm action="?/create" label="new room" busyLabel="creating…" />
		<form
			class="join"
			method="POST"
			action="?/join"
			use:enhance={() => {
				joining = true;
				return async ({ update }) => {
					await update({ reset: false });
					joining = false;
				};
			}}
		>
			<label for="code">room code</label>
			<input
				id="code"
				name="code"
				autocomplete="off"
				required
				value={form && 'code' in form ? form.code : ''}
			/>
			<button class="button button--quiet" disabled={joining}
				>{joining ? 'joining…' : 'join'}</button
			>
		</form>
	</div>
{:else}
	<p class="start">
		<a href="{resolve('/login')}?redirectTo=/games/liars-dice">Log in</a> or
		<a href={resolve('/register')}>register</a> to play. Anyone can watch a room.
	</p>
{/if}

{#if form?.error}
	<p class="form-error" role="alert">{form.error}</p>
{/if}

<section aria-labelledby="open-title">
	<h2 id="open-title">rooms waiting for players</h2>
	{#await data.rooms}
		<p class="muted" role="status">Loading rooms…</p>
	{:then result}
		{#if !result.ok}
			<div class="form-error" role="alert">
				<p>Couldn't load rooms: {result.error}</p>
				<button class="button button--quiet" onclick={() => invalidateAll()}>try again</button>
			</div>
		{:else if result.rooms.length === 0}
			<p class="muted">No rooms are open. Start one and share the link.</p>
		{:else}
			<ul class="rooms">
				{#each result.rooms as room (room.id)}
					<li>
						<a href={resolve('/games/liars-dice/[id]', { id: room.id })}>room {room.id}</a>
						<span class="muted">
							{room.players.map((p) => p.username).join(', ')} · {room.players
								.length}/{room.maxPlayers}
							(needs {MIN_PLAYERS})
						</span>
					</li>
				{/each}
			</ul>
		{/if}
	{/await}
</section>

<style>
	.start {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--space-4);
		margin-block: var(--space-5);
	}

	.join {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	.join label {
		font-family: var(--font-serif);
		font-size: var(--step-1);
		font-weight: 300;
	}

	.join input {
		width: 8rem;
		min-height: var(--tap-target);
		padding: 0 var(--space-2);
		border: 1px solid var(--color-muted);
		text-transform: lowercase;
	}

	section {
		margin-top: var(--space-6);
	}

	h2 {
		margin-bottom: var(--space-3);
		font-size: var(--step-1);
	}

	.rooms {
		list-style: none;
	}

	.rooms li {
		display: flex;
		flex-direction: column;
		padding-block: var(--space-2);
		border-top: 1px solid var(--color-line);
	}

	.rooms a {
		font-family: var(--font-serif);
		font-size: var(--step-1);
	}

	.muted {
		color: var(--color-muted);
	}
</style>
