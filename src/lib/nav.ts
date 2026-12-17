export interface NavLink {
	label: string;
	href: '/' | '/games' | '/high-score' | '/chat' | '/about' | '/contact';
	/** Other paths that count as this section (e.g. every game under "games"). */
	also?: string[];
}

export const navLinks: NavLink[] = [
	{ label: 'home', href: '/' },
	{ label: 'games', href: '/games', also: ['/crossword', '/2048'] },
	{ label: 'scores', href: '/high-score' },
	{ label: 'chat', href: '/chat' },
	{ label: 'about', href: '/about' },
	{ label: 'contact', href: '/contact' }
];
