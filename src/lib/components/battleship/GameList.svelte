<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import { describeStatus } from '#lib/battleship/status.js';
	import type { GameSummary } from '#lib/types.js';

	interface Props {
		games: GameSummary[];
		/** Shown when the list is empty. */
		empty: string;
		/** Extra controls for one game (join, challenge AI…). */
		actions?: Snippet<[GameSummary]>;
	}

	let { games, empty, actions }: Props = $props();

	const shortDate = (iso: string) =>
		new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
</script>

{#if games.length === 0}
	<p class="empty">{empty}</p>
{:else}
	<ul class="games">
		{#each games as game (game.id)}
			{@const status = describeStatus(game)}
			<li class="game" class:game--yours={status === 'your turn'}>
				<div class="players">
					{#each game.players as player, seat (seat)}
						<span class="player">
							<Avatar
								userId={player.userId}
								username={player.username}
								hasAvatar={player.hasAvatar}
								isAi={player.isAi}
							/>
							{player.username}
						</span>
						{#if seat === 0 && game.players.length > 1}<span class="vs">vs</span>{/if}
					{/each}
				</div>
				<div class="meta">
					<span class="status">{status}</span>
					<span class="date">{shortDate(game.updatedAt)}</span>
				</div>
				<div class="actions">
					{@render actions?.(game)}
					<a href={resolve('/games/battleship/[id]', { id: game.id })}>
						{game.viewerSeat === null ? 'view' : 'open'}<span class="visually-hidden">
							game {game.players.map((p) => p.username).join(' versus ')}</span
						>
					</a>
				</div>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.games {
		display: flex;
		flex-direction: column;
		list-style: none;
	}

	.game {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-2);
		padding-block: var(--space-3);
		border-top: 1px solid var(--color-line);
	}

	.game--yours .status {
		color: var(--color-accent);
		font-weight: 700;
	}

	.players {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}

	.player {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-serif);
		font-size: var(--step-0);
	}

	.vs {
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.meta {
		display: flex;
		gap: var(--space-3);
		font-size: var(--step--1);
	}

	.date {
		color: var(--color-muted);
	}

	.actions {
		display: flex;
		align-items: center;
		gap: var(--space-4);
		font-family: var(--font-serif);
	}

	.actions a {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap-target);
	}

	.empty {
		padding-block: var(--space-3);
		border-top: 1px solid var(--color-line);
		color: var(--color-muted);
	}

	@media (min-width: 40rem) {
		.game {
			grid-template-columns: 1fr auto;
			align-items: center;
		}

		.meta {
			grid-column: 1;
		}

		.actions {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}
</style>
