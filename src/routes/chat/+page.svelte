<script lang="ts">
	import { resolve } from '$app/paths';
	import { CHAT_MAX_LENGTH, type ChatMessage, type ServerMessage } from '@zixial3/arcade-core';
	import { onMount, tick, untrack } from 'svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import ConnectionStatus from '#lib/components/ConnectionStatus.svelte';
	import { RealtimeClient } from '#lib/realtime/client.svelte.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let messages = $state<ChatMessage[]>([]);
	let loaded = $state(false);
	let draft = $state('');
	let error = $state<string | null>(null);
	let list: HTMLDivElement | undefined = $state();

	const client = new RealtimeClient(
		untrack(() => data.realtimeUrl),
		{
			onReady: () => client.send({ type: 'chat:join', payload: {} }),
			onMessage: handle
		}
	);

	async function handle(message: ServerMessage) {
		if (message.type === 'chat:history') {
			messages = message.payload.messages;
			loaded = true;
		} else if (message.type === 'chat:message') {
			messages = [...messages, message.payload];
		} else if (message.type === 'error') {
			error = message.payload.message;
			return;
		} else {
			return;
		}
		await tick();
		list?.scrollTo({ top: list.scrollHeight });
	}

	onMount(() => {
		client.start();
		return () => client.stop();
	});

	function send(event: SubmitEvent) {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;
		if (client.send({ type: 'chat:send', payload: { text } })) {
			draft = '';
			error = null;
		} else {
			error = 'Not connected yet; try again in a moment.';
		}
	}

	const time = (iso: string) =>
		new Date(iso).toLocaleString('en-US', {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit'
		});
</script>

<svelte:head>
	<title>Chat | The Arcade | Zixiao Liu</title>
	<meta name="description" content="One chat room for everyone in The Arcade." />
</svelte:head>

<div class="title-row">
	<h1 class="page-title">chat</h1>
	<ConnectionStatus status={client.status} />
</div>
<p>One room for everyone. Messages are kept.</p>

{#if !loaded}
	<p class="muted" role="status">Loading messages…</p>
{:else if messages.length === 0}
	<p class="muted">No messages yet. Say hello.</p>
{/if}

<div class="messages" role="log" aria-live="polite" aria-label="Chat messages" bind:this={list}>
	<ol>
		{#each messages as message (message.id)}
			<li class="message" class:message--mine={message.userId === data.user?.id}>
				<Avatar userId={message.userId} username={message.username} hasAvatar={message.hasAvatar} />
				<div class="body">
					<span class="meta">
						<strong>{message.username}</strong>
						<time datetime={message.sentAt}>{time(message.sentAt)}</time>
					</span>
					<p>{message.text}</p>
				</div>
			</li>
		{/each}
	</ol>
</div>

{#if error}
	<p class="form-error" role="alert">{error}</p>
{/if}

{#if data.user}
	<form class="composer" onsubmit={send}>
		<label class="visually-hidden" for="chat-text">Message</label>
		<input
			id="chat-text"
			bind:value={draft}
			maxlength={CHAT_MAX_LENGTH}
			autocomplete="off"
			placeholder="Write a message"
		/>
		<button class="button" disabled={client.status !== 'open' || !draft.trim()}>send</button>
	</form>
{:else}
	<p class="muted">
		<a href="{resolve('/login')}?redirectTo=/chat">Log in</a> to send messages.
	</p>
{/if}

<style>
	.title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-3);
	}

	.messages {
		max-height: 60vh;
		margin-block: var(--space-5) var(--space-4);
		overflow-y: auto;
	}

	.messages ol {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: 0;
		list-style: none;
	}

	.message {
		display: flex;
		gap: var(--space-3);
		padding-bottom: var(--space-3);
		border-bottom: 1px solid var(--color-line);
	}

	.message--mine .meta strong {
		color: var(--color-accent);
	}

	.body {
		min-width: 0;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		font-size: var(--step--1);
	}

	time {
		color: var(--color-muted);
	}

	.body p {
		overflow-wrap: anywhere;
	}

	.composer {
		display: flex;
		gap: var(--space-2);
	}

	.composer input {
		flex: 1;
		min-width: 0;
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 1px solid var(--color-muted);
	}

	.composer input::placeholder {
		color: var(--color-muted);
	}

	.muted {
		color: var(--color-muted);
	}
</style>
