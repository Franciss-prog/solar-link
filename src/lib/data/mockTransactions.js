export const initialSellers = [
	{
		id: 'seller-pool-mendoza',
		name: 'Mendoza Rooftop Array',
		type: 'household',
		credits: 32,
		price: 1.24,
		distanceKm: 0.6
	},
	{
		id: 'seller-pool-barangay',
		name: 'Barangay Hall Solar Bank',
		type: 'cooperative',
		credits: 48,
		price: 1.3,
		distanceKm: 1.2
	},
	{
		id: 'seller-pool-school',
		name: 'Riverside Elementary Array',
		type: 'school',
		credits: 24,
		price: 1.28,
		distanceKm: 2.1
	},
	{
		id: 'seller-pool-sari',
		name: 'Santos Sari-Sari Store Panels',
		type: 'business',
		credits: 16,
		price: 1.35,
		distanceKm: 0.9
	}
];

export const seedTransactions = [
	{
		id: 'tx-001',
		timestamp: '2026-04-20 08:16',
		type: 'BUY',
		sender: 'Mendoza Rooftop Array',
		receiver: 'You',
		credits: 4,
		pricePerCredit: 1.24
	},
	{
		id: 'tx-002',
		timestamp: '2026-04-20 09:42',
		type: 'BUY',
		sender: 'Barangay Hall Solar Bank',
		receiver: 'You',
		credits: 2,
		pricePerCredit: 1.3
	},
	{
		id: 'tx-003',
		timestamp: '2026-04-20 11:05',
		type: 'BUY',
		sender: 'Riverside Elementary Array',
		receiver: 'You',
		credits: 3,
		pricePerCredit: 1.28
	}
];

export const seedContracts = [
	{
		id: 'sc-431-A',
		parties: 'Amina Household ↔ Mendoza Rooftop Array',
		status: 'Confirmed',
		progress: 100
	},
	{
		id: 'sc-278-B',
		parties: 'Amina Household ↔ Barangay Hall Solar Bank',
		status: 'Pending',
		progress: 52
	},
	{
		id: 'sc-112-C',
		parties: 'Amina Household ↔ Riverside Elementary Array',
		status: 'Executed',
		progress: 100
	},
	{
		id: 'sc-901-D',
		parties: 'Amina Household ↔ Santos Sari-Sari Store Panels',
		status: 'Pending',
		progress: 33
	}
];
