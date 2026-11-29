import type { GameSummary } from '#lib/types.js';

/** One short line about a game from the viewer's point of view, e.g. "your turn". */
export function describeStatus(game: GameSummary): string {
	const me = game.viewerSeat;
	const name = (seat: number | null) => (seat === null ? '' : (game.players[seat]?.username ?? ''));

	if (game.status === 'waiting') {
		return me === 0 ? 'waiting for an opponent' : 'waiting for a second player';
	}
	if (game.status === 'active') {
		if (me === null) return 'in progress';
		return game.turn === me ? 'your turn' : `${name(game.turn)}'s turn`;
	}
	if (me === null) return `${name(game.winner)} won`;
	return game.winner === me ? 'you won' : 'you lost';
}

/** The other seat. */
export const opponentOf = (seat: 0 | 1): 0 | 1 => (seat === 0 ? 1 : 0);

export const GAME_ID = /^[a-f\d]{24}$/i;
