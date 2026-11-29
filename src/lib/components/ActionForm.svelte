<script lang="ts">
	import { enhance } from '$app/forms';

	interface Props {
		/** Form action, e.g. "?/join". */
		action: string;
		label: string;
		/** Shown on the button while the request is running. */
		busyLabel: string;
		/** Hidden fields sent with the form. */
		fields?: Record<string, string>;
		quiet?: boolean;
	}

	let { action, label, busyLabel, fields = {}, quiet = false }: Props = $props();

	let busy = $state(false);
</script>

<!-- A one-button form that works without JavaScript and shows when it's busy. -->
<form
	method="POST"
	{action}
	use:enhance={() => {
		busy = true;
		return async ({ update }) => {
			await update();
			busy = false;
		};
	}}
>
	{#each Object.entries(fields) as [name, value] (name)}
		<input type="hidden" {name} {value} />
	{/each}
	<button class="button" class:button--quiet={quiet} disabled={busy} aria-busy={busy}>
		{busy ? busyLabel : label}
	</button>
</form>
