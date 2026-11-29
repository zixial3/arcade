<script lang="ts">
	import '../app.css';
	import { navigating } from '$app/state';
	import LoadingBar from '#lib/components/layout/LoadingBar.svelte';
	import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
	import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
	import SkipLink from '#lib/components/layout/SkipLink.svelte';
	import { navLinks } from '#lib/nav.js';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<SkipLink />
<LoadingBar active={navigating.to !== null} />
<SiteHeader name={{ first: 'zixiao', last: 'liu' }} links={navLinks} user={data.user} />

<main id="main">
	{@render children()}
</main>

<SiteFooter owner="Zixiao Liu" />
