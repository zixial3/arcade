<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import type { SquareState } from '#lib/battleship/squares.js';

	interface Props {
		state: SquareState;
	}

	let { state }: Props = $props();
</script>

<!--
	Distinct shapes, not just colours: a small ring for a miss, a cross for a
	hit, a circled cross for a sunk ship. Each one animates in when it appears,
	for both players (after a shot, or when the page refreshes the game).
-->
{#if state === 'miss'}
	<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" in:fade={{ duration: 400 }}>
		<circle class="ripple" cx="10" cy="10" r="7" />
		<circle class="dot" cx="10" cy="10" r="2.6" />
	</svg>
{:else if state === 'hit'}
	<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" in:scale={{ start: 0.2, duration: 260 }}>
		<path d="M4.5 4.5 15.5 15.5M15.5 4.5 4.5 15.5" />
	</svg>
{:else if state === 'sunk'}
	<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" in:scale={{ start: 1.6, duration: 320 }}>
		<circle cx="10" cy="10" r="7.5" />
		<path d="M6.5 6.5 13.5 13.5M13.5 6.5 6.5 13.5" />
	</svg>
{/if}

<style>
	.icon {
		width: 70%;
		height: 70%;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
	}

	.dot {
		fill: currentColor;
		stroke: none;
	}

	.ripple {
		stroke-width: 1;
		opacity: 0.35;
	}
</style>
