<script lang="ts">
	import { applyAction, type SubmitFunction } from '$app/forms';
	import { invalidate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { isGameComplete, squareName, type BattleshipBoard } from '@zixial3/arcade-core';
	import { fade } from 'svelte/transition';
	import ActionForm from '#lib/components/ActionForm.svelte';
	import FleetBoard from '#lib/components/battleship/FleetBoard.svelte';
	import FleetStatus from '#lib/components/battleship/FleetStatus.svelte';
	import PlayerCard from '#lib/components/battleship/PlayerCard.svelte';
	import SquareLegend from '#lib/components/battleship/SquareLegend.svelte';
	import TargetBoard from '#lib/components/battleship/TargetBoard.svelte';
	import { describeStatus, opponentOf } from '#lib/battleship/status.js';
	import type { ShotResult } from '#lib/types.js';
	import type { PageProps } from './$types';

	/** How often to ask the server whether the opponent has moved. */
	const POLL_MS = 15_000;

	let { data, form }: PageProps = $props();

	let game = $derived(data.game);
	let seat = $derived(game.viewerSeat);
	let opponentSeat = $derived(seat === null ? null : opponentOf(seat));
	let myBoard = $derived(seat === null ? null : game.boards[seat]);
	let targetBoard = $derived(opponentSeat === null ? null : game.boards[opponentSeat]);

	let myTurn = $derived(game.status === 'active' && seat !== null && game.turn === seat);
	let finished = $derived(game.status === 'finished');

	// The same rule the server uses, run on what this player can see.
	let enemySunk = $derived(targetBoard ? isGameComplete(targetBoard) : false);
	let fleetLost = $derived(myBoard ? isGameComplete(myBoard) : false);

	let pending = $state<string | null>(null);
	let canFire = $derived(myTurn && pending === null);

	let lastIncoming = $derived.by(() => {
		const shot = myBoard?.shots.at(-1);
		return shot ? `${squareName(shot.x, shot.y)}, ${shot.hit ? 'hit' : 'miss'}` : null;
	});

	let headline = $derived.by(() => {
		if (game.status === 'waiting') {
			return seat === 0 ? 'Waiting for someone to join.' : 'This game needs a second player.';
		}
		if (finished) {
			if (seat === null) return `${game.players[game.winner ?? 0]?.username} won.`;
			return game.winner === seat ? 'You won.' : 'You lost.';
		}
		if (seat === null) return 'Game in progress.';
		return myTurn
			? 'Your turn: fire at the enemy board.'
			: `Waiting for ${game.players[game.turn ?? 0]?.username} to fire.`;
	});

	const describeShot = (who: string, shot: ShotResult) =>
		`${who} fired at ${shot.square}: ${shot.hit ? 'hit' : 'miss'}${shot.sunk ? `, ${shot.sunk} sunk` : ''}.`;

	/** The latest shot exchange, kept here (not in `form`) so focus stays on the board. */
	let lastShots = $state<{ shot: ShotResult; aiShot: ShotResult | null } | null>(null);
	let shotError = $state<string | null>(null);
	let errorMessage = $derived(shotError ?? (form && 'error' in form ? form.error : null));

	let announcement = $derived.by(() => {
		const parts: string[] = [];
		const latest =
			lastShots ?? (form && 'aiShot' in form ? { shot: null, aiShot: form.aiShot } : null);
		if (latest?.shot) parts.push(describeShot('You', latest.shot));
		if (latest?.aiShot) parts.push(describeShot('The computer', latest.aiShot));
		return [...parts, headline].join(' ');
	});

	const fire: SubmitFunction = ({ formData }) => {
		const [x, y] = String(formData.get('square')).split(',').map(Number);
		pending = squareName(x, y);
		shotError = null;
		return async ({ result }) => {
			if (result.type === 'success') {
				lastShots = result.data as { shot: ShotResult; aiShot: ShotResult | null };
				// Reload just the game. SvelteKit's default would also move focus
				// away from the board, which breaks keyboard play.
				await invalidate('app:game');
			} else if (result.type === 'failure') {
				shotError = String(result.data?.error ?? 'That shot did not go through.');
				await invalidate('app:game');
			} else {
				await applyAction(result);
			}
			pending = null;
		};
	};

	// Polling: while the other side is on the move, check every 15 seconds and
	// reload only the game data (not the whole page) when its version changes.
	let waitingOnOpponent = $derived(
		(game.status === 'waiting' && seat === 0) ||
			(game.status === 'active' && seat !== null && !myTurn)
	);

	async function checkForChanges() {
		if (document.hidden) return;
		const response = await fetch(resolve('/games/battleship/[id]/version', { id: game.id })).catch(
			() => null
		);
		if (!response?.ok) return;
		const { version } = await response.json();
		if (version !== game.version) await invalidate('app:game');
	}

	$effect(() => {
		if (!waitingOnOpponent) return;
		const timer = setInterval(checkForChanges, POLL_MS);
		// Coming back to the tab checks straight away instead of waiting for the next tick.
		document.addEventListener('visibilitychange', checkForChanges);
		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', checkForChanges);
		};
	});
</script>

<svelte:head>
	<title>Battleship: {describeStatus(game)} | The Arcade</title>
	<meta name="description" content="A game of Battleship in The Arcade." />
</svelte:head>

<h1 class="page-title">battleship</h1>

<div class="players">
	<PlayerCard
		player={game.players[seat ?? 0]}
		note={seat === null ? undefined : 'you'}
		active={game.status === 'active' && game.turn === (seat ?? 0)}
	/>
	<span class="vs" aria-hidden="true">vs</span>
	<PlayerCard
		player={game.players[opponentSeat ?? 1]}
		note={seat === null ? undefined : 'opponent'}
		active={game.status === 'active' && game.turn === (opponentSeat ?? 1)}
	/>
</div>

<div class="status" class:status--turn={myTurn} class:status--done={finished}>
	{#key headline}
		<p class="headline" in:fade={{ duration: 200 }}>{headline}</p>
	{/key}
	{#if finished && seat !== null}
		<p>
			{enemySunk
				? 'You sank every ship in their fleet.'
				: fleetLost
					? 'Your whole fleet was sunk.'
					: ''}
		</p>
	{:else if game.status === 'active' && lastIncoming}
		<p class="muted">Their last shot: {lastIncoming}.</p>
	{/if}
</div>

{#if errorMessage}
	<p class="form-error" role="alert">{errorMessage}</p>
{/if}

{#if game.status === 'waiting'}
	<div class="waiting">
		{#if seat === 0}
			<p>Share this page with a friend, or play the computer now.</p>
			<ActionForm action="?/challengeAi" label="challenge AI" busyLabel="starting…" />
		{:else if data.user}
			<ActionForm action="?/join" label="join this game" busyLabel="joining…" />
		{/if}
	</div>
{/if}

{#if finished}
	<!-- The game is over: both fleets are revealed and nothing can be clicked. -->
	<div class="boards">
		{#each [opponentSeat ?? 1, seat ?? 0] as boardSeat (boardSeat)}
			{@const board = game.boards[boardSeat] as BattleshipBoard}
			{@const owner =
				boardSeat === seat ? 'your fleet' : `${game.players[boardSeat]?.username}'s fleet`}
			<section aria-labelledby="board-{boardSeat}">
				<h2 id="board-{boardSeat}">{owner}</h2>
				<FleetBoard {board} label={owner} own={boardSeat === seat} />
				<FleetStatus {board} />
			</section>
		{/each}
	</div>
{:else if myBoard && targetBoard}
	<div class="boards">
		<section aria-labelledby="enemy-title">
			<h2 id="enemy-title">enemy waters</h2>
			<TargetBoard board={targetBoard} {canFire} {pending} onsubmit={fire} />
			<FleetStatus board={targetBoard} />
		</section>
		<section aria-labelledby="fleet-title">
			<h2 id="fleet-title">your fleet</h2>
			<FleetBoard board={myBoard} label="Your fleet" own />
			<FleetStatus board={myBoard} />
		</section>
	</div>
{/if}

<div class="footer">
	<SquareLegend />
	{#if waitingOnOpponent}
		<p class="muted">This page checks for your opponent's move every 15 seconds.</p>
	{/if}
	<p><a href={resolve('/games/battleship')}>All games</a></p>
</div>

<p class="visually-hidden" aria-live="polite">{announcement}</p>

<style>
	.players {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		margin-top: var(--space-4);
	}

	.vs {
		color: var(--color-muted);
	}

	.status {
		margin-top: var(--space-5);
		padding-left: var(--space-3);
		border-left: 3px solid var(--color-line);
	}

	.status--turn {
		border-left-color: var(--color-accent);
	}

	.status--done {
		border-left-color: var(--color-ink);
	}

	.headline {
		font-family: var(--font-serif);
		font-size: var(--step-2);
		font-weight: 300;
		line-height: 1.2;
	}

	.muted {
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.waiting {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin-top: var(--space-5);
	}

	.form-error {
		margin-top: var(--space-4);
	}

	.boards {
		display: grid;
		gap: var(--space-6);
		margin-top: var(--space-6);
	}

	@media (min-width: 64rem) {
		.boards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	h2 {
		margin-bottom: var(--space-3);
		font-size: var(--step-1);
	}

	.footer {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin-top: var(--space-6);
	}
</style>
