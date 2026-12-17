<script lang="ts">
	import type { Reveal, RoomView } from '@zixial3/arcade-core';
	import { scale } from 'svelte/transition';
	import { describeBid, nameOf, possessive, sentence } from '#lib/dice/words.js';
	import Die from './Die.svelte';

	interface Props {
		room: RoomView;
		reveal: Reveal;
	}

	let { room, reveal }: Props = $props();

	let outcome = $derived(
		sentence(
			`${nameOf(room, reveal.challengerId)} called ${possessive(room, reveal.bidderId)} bid of ${describeBid(reveal.bid)}. ` +
				`There ${reveal.actual === 1 ? 'was' : 'were'} ${reveal.actual}, so ${nameOf(room, reveal.loserId)} lost a die.`
		)
	);
</script>

<!-- Every die from the last challenge, face up. Dice that counted are ticked. -->
<section class="reveal" aria-labelledby="reveal-title">
	<h2 id="reveal-title">round {reveal.round} reveal</h2>
	<p class="outcome">{outcome}</p>
	<ul class="hands">
		{#each Object.entries(reveal.dice) as [playerId, dice] (playerId)}
			<li>
				<span class="who" class:loser={playerId === reveal.loserId}>
					{nameOf(room, playerId)}{playerId === reveal.loserId ? ' (lost a die)' : ''}
				</span>
				<span class="dice">
					{#each dice as face, index (`${reveal.round}-${index}`)}
						<span in:scale={{ start: 0.5, delay: index * 60, duration: 200 }}>
							<Die {face} counts={face === reveal.bid.face || face === 1} size="small" />
						</span>
					{/each}
				</span>
			</li>
		{/each}
	</ul>
</section>

<style>
	.reveal {
		margin-top: var(--space-5);
		padding: var(--space-3) var(--space-4);
		border-left: 3px solid var(--color-ink);
		background-color: var(--color-wash);
	}

	h2 {
		margin-bottom: var(--space-2);
		font-size: var(--step-1);
	}

	.outcome {
		margin-bottom: var(--space-3);
	}

	.hands {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}

	.who {
		min-width: 7rem;
		font-size: var(--step--1);
	}

	.loser {
		font-weight: 700;
	}

	.dice {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.dice > span {
		display: flex;
	}
</style>
