// Simulated demand forecasting — no real model, no external weather/grid
// data. A rule-based projection built from a typical residential daily load
// curve, applied to the current mock community size. See CLAUDE.md
// "Current known gaps" for why this stays client-side and rule-based.
import { sampleUsers } from './mockUsers';

/** @typedef {{ hour: number, label: string, projectedKwh: number }} HourlyEntry */
/** @typedef {{ id: string, label: string, hours: number[], avgKwh: number, totalKwh: number }} PeriodSummary */

const CREDIT_PER_KWH = 0.85;
const BASELINE_KWH_PER_MEMBER = 1.4;

// Relative demand multiplier per hour of day (0 = 12am ... 23 = 11pm),
// shaped like a typical household load curve: overnight trough, a small
// morning bump, a midday dip while solar output is highest, and the real
// peak in the evening.
const HOURLY_SHAPE = [
	0.55, 0.5, 0.45, 0.42, 0.45, 0.55, 0.72, 0.95, 0.85, 0.7, 0.62, 0.6, 0.58, 0.55, 0.58, 0.62, 0.7,
	0.85, 1.0, 1.15, 1.2, 1.05, 0.85, 0.65
];

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_MULTIPLIERS = [1.0, 0.98, 0.97, 1.0, 1.05, 1.15, 1.1];

const PERIOD_DEFINITIONS = [
	{ id: 'early-morning', label: 'Early Morning', hours: [0, 1, 2, 3, 4, 5] },
	{ id: 'morning', label: 'Morning', hours: [6, 7, 8, 9] },
	{ id: 'midday', label: 'Midday', hours: [10, 11, 12, 13, 14, 15] },
	{ id: 'evening', label: 'Evening', hours: [16, 17, 18, 19, 20, 21] },
	{ id: 'late-night', label: 'Late Night', hours: [22, 23] }
];

/** @param {number} hour */
function formatHourLabel(hour) {
	const period = hour >= 12 ? 'PM' : 'AM';
	const displayHour = hour % 12 === 0 ? 12 : hour % 12;
	return `${displayHour}${period}`;
}

function communityBaselineKwh() {
	return BASELINE_KWH_PER_MEMBER * Math.max(1, sampleUsers.length);
}

/**
 * A 24-hour projected community demand curve, in kWh, with a small amount
 * of simulated variance layered on top of the shape.
 */
export function generateHourlyForecast() {
	const baseline = communityBaselineKwh();

	return HOURLY_SHAPE.map((multiplier, hour) => {
		const noise = 0.92 + Math.random() * 0.16;
		return {
			hour,
			label: formatHourLabel(hour),
			projectedKwh: +(baseline * multiplier * noise).toFixed(1)
		};
	});
}

/**
 * Groups the hourly forecast into named day parts and ranks them by average
 * projected demand, so the two highest-demand windows can be surfaced as
 * "peak periods."
 * @param {HourlyEntry[]} hourlyForecast
 * @returns {PeriodSummary[]}
 */
export function summarizePeriods(hourlyForecast) {
	return PERIOD_DEFINITIONS.map((period) => {
		const values = period.hours.map((hour) => hourlyForecast[hour]?.projectedKwh ?? 0);
		const totalKwh = values.reduce((sum, value) => sum + value, 0);
		const avgKwh = totalKwh / values.length;

		return {
			id: period.id,
			label: period.label,
			hours: period.hours,
			avgKwh: +avgKwh.toFixed(1),
			totalKwh: +totalKwh.toFixed(1)
		};
	}).sort((a, b) => b.avgKwh - a.avgKwh);
}

/**
 * A simulated recommendation for how many credits the community pool
 * should hold in reserve ahead of its next projected peak window.
 * @param {PeriodSummary | null} peakPeriod
 */
export function recommendReservation(peakPeriod) {
	if (!peakPeriod) {
		return { recommendedCredits: 0, reason: 'No peak period detected in this forecast cycle.' };
	}

	const bufferShare = 0.3;
	const rawCredits = peakPeriod.totalKwh * bufferShare * CREDIT_PER_KWH;
	const recommendedCredits = Math.min(25, Math.max(3, Math.round(rawCredits)));

	return {
		recommendedCredits,
		reason: `${peakPeriod.label} is projected to be the highest-demand window this cycle, averaging ${peakPeriod.avgKwh} kWh/hour across ${sampleUsers.length} sample community members. Reserving credits now covers roughly a third of that window's projected draw.`
	};
}

/**
 * Classifies the current hour's projected demand relative to today's peak,
 * for a compact "Community Demand Level" readout (Low / Moderate / High /
 * Peak) rather than a raw kWh figure.
 * @param {HourlyEntry[]} hourlyForecast
 * @param {number} [hour]
 */
export function classifyDemandLevel(hourlyForecast, hour = new Date().getHours()) {
	const current = hourlyForecast.find((entry) => entry.hour === hour) ?? hourlyForecast[0];
	const maxKwh = Math.max(...hourlyForecast.map((entry) => entry.projectedKwh), 1);
	const ratio = current.projectedKwh / maxKwh;

	let label = 'Low';
	if (ratio >= 0.85) label = 'Peak';
	else if (ratio >= 0.6) label = 'High';
	else if (ratio >= 0.35) label = 'Moderate';

	return { label, ratio, projectedKwh: current.projectedKwh, hourLabel: current.label };
}

/**
 * A simulated 7-day community demand outlook, in total kWh per day.
 */
export function generateWeeklyOutlook() {
	const dailyBaseline = communityBaselineKwh() * 24 * 0.7;

	const days = DAY_LABELS.map((day, index) => {
		const noise = 0.94 + Math.random() * 0.12;
		return {
			day,
			projectedKwh: Math.round(dailyBaseline * DAY_MULTIPLIERS[index] * noise)
		};
	});

	const peakDay = [...days].sort((a, b) => b.projectedKwh - a.projectedKwh)[0] ?? null;

	return { days, peakDay };
}
