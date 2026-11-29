<script lang="ts">
	import type { Snippet } from 'svelte';
	import { COLUMN_LABELS, ROW_LABELS, type Square } from '#lib/battleship/squares.js';

	interface Props {
		squares: Square[];
		/** Renders one square. */
		square: Snippet<[Square]>;
	}

	let { squares, square }: Props = $props();
</script>

<!-- Column numbers across the top, row letters down the side, like a real plotting board. -->
<div class="frame">
	<span class="corner" aria-hidden="true"></span>
	{#each COLUMN_LABELS as label (label)}
		<span class="label" aria-hidden="true">{label}</span>
	{/each}
	{#each ROW_LABELS as row, y (row)}
		<span class="label" aria-hidden="true">{row}</span>
		{#each squares.slice(y * 10, y * 10 + 10) as cell (cell.name)}
			{@render square(cell)}
		{/each}
	{/each}
</div>

<style>
	.frame {
		display: grid;
		grid-template-columns: 1.1rem repeat(10, minmax(0, 1fr));
		gap: 1px;
		width: min(100%, 24rem);
	}

	.label {
		display: grid;
		place-items: center;
		color: var(--color-muted);
		font-size: 0.7rem;
		line-height: 1;
	}
</style>
