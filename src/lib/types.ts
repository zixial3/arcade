import type { BattleshipBoard } from '@zixial3/arcade-core';

/** Shapes returned by arcade-api (see its README). */

export interface User {
	id: string;
	email: string;
	username: string;
	hasAvatar: boolean;
}

export interface Player {
	userId: string | null;
	username: string;
	isAi: boolean;
	hasAvatar: boolean;
}

export type Seat = 0 | 1;
export type GameStatus = 'waiting' | 'active' | 'finished';

export interface GameSummary {
	id: string;
	status: GameStatus;
	players: Player[];
	viewerSeat: Seat | null;
	turn: Seat | null;
	winner: Seat | null;
	createdAt: string;
	updatedAt: string;
}

export interface Game extends GameSummary {
	version: number;
	boards: (BattleshipBoard | null)[];
}

export interface GameLists {
	open: GameSummary[];
	mine: GameSummary[];
	finished: GameSummary[];
}

export interface ShotResult {
	x: number;
	y: number;
	square: string;
	hit: boolean;
	sunk: string | null;
}

export interface RoomSummary {
	id: string;
	status: 'lobby' | 'playing' | 'finished';
	hostId: string;
	minPlayers: number;
	maxPlayers: number;
	players: { id: string; username: string; hasAvatar: boolean; connected: boolean }[];
	createdAt: string;
}

export interface HighScore {
	userId: string;
	username: string;
	hasAvatar: boolean;
	wins: number;
	liarsDice: number;
	battleship: number;
}
