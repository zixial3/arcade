<script lang="ts">
	interface Props {
		/** 1–6, or null for a hidden die (someone else's). */
		face: number | null;
		/** Marks a die that counts toward the bid when dice are revealed. */
		counts?: boolean;
		size?: 'small' | 'medium' | 'large';
		/** Hidden dice are usually described by a count in nearby text. */
		decorative?: boolean;
	}

	let { face, counts = false, size = 'medium', decorative = false }: Props = $props();

	const L = 11;
	const M = 20;
	const R = 29;
	const PIPS: Record<number, [number, number][]> = {
		1: [[M, M]],
		2: [
			[L, L],
			[R, R]
		],
		3: [
			[L, L],
			[M, M],
			[R, R]
		],
		4: [
			[L, L],
			[R, L],
			[L, R],
			[R, R]
		],
		5: [
			[L, L],
			[R, L],
			[M, M],
			[L, R],
			[R, R]
		],
		6: [
			[L, L],
			[R, L],
			[L, M],
			[R, M],
			[L, R],
			[R, R]
		]
	};

	let label = $derived(
		face === null
			? 'hidden die'
			: `${face}${face === 1 ? ' (wild)' : ''}${counts ? ', counts' : ''}`
	);
</script>

<svg
	class="die die--{size}"
	class:die--hidden={face === null}
	class:die--counts={counts}
	viewBox="0 0 40 40"
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : label}
	aria-hidden={decorative ? 'true' : undefined}
>
	<rect x="2" y="2" width="36" height="36" rx="7" />
	{#if face === null}
		<path class="hatch" d="M10 30 30 10M10 20 20 10M20 30 30 20" />
	{:else}
		{#each PIPS[face] ?? [] as [cx, cy], index (index)}
			<circle {cx} {cy} r={face === 1 ? 5 : 3.6} />
		{/each}
	{/if}
	{#if counts}
		<!-- A corner tick, so counting dice don't rely on colour. -->
		<path class="tick" d="M27 6h7v7" />
	{/if}
</svg>

<style>
	.die {
		flex-shrink: 0;
	}

	.die--small {
		width: 1.25rem;
		height: 1.25rem;
	}

	.die--medium {
		width: 2rem;
		height: 2rem;
	}

	.die--large {
		width: 3rem;
		height: 3rem;
	}

	rect {
		fill: var(--color-bg);
		stroke: var(--color-ink);
		stroke-width: 2.5;
	}

	circle {
		fill: var(--color-ink);
	}

	.die--hidden rect {
		fill: var(--color-wash);
		stroke: var(--color-muted);
	}

	.hatch {
		stroke: var(--color-muted);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.die--counts rect {
		fill: var(--color-accent-wash);
		stroke: var(--color-accent);
		stroke-width: 3.5;
	}

	.tick {
		fill: none;
		stroke: var(--color-accent);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
