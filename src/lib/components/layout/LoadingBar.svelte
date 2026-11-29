<script lang="ts">
	import { fade } from 'svelte/transition';

	interface Props {
		active: boolean;
	}

	let { active }: Props = $props();
</script>

<!-- Shown while a page's data is loading after a click. -->
<div class="visually-hidden" role="status">{active ? 'Loading…' : ''}</div>
{#if active}
	<div class="bar" transition:fade={{ duration: 150 }}></div>
{/if}

<style>
	.bar {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 100;
		width: 100%;
		height: 3px;
		background: linear-gradient(90deg, transparent, var(--color-accent), transparent);
		background-size: 50% 100%;
		background-repeat: no-repeat;
		animation: slide 1s ease-in-out infinite;
	}

	@keyframes slide {
		from {
			background-position: -50% 0;
		}
		to {
			background-position: 150% 0;
		}
	}
</style>
