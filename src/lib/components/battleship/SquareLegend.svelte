<script lang="ts">
	import type { SquareState } from '#lib/battleship/squares.js';
	import SquareIcon from './SquareIcon.svelte';

	const entries: { state: SquareState; label: string }[] = [
		{ state: 'water', label: 'not fired at' },
		{ state: 'ship', label: 'ship' },
		{ state: 'miss', label: 'miss' },
		{ state: 'hit', label: 'hit' },
		{ state: 'sunk', label: 'sunk' }
	];
</script>

<ul class="legend" aria-label="Key">
	{#each entries as entry (entry.state)}
		<li>
			<span class="swatch swatch--{entry.state}" aria-hidden="true">
				<SquareIcon state={entry.state} />
			</span>
			{entry.label}
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		list-style: none;
		font-size: var(--step--1);
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.swatch {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		background-color: var(--color-water);
		color: var(--color-ink);
	}

	.swatch--ship {
		background-color: var(--color-ship);
	}

	.swatch--hit {
		background-color: var(--color-accent);
		color: #ffffff;
	}

	.swatch--sunk {
		background-color: var(--color-ink);
		color: #ffffff;
	}
</style>
