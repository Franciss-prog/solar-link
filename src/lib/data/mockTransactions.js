export const initialSellers = [
	{ id: 'seller-1', name: 'Ravi Kumar', credits: 18, price: 1.8, distanceKm: 0.9 },
	{ id: 'seller-2', name: 'Lina Park', credits: 26, price: 1.6, distanceKm: 1.2 },
	{ id: 'seller-3', name: 'Maya Chen', credits: 14, price: 2.1, distanceKm: 2.4 },
	{ id: 'seller-4', name: 'Noah Williams', credits: 30, price: 1.7, distanceKm: 3.1 },
	{ id: 'seller-5', name: 'Fatima Yusuf', credits: 22, price: 1.9, distanceKm: 1.8 },
	{ id: 'seller-6', name: 'Diego Alvarez', credits: 12, price: 1.5, distanceKm: 4.6 },
	{ id: 'seller-7', name: 'Sana Rahman', credits: 28, price: 2.2, distanceKm: 2.9 },
	{ id: 'seller-8', name: 'Priya Nair', credits: 16, price: 1.4, distanceKm: 0.7 }
];

export const seedTransactions = [
	{
		id: 'tx-001',
		timestamp: '2026-04-20 08:16',
		type: 'BUY',
		sender: 'Lina Park',
		receiver: 'You',
		credits: 4,
		pricePerCredit: 1.6
	},
	{
		id: 'tx-002',
		timestamp: '2026-04-20 09:42',
		type: 'SHARE',
		sender: 'You',
		receiver: 'Community Pool',
		credits: 2,
		pricePerCredit: 0
	},
	{
		id: 'tx-003',
		timestamp: '2026-04-20 11:05',
		type: 'BUY',
		sender: 'Ravi Kumar',
		receiver: 'You',
		credits: 3,
		pricePerCredit: 1.8
	}
];

export const seedContracts = [
	{
		id: 'sc-431-A',
		parties: 'Amina Household ↔ Lina Park',
		status: 'Confirmed',
		progress: 100
	},
	{
		id: 'sc-278-B',
		parties: 'Amina Household ↔ Ravi Kumar',
		status: 'Pending',
		progress: 52
	},
	{
		id: 'sc-112-C',
		parties: 'Amina Household ↔ Community Pool',
		status: 'Executed',
		progress: 100
	},
	{
		id: 'sc-901-D',
		parties: 'Amina Household ↔ Noah Williams',
		status: 'Pending',
		progress: 33
	}
];
