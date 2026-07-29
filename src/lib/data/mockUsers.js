/** @typedef {'household' | 'school' | 'barangay' | 'business' | 'boarding_house'} UserType */

export const sampleUsers = [
	{
		slug: 'amina-khan',
		name: 'Amina Khan',
		area: 'North Block',
		type: 'household',
		walletCredits: 6.2
	},
	{
		slug: 'daniel-owusu',
		name: 'Daniel Owusu',
		area: 'River District',
		type: 'household',
		walletCredits: 3.8
	},
	{
		slug: 'maria-silva',
		name: 'Maria Silva',
		area: 'Sunset Ward',
		type: 'household',
		walletCredits: 8.4
	},
	{
		slug: 'lester',
		name: 'Lester',
		area: 'Central Heights',
		type: 'household',
		walletCredits: 2.5
	},
	{ slug: 'kyle', name: 'Kyle', area: 'East Garden', type: 'household', walletCredits: 5.1 },
	{
		slug: 'bagong-silang-elementary',
		name: 'Bagong Silang Elementary School',
		area: 'Purok 3',
		type: 'school',
		walletCredits: 4.6
	},
	{
		slug: 'barangay-san-isidro-hall',
		name: 'Barangay San Isidro Hall',
		area: 'San Isidro',
		type: 'barangay',
		walletCredits: 7.0
	},
	{
		slug: 'dela-cruz-bakery',
		name: 'Dela Cruz Bakery',
		area: 'Poblacion Market',
		type: 'business',
		walletCredits: 3.2
	},
	{
		slug: 'mabini-boarding-house',
		name: 'Mabini Boarding House',
		area: 'Mabini Street',
		type: 'boarding_house',
		walletCredits: 5.5
	}
];

/**
 * @param {string} slug
 */
export function getUserBySlug(slug) {
	return sampleUsers.find((user) => user.slug === slug) ?? null;
}
