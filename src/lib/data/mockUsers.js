export const sampleUsers = [
	{ slug: 'amina-khan', name: 'Amina Khan', area: 'North Block', walletCredits: 6.2 },
	{ slug: 'daniel-owusu', name: 'Daniel Owusu', area: 'River District', walletCredits: 3.8 },
	{ slug: 'maria-silva', name: 'Maria Silva', area: 'Sunset Ward', walletCredits: 8.4 },
	{ slug: 'lester', name: 'Lester', area: 'Central Heights', walletCredits: 2.5 },
	{ slug: 'kyle', name: 'Kyle', area: 'East Garden', walletCredits: 5.1 }
];

export function getUserBySlug(slug) {
	return sampleUsers.find((user) => user.slug === slug) ?? null;
}
