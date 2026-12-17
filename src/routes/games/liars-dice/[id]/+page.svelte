<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Bid, RoomView, ServerMessage } from '@zixial3/arcade-core';
	import { onMount, untrack } from 'svelte';
	import ConnectionStatus from '#lib/components/ConnectionStatus.svelte';
	import BidForm from '#lib/components/dice/BidForm.svelte';
	import Die from '#lib/components/dice/Die.svelte';
	import PlayerList from '#lib/components/dice/PlayerList.svelte';
	import RevealPanel from '#lib/components/dice/RevealPanel.svelte';
	import { describeBid, nameOf, sentence } from '#lib/dice/words.js';
	import { RealtimeClient } from '#lib/realtime/client.svelte.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const roomId = page.params.id ?? '';

	/** The latest state the server sent. The server decides everything; this page only shows it. */
	let room = $state<RoomView | null>(null);
	let socketError = $state<string | null>(null);
	let announcement = $state('');
	let now = $state(Date.now());
	let joining = $state(false);

	// The socket address never changes while the page is open.
	const client = new RealtimeClient(
		untrack(() => data.realtimeUrl),
		{
			onReady: () => client.send({ type: 'room:join', payload: { roomId } }),
			onMessage: handle
		}
	);

	function handle(message: ServerMessage) {
		if (message.type === 'error') {
			socketError = message.payload.message;
		} else if (message.type === 'room:state') {
			announce(room, message.payload);
			room = message.payload;
			socketError = null;
		}
	}

	/** Turns each change into one sentence for screen readers. */
	function announce(before: RoomView | null, after: RoomView) {
		if (!before) return;
		const parts: string[] = [];
		if (after.round > before.round && after.lastReveal) {
			const r = after.lastReveal;
			parts.push(
				sentence(
					`${nameOf(after, r.challengerId)} called liar. There were ${r.actual}; ${nameOf(after, r.loserId)} lost a die.`
				)
			);
		} else if (after.bids.length > before.bids.length) {
			const last = after.bids[after.bids.length - 1];
			parts.push(sentence(`${nameOf(after, last.playerId)} bid ${describeBid(last.bid)}.`));
		}
		if (after.status === 'playing' && before.status === 'lobby')
			parts.push('The game has started.');
		if (after.winnerId && !before.winnerId) {
			parts.push(sentence(`${nameOf(after, after.winnerId)} won the game.`));
		} else if (after.turnId && after.turnId === after.you?.id && before.turnId !== after.turnId) {
			parts.push('Your turn.');
		}
		if (parts.length) announcement = parts.join(' ');
	}

	onMount(() => {
		client.start();
		const tick = setInterval(() => (now = Date.now()), 1000);
		return () => {
			clearInterval(tick);
			client.stop();
		};
	});

	let isPlayer = $derived(room?.you !== null && room?.you !== undefined);
	let myTurn = $derived(room?.status === 'playing' && room.turnId === room.you?.id);
	let currentBid = $derived(room?.bids.at(-1) ?? null);
	let connectedCount = $derived(room?.players.filter((p) => p.connected).length ?? 0);
	let canStart = $derived(
		room?.status === 'lobby' && isPlayer && connectedCount >= room.minPlayers
	);
	let secondsLeft = $derived(
		room?.waitingFor
			? Math.max(0, Math.ceil((Date.parse(room.waitingFor.deadline) - now) / 1000))
			: 0
	);
	let shareUrl = $derived(`${page.url.origin}${page.url.pathname}`);
	let copied = $state(false);

	function bid(value: Bid) {
		client.send({ type: 'game:bid', payload: { roomId, bid: value } });
	}

	function challenge() {
		client.send({ type: 'game:challenge', payload: { roomId } });
	}

	async function copyLink() {
		await navigator.clipboard.writeText(shareUrl);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<svelte:head>
	<title>Liar's Dice room {roomId} | The Arcade</title>
	<meta name="description" content="A live game of Liar's Dice." />
</svelte:head>

<div class="title-row">
	<h1 class="page-title">liar's dice</h1>
	<ConnectionStatus status={client.status} />
</div>

<p class="room-code">
	room <strong>{roomId}</strong>
	<button class="link-button" type="button" onclick={copyLink}>
		{copied ? 'link copied' : 'copy invite link'}
	</button>
</p>

{#if socketError}
	<p class="form-error" role="alert">{socketError}</p>
{/if}
{#if form && 'error' in form && form.error}
	<p class="form-error" role="alert">{form.error}</p>
{/if}

{#if !room}
	<p class="muted" role="status">Joining the room…</p>
{:else}
	{#if !isPlayer}
		<div class="notice">
			{#if room.status === 'lobby' && data.user && !data.isMember}
				<p>You're watching. Take a seat to play.</p>
				<form
					method="POST"
					action="?/join"
					use:enhance={() => {
						joining = true;
						return async ({ result, update }) => {
							await update();
							joining = false;
							if (result.type === 'success')
								client.send({ type: 'room:join', payload: { roomId } });
						};
					}}
				>
					<button class="button" disabled={joining}
						>{joining ? 'joining…' : 'join this room'}</button
					>
				</form>
			{:else if room.status === 'lobby' && !data.user}
				<p>
					You're watching. <a href="{resolve('/login')}?redirectTo={page.url.pathname}">Log in</a> to
					take a seat.
				</p>
			{:else}
				<p>You're watching this game. Nobody's dice are shown until a challenge reveals them.</p>
			{/if}
		</div>
	{/if}

	<section aria-labelledby="players-title">
		<h2 id="players-title">
			players <span class="muted">({room.players.length}/{room.maxPlayers})</span>
		</h2>
		<PlayerList {room} />
	</section>

	{#if room.status === 'lobby'}
		<section class="lobby" aria-labelledby="lobby-title">
			<h2 id="lobby-title">waiting to start</h2>
			<p>
				{connectedCount} of at least {room.minPlayers} players are here. Share the link; any player can
				start once enough are online.
			</p>
			{#if isPlayer}
				<div class="actions">
					<button
						class="button"
						disabled={!canStart}
						onclick={() => client.send({ type: 'game:start', payload: { roomId } })}
					>
						start game
					</button>
					<button
						class="button button--quiet"
						onclick={() => client.send({ type: 'room:leave', payload: { roomId } })}
					>
						leave room
					</button>
				</div>
			{/if}
		</section>
	{:else}
		{#if room.waitingFor}
			<p class="waiting" role="status">
				Waiting for {nameOf(room, room.waitingFor.playerId)} to reconnect: they forfeit in {secondsLeft}s.
			</p>
		{/if}

		{#if room.winnerId}
			<p class="winner">
				{room.winnerId === room.you?.id ? 'You won!' : `${nameOf(room, room.winnerId)} won.`}
			</p>
		{:else}
			<section class="table" aria-labelledby="table-title">
				<h2 id="table-title">round {room.round}</h2>
				<p>
					{room.totalDice} dice on the table.
					{currentBid
						? sentence(`${nameOf(room, currentBid.playerId)} bid ${describeBid(currentBid.bid)}.`)
						: 'No bids yet this round.'}
					{myTurn ? 'Your turn.' : sentence(`${nameOf(room, room.turnId)}'s turn.`)}
				</p>

				{#if room.you}
					<div class="hand">
						<span class="hand-label">your dice</span>
						<div class="hand-dice" role="list" aria-label="Your dice">
							{#each room.you.dice as face, index (`${room.round}-${index}`)}
								<span role="listitem"><Die {face} size="large" /></span>
							{/each}
						</div>
					</div>
				{/if}

				{#if myTurn}
					{#key `${room.round}-${room.bids.length}`}
						<BidForm
							current={currentBid?.bid ?? null}
							totalDice={room.totalDice}
							onbid={bid}
							onchallenge={challenge}
						/>
					{/key}
				{/if}

				{#if room.bids.length}
					<ol class="bids" aria-label="Bids this round">
						{#each room.bids as record, index (index)}
							<li>{nameOf(room, record.playerId)}: {describeBid(record.bid)}</li>
						{/each}
					</ol>
				{/if}
			</section>
		{/if}

		{#if room.lastReveal}
			<RevealPanel {room} reveal={room.lastReveal} />
		{/if}

		{#if room.status === 'finished'}
			<p><a href={resolve('/games/liars-dice')}>Back to all rooms</a></p>
		{/if}
	{/if}
{/if}

<p class="visually-hidden" aria-live="polite">{announcement}</p>

<style>
	.title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-3);
	}

	.room-code {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		margin-bottom: var(--space-4);
	}

	.room-code strong {
		font-family: var(--font-serif);
		font-size: var(--step-1);
		letter-spacing: 0.08em;
	}

	.link-button {
		min-height: var(--tap-target);
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-ink);
		text-decoration: underline;
		cursor: pointer;
	}

	.link-button:hover {
		color: var(--color-accent);
	}

	section {
		margin-top: var(--space-5);
	}

	h2 {
		margin-bottom: var(--space-3);
		font-size: var(--step-1);
	}

	.notice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3);
		border-left: 3px solid var(--color-line);
	}

	.lobby .actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-top: var(--space-3);
	}

	.waiting {
		margin-top: var(--space-4);
		padding: var(--space-2) var(--space-3);
		border-left: 3px solid var(--color-accent);
		background-color: var(--color-accent-wash);
	}

	.winner {
		margin-top: var(--space-5);
		font-family: var(--font-serif);
		font-size: var(--step-2);
		font-weight: 300;
	}

	.table {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.table h2 {
		margin-bottom: 0;
	}

	.hand {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.hand-label {
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.hand-dice {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.hand-dice > span {
		display: flex;
	}

	.bids {
		padding-left: var(--space-5);
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.muted {
		color: var(--color-muted);
	}
</style>
