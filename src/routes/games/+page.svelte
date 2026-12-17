<script lang="ts">
	import { resolve } from '$app/paths';

	const games = [
		{ href: resolve('/crossword'), name: 'mini crossword', blurb: 'A 5×5 puzzle, solo.' },
		{ href: resolve('/2048'), name: '2048', blurb: 'Slide and merge, solo.' },
		{
			href: resolve('/games/battleship'),
			name: 'battleship',
			blurb: 'Two players, one move at a time.'
		},
		{
			href: resolve('/games/liars-dice'),
			name: "liar's dice",
			blurb: 'Three to six players, live.'
		}
	];
</script>

<svelte:head>
	<title>Games | The Arcade | Zixiao Liu</title>
	<meta name="description" content="Every game in The Arcade." />
</svelte:head>

<h1 class="page-title">games</h1>
<p>Two puzzles to play alone and two games to play with friends.</p>

<ul class="games">
	{#each games as game (game.href)}
		<li>
			<a href={game.href}>{game.name}</a>
			<span>{game.blurb}</span>
		</li>
	{/each}
</ul>

<style>
	.games {
		display: flex;
		flex-direction: column;
		margin-top: var(--space-6);
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		padding-block: var(--space-3);
		border-top: 1px solid var(--color-line);
	}

	a {
		font-family: var(--font-serif);
		font-size: var(--step-2);
		font-weight: 300;
	}

	span {
		color: var(--color-muted);
	}
</style>
