<script lang="ts">
	import { FLEET, isSunk, type BattleshipBoard } from '@zixial3/arcade-core';

	interface Props {
		board: BattleshipBoard;
	}

	let { board }: Props = $props();

	let ships = $derived(
		FLEET.map(({ name, size }) => {
			const ship = board.ships.find((candidate) => candidate.name === name);
			return { name, size, sunk: ship ? isSunk(board, ship) : false };
		})
	);
</script>

<!-- Which ships are still afloat, in words. -->
<ul class="fleet">
	{#each ships as ship (ship.name)}
		<li class:sunk={ship.sunk}>
			<span class="pips" aria-hidden="true">
				{#each { length: ship.size }, index (index)}<span class="pip"></span>{/each}
			</span>
			<span>{ship.name}{ship.sunk ? ' — sunk' : ''}</span>
		</li>
	{/each}
</ul>

<style>
	.fleet {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
		margin-top: var(--space-3);
		list-style: none;
		font-size: var(--step--1);
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.pips {
		display: flex;
		gap: 2px;
	}

	.pip {
		width: 6px;
		height: 6px;
		background-color: var(--color-ship);
	}

	.sunk {
		color: var(--color-muted);
		text-decoration: line-through;
	}

	.sunk .pip {
		background-color: var(--color-ink);
	}
</style>
