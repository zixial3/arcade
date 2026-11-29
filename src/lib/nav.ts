export interface NavLink {
	label: string;
	href: '/' | '/crossword' | '/2048' | '/games/battleship' | '/about' | '/contact';
}

export const navLinks: NavLink[] = [
	{ label: 'home', href: '/' },
	{ label: 'crossword', href: '/crossword' },
	{ label: '2048', href: '/2048' },
	{ label: 'battleship', href: '/games/battleship' },
	{ label: 'about', href: '/about' },
	{ label: 'contact', href: '/contact' }
];
