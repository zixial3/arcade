<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { isValidShot, type BattleshipBoard } from '@zixial3/arcade-core';
	import { describeBoard, squareLabel } from '#lib/battleship/squares.js';
	import BoardFrame from './BoardFrame.svelte';
	import SquareIcon from './SquareIcon.svelte';

	interface Props {
		/** The opponent's board, with their unsunk ships already hidden by the server. */
		board: BattleshipBoard;
		/** True when it's your turn and no shot is on its way. */
		canFire: boolean;
		/** Square being fired at right now, e.g. "B7". */
		pending: string | null;
		/** Handles the shot's form submission (lives in the page). */
		onsubmit: SubmitFunction;
	}

	let { board, canFire, pending, onsubmit }: Props = $props();

	let squares = $derived(describeBoard(board));
	let grid: HTMLDivElement;

	// One tab stop for the whole board; arrow keys move between squares.
	let active = $state(0);

	function moveFocus(event: KeyboardEvent) {
		const x = active % 10;
		const y = Math.floor(active / 10);
		const moves: Record<string, number> = {
			ArrowRight: y * 10 + Math.min(9, x + 1),
			ArrowLeft: y * 10 + Math.max(0, x - 1),
			ArrowDown: Math.min(9, y + 1) * 10 + x,
			ArrowUp: Math.max(0, y - 1) * 10 + x,
			Home: y * 10,
			End: y * 10 + 9
		};
		const next = moves[event.key];
		if (next === undefined) return;
		event.preventDefault();
		active = next;
		grid.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
	}
</script>

<form method="POST" action="?/shoot" use:enhance={onsubmit}>
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		class="board"
		class:board--live={canFire}
		role="group"
		aria-label="Enemy waters"
		aria-describedby="target-help"
		bind:this={grid}
		onkeydown={moveFocus}
	>
		<BoardFrame {squares}>
			{#snippet square(cell)}
				{@const index = cell.y * 10 + cell.x}
				{@const open = isValidShot(board, cell.x, cell.y)}
				{@const usable = open && canFire}
				<button
					class="square square--{cell.state}"
					class:square--pending={pending === cell.name}
					type={usable ? 'submit' : 'button'}
					name={usable ? 'square' : undefined}
					value={usable ? `${cell.x},${cell.y}` : undefined}
					tabindex={index === active ? 0 : -1}
					aria-disabled={usable ? undefined : 'true'}
					aria-label={squareLabel(cell)}
					onfocus={() => (active = index)}
				>
					{#if pending === cell.name}
						<span class="pending-dot" aria-hidden="true"></span>
					{:else}
						<SquareIcon state={cell.state} />
					{/if}
				</button>
			{/snippet}
		</BoardFrame>
	</div>
	<p id="target-help" class="help">
		{canFire
			? 'Pick a square to fire. Arrow keys move between squares; Enter fires.'
			: 'You can fire when it is your turn.'}
	</p>
</form>

<style>
	.square {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: 0;
		background-color: var(--color-water);
		color: var(--color-ink);
		cursor: default;
	}

	.board--live .square--water {
		cursor: crosshair;
	}

	.board--live .square--water:hover {
		background-color: var(--color-accent-wash);
	}

	.square:focus-visible {
		position: relative;
		z-index: 1;
		outline: 2px solid var(--color-accent);
		outline-offset: 0;
	}

	.square--hit {
		background-color: var(--color-accent);
		color: #ffffff;
	}

	.square--sunk {
		background-color: var(--color-ink);
		color: #ffffff;
	}

	.square--pending {
		background-color: var(--color-accent-wash);
	}

	.pending-dot {
		width: 35%;
		aspect-ratio: 1;
		border: 2px solid var(--color-accent);
		border-top-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}

	.help {
		margin-top: var(--space-2);
		color: var(--color-muted);
		font-size: var(--step--1);
	}
</style>
