<script lang="ts">
	import type { BattleshipBoard } from '@zixial3/arcade-core';
	import { describeBoard, squareLabel } from '#lib/battleship/squares.js';
	import BoardFrame from './BoardFrame.svelte';
	import SquareIcon from './SquareIcon.svelte';

	interface Props {
		board: BattleshipBoard;
		/** Accessible name, e.g. "Your fleet". */
		label: string;
		/** True for the viewer's own fleet. */
		own?: boolean;
	}

	let { board, label, own = false }: Props = $props();

	let squares = $derived(describeBoard(board));
</script>

<!-- A fleet you can't fire at: your own, or both fleets once a game is over. -->
<div class="board" role="list" aria-label={label}>
	<BoardFrame {squares}>
		{#snippet square(cell)}
			<span class="square square--{cell.state}" role="listitem" aria-label={squareLabel(cell, own)}>
				<SquareIcon state={cell.state} />
			</span>
		{/snippet}
	</BoardFrame>
</div>

<style>
	.square {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background-color: var(--color-water);
		color: var(--color-ink);
	}

	.square--ship {
		background-color: var(--color-ship);
	}

	.square--hit {
		background-color: var(--color-accent);
		color: #ffffff;
	}

	.square--sunk {
		background-color: var(--color-ink);
		color: #ffffff;
	}
</style>
