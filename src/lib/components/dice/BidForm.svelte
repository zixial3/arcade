<script lang="ts">
	import { isHigherBid, type Bid } from '@zixial3/arcade-core';
	import { untrack } from 'svelte';
	import { describeBid, lowestRaise } from '#lib/dice/words.js';
	import Die from './Die.svelte';

	interface Props {
		current: Bid | null;
		totalDice: number;
		onbid: (bid: Bid) => void;
		onchallenge: () => void;
	}

	let { current, totalDice, onbid, onchallenge }: Props = $props();

	// The form starts at the smallest legal raise; the page re-creates it after every bid.
	const start = untrack(() => lowestRaise(current, totalDice));
	let quantity = $state(start.quantity);
	let face = $state(start.face);

	let bid = $derived<Bid>({ quantity, face });
	// The same rule the server enforces, used here to explain before sending.
	let legal = $derived(isHigherBid(bid, current) && quantity <= totalDice);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (legal) onbid(bid);
	}
</script>

<form class="bid-form" onsubmit={submit} aria-label="Your move">
	<div class="row">
		<label class="quantity">
			<span>how many</span>
			<input type="number" min="1" max={totalDice} bind:value={quantity} required />
		</label>

		<fieldset class="faces">
			<legend>of which face</legend>
			{#each [2, 3, 4, 5, 6] as value (value)}
				<label class="face" class:face--chosen={face === value}>
					<input type="radio" name="face" {value} bind:group={face} />
					<Die face={value} size="medium" decorative />
					<span class="visually-hidden">{value}</span>
				</label>
			{/each}
		</fieldset>
	</div>

	<p class="hint" aria-live="polite">
		{#if legal}
			You'll bid {describeBid(bid)}.
		{:else}
			{current
				? `Raise ${describeBid(current)}: more dice, or the same number of a higher face.`
				: 'Pick a quantity and a face.'}
		{/if}
	</p>

	<div class="actions">
		<button class="button" type="submit" disabled={!legal}>bid</button>
		<button class="button button--quiet" type="button" disabled={!current} onclick={onchallenge}>
			call liar
		</button>
	</div>
</form>

<style>
	.bid-form {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
		border: 2px solid var(--color-accent);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--space-4);
	}

	.quantity {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		font-size: var(--step--1);
	}

	.quantity input {
		width: 5rem;
		min-height: var(--tap-target);
		padding: 0 var(--space-2);
		border: 1px solid var(--color-muted);
		font-size: var(--step-1);
	}

	.faces {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: var(--space-1);
		padding: 0;
		font-size: var(--step--1);
	}

	.face {
		position: relative;
		display: grid;
		place-items: center;
		min-width: var(--tap-target);
		min-height: var(--tap-target);
		border: 2px solid transparent;
		cursor: pointer;
	}

	.face input {
		position: absolute;
		opacity: 0;
		inset: 0;
		margin: 0;
		cursor: pointer;
	}

	.face--chosen {
		border-color: var(--color-ink);
		background-color: var(--color-accent-wash);
	}

	.face:has(input:focus-visible) {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.hint {
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.button:disabled {
		cursor: not-allowed;
	}
</style>
