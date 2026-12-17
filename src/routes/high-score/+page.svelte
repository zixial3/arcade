<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>High scores | The Arcade | Zixiao Liu</title>
	<meta name="description" content="Players with the most wins in The Arcade." />
</svelte:head>

<h1 class="page-title">high scores</h1>
<p>Wins across Liar's Dice and Battleship.</p>

{#if data.scores.length === 0}
	<p class="empty">Nobody has won a game yet.</p>
{:else}
	<table class="scores">
		<thead>
			<tr>
				<th scope="col">rank</th>
				<th scope="col">player</th>
				<th scope="col">wins</th>
				<th scope="col" class="detail">liar's dice</th>
				<th scope="col" class="detail">battleship</th>
			</tr>
		</thead>
		<tbody>
			{#each data.scores as score, index (score.userId)}
				<tr>
					<td class="rank">{index + 1}</td>
					<th scope="row">
						<span class="player">
							<Avatar userId={score.userId} username={score.username} hasAvatar={score.hasAvatar} />
							{score.username}
						</span>
					</th>
					<td class="wins">{score.wins}</td>
					<td class="detail">{score.liarsDice}</td>
					<td class="detail">{score.battleship}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/if}

<style>
	.scores {
		width: 100%;
		margin-top: var(--space-6);
		border-collapse: collapse;
	}

	th,
	td {
		padding: var(--space-2);
		border-bottom: 1px solid var(--color-line);
		text-align: left;
	}

	thead th {
		color: var(--color-muted);
		font-size: var(--step--1);
		font-weight: 400;
	}

	tbody th {
		font-family: var(--font-serif);
		font-weight: 300;
	}

	.player {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		overflow-wrap: anywhere;
	}

	.rank,
	.wins {
		font-family: var(--font-serif);
		font-size: var(--step-1);
	}

	.empty {
		margin-top: var(--space-6);
		color: var(--color-muted);
	}

	/* Narrow screens keep rank, player and total. */
	@media (max-width: 30rem) {
		.detail {
			display: none;
		}
	}
</style>
