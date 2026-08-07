<script>
	// @ts-nocheck
	import Bell from 'lucide-svelte/icons/bell';
	import Zap from 'lucide-svelte/icons/zap';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import Users from 'lucide-svelte/icons/users';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Store from 'lucide-svelte/icons/store';
	import Bot from 'lucide-svelte/icons/bot';
	import FileText from 'lucide-svelte/icons/file-text';
	import ArrowUpRight from 'lucide-svelte/icons/arrow-up-right';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import Plus from 'lucide-svelte/icons/plus';
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import CalendarClock from 'lucide-svelte/icons/calendar-clock';
	import { walletCredits, communityMembers } from '$stores/simulation';
	import { authSession } from '$stores/auth';
	import { mobileActivityLog } from '$stores/mobile';
	import { generateHourlyForecast, classifyDemandLevel } from '$data/mockForecast';
	import { baseEnergyState } from '$data/mockEnergy';

	const hourlyForecast = generateHourlyForecast();
	const demand = classifyDemandLevel(hourlyForecast);
	const maxHourlyKwh = Math.max(...hourlyForecast.map((entry) => entry.projectedKwh), 1);
	const utilizationPct = Math.min(
		100,
		Math.round((baseEnergyState.householdConsumed / baseEnergyState.solarGenerated) * 100)
	);

	const greetingName = $derived($authSession.user?.name ?? 'Guest');
	const activeConsumers = $derived($communityMembers.length);

	// Same scoring the Marketplace uses, so the numbers line up if the user
	// follows a card over there — highest-need neighbors first, top 3.
	function needsFor(member) {
		return Math.max(1, Math.min(10, Math.round(8 - member.walletCredits)));
	}
	const communityNeeds = $derived(
		[...$communityMembers]
			.map((member) => ({ ...member, needs: needsFor(member) }))
			.sort((a, b) => b.needs - a.needs)
			.slice(0, 3)
	);

	const creditsToday = $derived(Math.max(1, Math.round($walletCredits * 0.05 * 10) / 10));

	function initialsOf(name) {
		const parts = name.trim().split(/\s+/).filter(Boolean);
		const first = parts[0]?.[0] ?? 'G';
		const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
		return (first + last).toUpperCase();
	}

	function greetingPeriod() {
		const h = new Date().getHours();
		if (h < 12) return 'Good Morning';
		if (h < 18) return 'Good Afternoon';
		return 'Good Evening';
	}

	function timeAgo(ts) {
		const mins = Math.floor((Date.now() - ts) / 60000);
		if (mins < 1) return 'just now';
		if (mins < 60) return `${mins}m ago`;
		const hours = Math.floor(mins / 60);
		if (hours < 24) return `${hours}h ago`;
		return `${Math.floor(hours / 24)}d ago`;
	}

	const activityMeta = {
		generate: { Icon: Zap, cls: 'ios-activity-generate' },
		transfer: { Icon: ArrowLeftRight, cls: 'ios-activity-transfer' },
		ai: { Icon: Bot, cls: 'ios-activity-ai' },
		reserve: { Icon: CalendarClock, cls: 'ios-activity-reserve' }
	};

	const quickActions = [
		{ href: '/generate', label: 'Generate', icon: Zap, primary: true },
		{ href: '/marketplace', label: 'Market', icon: Store, primary: false },
		{ href: '/ai-matching', label: 'AI Match', icon: Bot, primary: false },
		{ href: '/ledger', label: 'Ledger', icon: FileText, primary: false },
		{ href: '/forecast', label: 'Insights', icon: TrendingUp, primary: false }
	];
</script>

<div class="ios-page">
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-avatar" aria-hidden="true">{initialsOf(greetingName)}</div>
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">{greetingPeriod()}</span>
					<h1 class="ios-large-title">{greetingName}</h1>
				</div>
			</div>
			<button type="button" aria-label="Notifications" class="ios-notif-btn">
				<Bell size={22} strokeWidth={2.4} />
				<span class="ios-notif-dot" aria-hidden="true"></span>
			</button>
		</div>
	</header>

	<section class="ios-section ios-section-first">
		<div class="ios-hero-card">
			<svg
				class="ios-hero-shape"
				viewBox="0 0 410 246"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<path
					d="M293.057 0.5H35.5C16.17 0.5 0.5 16.17 0.5 35.5V210.5C0.5 229.83 16.17 245.5 35.5 245.5H374C393.33 245.5 409 229.83 409 210.5V127.5V101.5C409 82.17 393.33 66.5 374 66.5H362.943C344.435 66.5 329.12 51.9738 328 33.5C326.88 15.0262 311.565 0.5 293.057 0.5Z"
					fill="#534ab7"
				/>
			</svg>
			<span class="ios-hero-watermark" aria-hidden="true">
				<Zap size={150} strokeWidth={1.3} />
			</span>
			<a href="/generate" class="ios-hero-btn" aria-label="Generate credits">
				<Zap size={22} strokeWidth={2.2} />
				<span class="ios-hero-btn-plus" aria-hidden="true"><Plus size={11} strokeWidth={3} /></span>
			</a>
			<div class="ios-hero-top">
				<div class="ios-hero-label">
					<Zap size={15} strokeWidth={2} />
					<span>Energy credits</span>
				</div>
				<div class="ios-hero-amount-row">
					<p class="ios-hero-amount">{$walletCredits.toFixed(1)}</p>
					<span class="ios-hero-trend">
						<ArrowUpRight size={14} strokeWidth={2.4} />
						{creditsToday.toFixed(1)} today
					</span>
				</div>
			</div>
		</div>
	</section>

	<div class="ios-dashboard-grid">
		<div class="ios-dashboard-main">
			<section class="ios-section">
				<div class="ios-section-head">
					<h2 class="ios-section-header ios-section-header-inline">Overview</h2>
					<a href="/insights" class="ios-see-all">
						See all
						<ChevronRight size={14} strokeWidth={2} />
					</a>
				</div>
				<div class="ios-overview-grid">
					<div class="ios-overview-card">
						<div class="ios-card-top-row">
							<TrendingUp size={18} strokeWidth={1.8} />
						</div>
						<p class="ios-card-label">Community demand</p>
						<p class="ios-card-value">{demand.label}</p>
					</div>
					<div class="ios-overview-card">
						<div class="ios-card-top-row">
							<Users size={18} strokeWidth={1.8} />
						</div>
						<p class="ios-card-label">Active consumers</p>
						<p class="ios-card-value">{activeConsumers} online</p>
					</div>
					<div class="ios-overview-card ios-overview-span2">
						<div class="ios-progress-row">
							<div class="ios-progress-left">
								<span class="ios-progress-icon" aria-hidden="true">
									<Leaf size={16} strokeWidth={1.8} />
								</span>
								<span>Renewable utilization</span>
							</div>
							<span class="ios-progress-value">{utilizationPct}%</span>
						</div>
						<div class="ios-progress-track">
							<div class="ios-progress-fill" style="width: {utilizationPct}%"></div>
						</div>
					</div>
				</div>
			</section>

			<section class="ios-section">
				<h2 class="ios-section-header">Quick Actions</h2>
				<div class="ios-quick-actions">
					{#each quickActions as action}
						{@const Icon = action.icon}
						<a href={action.href} class="ios-action-item">
							<span
								class="ios-action-tile"
								class:ios-action-tile-primary={action.primary}
								class:ios-action-tile-secondary={!action.primary}
							>
								<Icon size={21} strokeWidth={2} />
							</span>
							<span class="ios-action-label">{action.label}</span>
						</a>
					{/each}
				</div>
			</section>

			<section class="ios-section ios-section-last">
				<div class="ios-section-head">
					<h2 class="ios-section-header ios-section-header-inline">Community Needs</h2>
					<a href="/marketplace" class="ios-see-all">
						See all
						<ChevronRight size={14} strokeWidth={2} />
					</a>
				</div>
				<div class="ios-group">
					{#each communityNeeds as member, i (member.slug)}
						{#if i > 0}<div class="ios-separator"></div>{/if}
						<div class="ios-row ios-row-activity">
							<span class="ios-activity-tile ios-activity-transfer" aria-hidden="true">
								<Users size={16} strokeWidth={1.9} />
							</span>
							<span class="ios-row-label ios-row-label-full">
								{member.name} needs {member.needs} credits
							</span>
							<a href="/transfer/{member.slug}?credits={member.needs}" class="ios-see-all">
								Send
							</a>
						</div>
					{/each}
				</div>
			</section>
		</div>

		<div class="ios-dashboard-aside">
			<section class="ios-section">
				<div class="ios-section-head">
					<h2 class="ios-section-header ios-section-header-inline">Recent Activity</h2>
					<a href="/transactions" class="ios-see-all">See All</a>
				</div>
				<div class="ios-group">
					{#if $mobileActivityLog.length === 0}
						<div class="ios-empty-row">
							<span class="ios-activity-tile ios-activity-generate" aria-hidden="true">
								<Zap size={16} strokeWidth={1.9} />
							</span>
							<span>No activity yet — try generating some credits.</span>
						</div>
					{:else}
						{#each $mobileActivityLog as entry, i (entry.id)}
							{#if i > 0}<div class="ios-separator"></div>{/if}
							{@const meta = activityMeta[entry.type] ?? activityMeta.generate}
							{@const TypeIcon = meta.Icon}
							<div class="ios-row ios-row-activity">
								<span class="ios-activity-tile {meta.cls}" aria-hidden="true">
									<TypeIcon size={16} strokeWidth={1.9} />
								</span>
								<span class="ios-row-label ios-row-label-full">{entry.text}</span>
								<span class="ios-row-meta">{timeAgo(entry.timestamp)}</span>
							</div>
						{/each}
					{/if}
				</div>
			</section>

			<section class="ios-section ios-section-last">
				<div class="ios-section-head">
					<h2 class="ios-section-header ios-section-header-inline">Today's Forecast</h2>
					<a href="/forecast" class="ios-see-all">
						Details
						<ChevronRight size={14} strokeWidth={2} />
					</a>
				</div>
				<div class="ios-chart-card">
					<div class="ios-chart-bars">
						{#each hourlyForecast as entry (entry.hour)}
							<div
								class="ios-bar"
								style={`height:${Math.max(4, (entry.projectedKwh / maxHourlyKwh) * 100)}%`}
								title={`${entry.label}: ${entry.projectedKwh} kWh`}
							></div>
						{/each}
					</div>
					<div class="ios-chart-axis">
						<span>12AM</span>
						<span>12PM</span>
						<span>11PM</span>
					</div>
				</div>
			</section>
		</div>
	</div>
</div>

<style>
	.ios-page {
		background: #f8f9fc;
		min-height: 100%;
		padding-bottom: 32px;
		font-family: -apple-system, 'SF Pro Text', 'Inter', system-ui, sans-serif;
		-webkit-font-smoothing: antialiased;

		--ios-purple: #534ab7;
		--ios-brass: #fca921;
		--ios-label: #1a1a24;
		--ios-label-secondary: rgba(60, 60, 67, 0.62);
		--ios-label-tertiary: rgba(60, 60, 67, 0.34);
		--ios-separator: rgba(60, 60, 67, 0.12);
		--ios-fill: rgba(120, 120, 128, 0.12);
		--ios-card: #ffffff;
		--ios-card-radius: 16px;
	}

	.ios-nav-bar {
		background: transparent;
		padding: 14px 20px 12px;
	}

	.ios-nav-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.ios-nav-identity {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.ios-avatar {
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 50%;
		background: var(--ios-purple);
		color: #ffffff;
		font-weight: 600;
		font-size: 15px;
		flex-shrink: 0;
	}

	.ios-nav-titles {
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.ios-nav-subtitle {
		font-size: 13px;
		font-weight: 400;
		color: var(--ios-label-secondary);
		line-height: 1.3;
	}

	.ios-large-title {
		font-size: 28px;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.1;
		color: var(--ios-label);
		margin: 0;
	}

	.ios-notif-btn {
		position: relative;
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		border-radius: 50%;
		background: var(--ios-card);
		border: none;
		color: var(--ios-label);
		cursor: pointer;
		flex-shrink: 0;
	}

	.ios-notif-dot {
		position: absolute;
		top: 9px;
		right: 10px;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--ios-brass);
		border: 2px solid var(--ios-card);
	}

	.ios-section {
		padding: 0 16px;
		margin-top: 16px;
	}

	.ios-section-first {
		margin-top: 4px;
	}

	.ios-section-last {
		margin-bottom: 8px;
	}

	.ios-section-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 8px;
	}

	.ios-section-header {
		font-size: 14px;
		font-weight: 600;
		color: var(--ios-label);
		margin: 0 4px 8px;
		line-height: 1.4;
	}

	.ios-section-header-inline {
		margin-bottom: 0;
	}

	.ios-see-all {
		font-size: 14px;
		font-weight: 500;
		display: inline-flex;
		align-items: center;
		gap: 2px;
		color: var(--ios-purple);
		text-decoration: none;
	}

	.ios-hero-card {
		position: relative;
		height: 206px;
		border-radius: 22px;
		overflow: hidden;
		/* Background matches the page canvas so nothing shows behind the
		   clipped SVG folder shape. */
		background: #f8f9fc;
	}

	.ios-hero-shape {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
	}

	.ios-hero-watermark {
		position: absolute;
		right: -26px;
		bottom: -30px;
		color: rgba(255, 255, 255, 0.1);
		transform: rotate(-14deg);
		pointer-events: none;
		z-index: 0;
	}

	.ios-hero-top {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 6px;
		padding: 20px;
		height: 100%;
	}

	.ios-hero-label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: rgba(255, 255, 255, 0.82);
		font-size: 13px;
		font-weight: 500;
	}

	.ios-hero-amount-row {
		display: flex;
		align-items: baseline;
		gap: 10px;
	}

	.ios-hero-amount {
		font-size: 58px;
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1;
		color: #ffffff;
		margin: 0;
		font-variant-numeric: tabular-nums;
	}

	.ios-hero-trend {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		font-size: 13px;
		font-weight: 600;
		color: #fca921;
	}

	.ios-hero-btn {
		position: absolute;
		top: 0;
		right: 12px;
		z-index: 20;
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		border-radius: 50%;
		background: #fca921;
		color: #170a38;
	}

	.ios-hero-btn-plus {
		position: absolute;
		top: -3px;
		right: -3px;
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: #ffffff;
		color: #fca921;
	}

	.ios-overview-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}

	.ios-overview-card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 14px;
		background: var(--ios-card);
		border-radius: 14px;
	}

	.ios-overview-span2 {
		grid-column: span 2;
	}

	.ios-card-top-row {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 10px;
		background: var(--ios-purple);
		color: #ffffff;
		margin-bottom: 4px;
	}

	.ios-card-label {
		font-size: 12px;
		font-weight: 500;
		color: var(--ios-label-secondary);
		margin: 0;
	}

	.ios-card-value {
		font-size: 19px;
		font-weight: 700;
		color: var(--ios-label);
		margin: 0;
	}

	.ios-progress-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 4px;
	}

	.ios-progress-left {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--ios-label-secondary);
		font-size: 13px;
		font-weight: 500;
	}

	.ios-progress-icon {
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border-radius: 9px;
		background: var(--ios-purple);
		color: #ffffff;
		flex-shrink: 0;
	}

	.ios-progress-value {
		font-weight: 700;
		font-size: 14px;
		color: var(--ios-label);
	}

	.ios-progress-track {
		height: 7px;
		border-radius: 999px;
		background: rgba(120, 120, 128, 0.16);
		overflow: hidden;
	}

	.ios-progress-fill {
		height: 100%;
		border-radius: 999px;
		background: var(--ios-purple);
		transition: width 300ms ease-out;
	}

	.ios-quick-actions {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 6px;
	}

	.ios-action-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		text-decoration: none;
		color: var(--ios-label);
	}

	.ios-action-tile {
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border-radius: 50%;
	}

	.ios-action-tile-primary {
		background: #fca921;
		color: #170a38;
	}

	.ios-action-tile-secondary {
		background: #ece8fb;
		color: var(--ios-purple);
	}

	.ios-action-label {
		font-size: 11px;
		font-weight: 500;
		color: var(--ios-label-secondary);
		text-align: center;
		line-height: 1.2;
	}

	.ios-group {
		background: var(--ios-card);
		border-radius: 14px;
		overflow: hidden;
	}

	.ios-separator {
		height: 0.5px;
		background: var(--ios-separator);
		margin-left: 60px;
	}

	.ios-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 14px;
		min-height: 46px;
	}

	.ios-row-activity {
		align-items: center;
	}

	.ios-activity-tile {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 10px;
		flex-shrink: 0;
	}

	.ios-activity-generate {
		background: rgba(252, 169, 33, 0.16);
		color: #fca921;
	}

	.ios-activity-transfer {
		background: rgba(83, 74, 183, 0.14);
		color: var(--ios-purple);
	}

	.ios-activity-ai {
		background: rgba(83, 74, 183, 0.14);
		color: var(--ios-purple);
	}

	.ios-activity-reserve {
		background: rgba(60, 60, 67, 0.08);
		color: var(--ios-label-secondary);
	}

	.ios-row-label {
		flex: 1;
		font-size: 15px;
		font-weight: 400;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-row-label-full {
		font-size: 14px;
	}

	.ios-row-meta {
		font-size: 12px;
		color: var(--ios-label-tertiary);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.ios-empty-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px 14px;
		font-size: 14px;
		color: var(--ios-label-secondary);
	}

	/* Today's Forecast mini chart — same bar-chart pattern as the Forecast
	   page, sized down for the aside rail. */
	.ios-chart-card {
		background: var(--ios-card);
		border-radius: 14px;
		padding: 14px;
	}

	.ios-chart-bars {
		display: flex;
		align-items: flex-end;
		gap: 2px;
		height: 72px;
	}

	.ios-bar {
		width: 100%;
		border-radius: 4px 4px 2px 2px;
		background: rgba(83, 74, 183, 0.35);
		transition: height var(--duration-fill, 400ms) ease-out;
	}

	.ios-chart-axis {
		display: flex;
		justify-content: space-between;
		margin-top: 8px;
		font-size: 10px;
		color: var(--ios-label-tertiary);
	}

	/* Tablet/desktop passthrough — same background swap every other page
	   already does at this breakpoint, so Home's canvas doesn't seam
	   against the shared layout's lg:bg-page-muted wrapper. Phone width
	   (below 768px) keeps the iOS off-white untouched. */
	@media (min-width: 768px) {
		.ios-page {
			background: var(--color-page-muted);
		}
	}

	/* Desktop — the phone-width column gets room to breathe: a taller hero,
	   a wider overview grid, and roomier list rows instead of a stretched
	   single column. */
	@media (min-width: 1024px) {
		.ios-nav-bar {
			padding: 24px 4px 16px;
		}

		.ios-large-title {
			font-size: 34px;
		}

		.ios-section {
			padding: 0 4px;
		}

		.ios-hero-card {
			height: 240px;
		}

		.ios-hero-amount {
			font-size: 68px;
		}

		.ios-overview-grid {
			grid-template-columns: repeat(2, 1fr);
			gap: 14px;
		}

		.ios-overview-span2 {
			grid-column: span 2;
		}

		.ios-overview-card {
			padding: 18px;
		}

		.ios-quick-actions {
			gap: 18px;
		}

		.ios-action-tile {
			width: 58px;
			height: 58px;
		}

		.ios-row {
			padding: 14px 18px;
		}

		/* Hero stays full width; below it the page splits into a main column
		   (Overview + Quick Actions) and a persistent Recent Activity rail,
		   instead of one narrow stacked column with empty space on the right. */
		.ios-dashboard-grid {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 360px;
			gap: 0 28px;
			align-items: start;
		}
	}

	/* Very wide screens: the full-bleed main column has room for a third
	   overview card per row instead of stretching two cards edge to edge. */
	@media (min-width: 1440px) {
		.ios-overview-grid {
			grid-template-columns: repeat(3, 1fr);
		}

		.ios-overview-span2 {
			grid-column: span 1;
		}

		.ios-dashboard-grid {
			grid-template-columns: minmax(0, 1fr) 420px;
		}
	}
</style>
