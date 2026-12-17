<script lang="ts">
	import type { RoomView } from '@zixial3/arcade-core';
	import Avatar from '#lib/components/Avatar.svelte';
	import Die from './Die.svelte';

	interface Props {
		room: RoomView;
	}

	let { room }: Props = $props();
</script>

<!-- Who is in the room, who is online, whose turn it is, and how many dice each holds. -->
<ul class="players">
	{#each room.players as player (player.id)}
		{@const turn = room.status === 'playing' && room.turnId === player.id}
		<li class="player" class:player--turn={turn} class:player--out={player.out}>
			<Avatar userId={player.id} username={player.username} hasAvatar={player.hasAvatar} />
			<div class="info">
				<span class="name">
					{player.username}
					{#if room.you?.id === player.id}<span class="tag">you</span>{/if}
					{#if room.hostId === player.id && room.status === 'lobby'}<span class="tag">host</span
						>{/if}
				</span>
				<span class="meta">
					<span class="presence" class:presence--on={player.connected}>
						<span class="dot" aria-hidden="true"></span>
						{player.connected ? 'online' : 'offline'}
					</span>
					{#if room.status !== 'lobby'}
						<span
							>· {player.out
								? 'out'
								: `${player.diceCount} ${player.diceCount === 1 ? 'die' : 'dice'}`}</span
						>
					{/if}
					{#if turn}<span class="turn">· their turn</span>{/if}
				</span>
				{#if room.status !== 'lobby' && !player.out}
					<span class="cups" aria-hidden="true">
						{#each { length: player.diceCount }, index (index)}
							<Die face={null} size="small" decorative />
						{/each}
					</span>
				{/if}
			</div>
		</li>
	{/each}
</ul>

<style>
	.players {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
		gap: var(--space-2);
		list-style: none;
	}

	.player {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2);
		border: 1px solid var(--color-line);
	}

	.player--turn {
		border: 2px solid var(--color-accent);
	}

	.player--out .name {
		text-decoration: line-through;
	}

	.info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.name {
		font-family: var(--font-serif);
		font-size: var(--step-0);
		overflow-wrap: anywhere;
	}

	.tag {
		margin-left: var(--space-1);
		padding: 0 var(--space-1);
		border: 1px solid var(--color-muted);
		color: var(--color-muted);
		font-family: var(--font-sans);
		font-size: 0.7rem;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.presence {
		display: inline-flex;
		align-items: center;
		gap: 4px;
	}

	.presence--on {
		color: var(--color-success);
	}

	.dot {
		width: 0.5rem;
		height: 0.5rem;
		border: 2px solid currentColor;
		border-radius: 50%;
	}

	.presence--on .dot {
		background-color: currentColor;
	}

	.turn {
		color: var(--color-accent);
		font-weight: 700;
	}

	.cups {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
	}
</style>
