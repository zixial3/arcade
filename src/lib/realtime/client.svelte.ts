import type { ClientMessage, ServerMessage, SocketRole } from '@zixial3/arcade-core';

export type ConnectionStatus = 'connecting' | 'open' | 'reconnecting' | 'closed';

interface Handlers {
	/** Runs after every successful (re)connection, once the ticket is accepted. */
	onReady: () => void;
	onMessage: (message: ServerMessage) => void;
}

const MAX_DELAY_MS = 10_000;

/**
 * One WebSocket to arcade-api that keeps itself alive: it fetches a fresh
 * ticket from the SvelteKit server, authenticates, and on any drop reconnects
 * with backoff and runs `onReady` again so the page rejoins its room and gets
 * the full current state back.
 */
export class RealtimeClient {
	status = $state<ConnectionStatus>('connecting');
	role = $state<SocketRole | null>(null);

	readonly #url: string;
	readonly #handlers: Handlers;
	#socket: WebSocket | null = null;
	#attempt = 0;
	#retryTimer: ReturnType<typeof setTimeout> | undefined;
	#stopped = false;

	constructor(url: string, handlers: Handlers) {
		this.#url = url;
		this.#handlers = handlers;
	}

	start() {
		this.#stopped = false;
		void this.#connect();
	}

	stop() {
		this.#stopped = true;
		clearTimeout(this.#retryTimer);
		this.#socket?.close();
		this.#socket = null;
		this.status = 'closed';
	}

	/** Sends a message if connected; returns false otherwise. */
	send(message: ClientMessage): boolean {
		if (this.#socket?.readyState !== WebSocket.OPEN || this.status !== 'open') return false;
		this.#socket.send(JSON.stringify(message));
		return true;
	}

	async #connect() {
		this.status = this.#attempt === 0 ? 'connecting' : 'reconnecting';

		let ticket: string;
		try {
			const response = await fetch('/realtime/ticket', { method: 'POST' });
			if (!response.ok) throw new Error(`ticket ${response.status}`);
			({ ticket } = (await response.json()) as { ticket: string });
		} catch {
			this.#retry();
			return;
		}
		if (this.#stopped) return;

		const socket = new WebSocket(this.#url);
		this.#socket = socket;
		socket.addEventListener('open', () => {
			const auth: ClientMessage = { type: 'auth', payload: { ticket } };
			socket.send(JSON.stringify(auth));
		});
		socket.addEventListener('message', (event) => {
			const message = JSON.parse(String(event.data)) as ServerMessage;
			if (message.type === 'auth:ok') {
				this.status = 'open';
				this.role = message.payload.role;
				this.#attempt = 0;
				this.#handlers.onReady();
			}
			this.#handlers.onMessage(message);
		});
		socket.addEventListener('close', () => {
			if (this.#socket === socket) this.#socket = null;
			if (!this.#stopped) this.#retry();
		});
	}

	#retry() {
		if (this.#stopped) return;
		this.status = 'reconnecting';
		const delay = Math.min(MAX_DELAY_MS, 500 * 2 ** this.#attempt);
		this.#attempt += 1;
		this.#retryTimer = setTimeout(() => void this.#connect(), delay);
	}
}
