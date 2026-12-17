<script lang="ts">
	import type { ConnectionStatus } from '#lib/realtime/client.svelte.js';

	interface Props {
		status: ConnectionStatus;
	}

	let { status }: Props = $props();

	const LABELS: Record<ConnectionStatus, string> = {
		connecting: 'connecting…',
		open: 'live',
		reconnecting: 'reconnecting…',
		closed: 'offline'
	};
</script>

<!-- Text plus a shape, so the state never depends on colour alone. -->
<p class="status status--{status}" role="status">
	<span class="dot" aria-hidden="true"></span>
	{LABELS[status]}
</p>

<style>
	.status {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--color-muted);
		font-size: var(--step--1);
	}

	.dot {
		width: 0.6rem;
		height: 0.6rem;
		border: 2px solid currentColor;
		border-radius: 50%;
	}

	.status--open {
		color: var(--color-success);
	}

	.status--open .dot {
		background-color: currentColor;
	}

	.status--reconnecting .dot,
	.status--connecting .dot {
		border-style: dashed;
	}
</style>
