export const initialSellers = [
	{ id: 'seller-main', name: 'Main Solar Hub', credits: 120, price: 1.3, distanceKm: 0.0 }
];

export const seedTransactions = [
	{
		id: 'tx-001',
		timestamp: '2026-04-20 08:16',
		type: 'BUY',
		sender: 'Main Solar Hub',
		receiver: 'You',
		credits: 4,
		pricePerCredit: 1.3
	},
	{
		id: 'tx-002',
		timestamp: '2026-04-20 09:42',
		type: 'BUY',
		sender: 'Main Solar Hub',
		receiver: 'You',
		credits: 2,
		pricePerCredit: 1.3
	},
	{
		id: 'tx-003',
		timestamp: '2026-04-20 11:05',
		type: 'BUY',
		sender: 'Main Solar Hub',
		receiver: 'You',
		credits: 3,
		pricePerCredit: 1.3
	}
];

export const seedContracts = [
	{
		id: 'sc-431-A',
		parties: 'Amina Household ↔ Main Solar Hub',
		status: 'Confirmed',
		progress: 100
	},
	{
		id: 'sc-278-B',
		parties: 'Amina Household ↔ Main Solar Hub',
		status: 'Pending',
		progress: 52
	},
	{
		id: 'sc-112-C',
		parties: 'Amina Household ↔ Main Solar Hub',
		status: 'Executed',
		progress: 100
	},
	{
		id: 'sc-901-D',
		parties: 'Amina Household ↔ Main Solar Hub',
		status: 'Pending',
		progress: 33
	}
];
