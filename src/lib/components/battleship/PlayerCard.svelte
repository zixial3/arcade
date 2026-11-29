<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import type { Player } from '#lib/types.js';

	interface Props {
		player: Player | undefined;
		/** e.g. "you", "opponent", "winner". */
		note?: string;
		/** Highlights the player whose turn it is. */
		active?: boolean;
	}

	let { player, note, active = false }: Props = $props();
</script>

<div class="player" class:player--active={active}>
	{#if player}
		<Avatar
			userId={player.userId}
			username={player.username}
			hasAvatar={player.hasAvatar}
			isAi={player.isAi}
		/>
		<div class="text">
			<span class="name">{player.username}</span>
			{#if note}<span class="note">{note}</span>{/if}
		</div>
	{:else}
		<span class="empty" aria-hidden="true">?</span>
		<div class="text">
			<span class="name">waiting…</span>
			<span class="note">no opponent yet</span>
		</div>
	{/if}
</div>

<style>
	.player {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2) var(--space-3) var(--space-2) var(--space-2);
		border: 1px solid transparent;
	}

	.player--active {
		border-color: var(--color-accent);
	}

	.text {
		display: flex;
		flex-direction: column;
		line-height: 1.25;
	}

	.name {
		font-family: var(--font-serif);
		font-size: var(--step-1);
		font-weight: 300;
		overflow-wrap: anywhere;
	}

	.note {
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.empty {
		display: grid;
		place-items: center;
		width: 50px;
		height: 50px;
		border: 1px dashed var(--color-muted);
		color: var(--color-muted);
	}
</style>
