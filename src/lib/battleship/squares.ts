import {
	isSunk,
	shipAt,
	shotAt,
	squareName,
	type BattleshipBoard,
	type ShipName
} from '@zixial3/arcade-core';

/** Everything a square can show. Each has its own icon, so colour is never the only clue. */
export type SquareState = 'water' | 'ship' | 'miss' | 'hit' | 'sunk';

export interface Square {
	x: number;
	y: number;
	name: string;
	state: SquareState;
	ship?: ShipName;
}

/** Describes every square of a board, row by row. */
export function describeBoard(board: BattleshipBoard): Square[] {
	const squares: Square[] = [];
	for (let y = 0; y < board.size; y++) {
		for (let x = 0; x < board.size; x++) {
			const shot = shotAt(board, x, y);
			const ship = shipAt(board, x, y);
			let state: SquareState = ship ? 'ship' : 'water';
			if (shot) state = !shot.hit ? 'miss' : ship && isSunk(board, ship) ? 'sunk' : 'hit';
			squares.push({ x, y, name: squareName(x, y), state, ship: ship?.name });
		}
	}
	return squares;
}

const STATE_WORDS: Record<Exclude<SquareState, 'ship'>, string> = {
	water: 'not fired at',
	miss: 'miss',
	hit: 'hit',
	sunk: 'sunk'
};

/** Screen-reader label for a square, e.g. "B7, hit" or "C3, sunk destroyer". */
export function squareLabel(square: Square, ownFleet = false) {
	if (square.state === 'ship') {
		return ownFleet
			? `${square.name}, your ${square.ship}`
			: `${square.name}, ${square.ship}, not hit`;
	}
	const ship = square.ship ? ` ${square.ship}` : '';
	return `${square.name}, ${STATE_WORDS[square.state]}${ship}`;
}

export const COLUMN_LABELS = Array.from({ length: 10 }, (_, i) => String(i + 1));
export const ROW_LABELS = Array.from({ length: 10 }, (_, i) => String.fromCharCode(65 + i));
