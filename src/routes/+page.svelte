<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import GameLink from '#lib/components/GameLink.svelte';
	import Die from '#lib/components/dice/Die.svelte';

	const previewTiles = [64, 128, 256, 2048];

	/** A 5×5 corner of a battleship board: s = ship, h = hit, m = miss. */
	const previewSea = ['..m..', '.shh.', '..m..', 's...m', 's.m..'];
</script>

<svelte:head>
	<title>The Arcade | Zixiao Liu</title>
	<meta name="description" content="A small arcade of browser games by Zixiao Liu." />
</svelte:head>

<h1 class="page-title">welcome</h1>
<p>
	A small arcade of browser games, built by hand. Battleship and Liar's Dice are multiplayer: log in
	to play.
</p>

<ul class="games">
	<li>
		<GameLink href={resolve('/crossword')} label="play the mini crossword">
			<img
				src={asset('crossword-preview.svg')}
				width="240"
				height="240"
				alt="Preview of the five by five mini crossword grid."
			/>
		</GameLink>
	</li>
	<li>
		<GameLink href={resolve('/2048')} label="play 2048">
			<span class="preview-2048" aria-hidden="true">
				{#each previewTiles as value (value)}
					<span style:background-color="var(--tile-{value})">{value}</span>
				{/each}
			</span>
		</GameLink>
	</li>
	<li>
		<GameLink href={resolve('/games/battleship')} label="play battleship">
			<span class="preview-sea" aria-hidden="true">
				{#each previewSea.join('') as square, index (index)}
					<span class="sea sea--{square}"></span>
				{/each}
			</span>
		</GameLink>
	</li>
	<li>
		<GameLink href={resolve('/games/liars-dice')} label="play liar's dice">
			<span class="preview-dice" aria-hidden="true">
				{#each [5, 1, 3, 6] as face (face)}
					<Die {face} size="large" decorative />
				{/each}
			</span>
		</GameLink>
	</li>
</ul>

<style>
	.games {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-6);
		margin-top: var(--space-7);
		list-style: none;
	}

	.preview-2048 {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 2px;
		height: 100%;
		border: 2px solid var(--color-ink);
		background-color: var(--color-ink);
	}

	.preview-2048 span {
		display: grid;
		place-items: center;
		color: #ffffff;
		font-family: var(--font-serif);
		font-size: var(--step-1);
	}

	.preview-dice {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		place-items: center;
		height: 100%;
		border: 2px solid var(--color-ink);
	}

	.preview-sea {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 2px;
		height: 100%;
		border: 2px solid var(--color-ink);
		background-color: var(--color-bg);
	}

	.sea {
		background-color: var(--color-water);
	}

	.sea--s {
		background-color: var(--color-ship);
	}

	.sea--h {
		background-color: var(--color-accent);
	}

	.sea--m {
		background: radial-gradient(circle, var(--color-ink) 18%, var(--color-water) 22%);
	}

	.preview-2048 span:first-child {
		color: var(--color-ink);
	}
</style>
