import type { Bid, RoomView } from '@zixial3/arcade-core';

/** "1 die showing 2", "4 dice showing 5". */
export function describeBid({ quantity, face }: Bid): string {
	return `${quantity} ${quantity === 1 ? 'die' : 'dice'} showing ${face}`;
}

/** Capitalises a sentence that starts with "you"/"your"; usernames keep their own case. */
export const sentence = (text: string) => (text.startsWith('you') ? `Y${text.slice(1)}` : text);

export function nameOf(room: RoomView, playerId: string | null): string {
	if (!playerId) return 'someone';
	if (room.you?.id === playerId) return 'you';
	return room.players.find((player) => player.id === playerId)?.username ?? 'someone';
}

/** "your" or "ben's". */
export function possessive(room: RoomView, playerId: string | null): string {
	const name = nameOf(room, playerId);
	return name === 'you' ? 'your' : `${name}'s`;
}

/** The smallest legal raise over the current bid (or the opening bid). */
export function lowestRaise(current: Bid | null, totalDice: number): Bid {
	if (!current) return { quantity: 1, face: 2 };
	if (current.face < 6) return { quantity: current.quantity, face: current.face + 1 };
	return { quantity: Math.min(totalDice, current.quantity + 1), face: 2 };
}
