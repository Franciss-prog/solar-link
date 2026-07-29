# ☀️ SolarLink

### AI-Powered Community Renewable Energy Exchange Platform

![SDG 7](https://img.shields.io/badge/SDG%207-Affordable%20%26%20Clean%20Energy-yellow)
![AI](https://img.shields.io/badge/AI-Forecasting%20%26%20Matching-purple)
![Blockchain](https://img.shields.io/badge/Blockchain-Enabled-blue)
![Type](https://img.shields.io/badge/Type-Frontend%20Simulation-orange)
![SvelteKit](https://img.shields.io/badge/Built%20with-SvelteKit-FF3E00)

---

## 🌍 The Problem

Many Filipino households are unable to benefit from renewable energy because
solar installations remain costly and inaccessible. Meanwhile, excess solar
energy generated within communities often goes underutilized due to the
absence of an efficient and transparent sharing mechanism.

The problem isn't the lack of renewable energy — it's the lack of
**community-based coordination, accessibility, and transparency** in
distributing its benefits.

- Solar installations remain financially inaccessible for many households.
- Excess renewable energy generated within communities is often underutilized.
- Communities continue relying heavily on conventional energy sources despite
  nearby renewable energy resources.
- There is no transparent, accessible mechanism for sharing renewable energy
  benefits locally.
- Existing solutions are centralized and difficult to implement at the
  community level.

---

## 💡 The Solution

**SolarLink** is a community-based renewable energy credit-sharing platform
that converts excess solar energy into transferable energy credits that can
be securely exchanged within local communities. By leveraging AI-powered
demand forecasting, smart credit matching, and blockchain-backed
transactions, SolarLink enables communities to maximize renewable energy
utilization, reduce dependence on conventional energy sources, and make
clean energy more accessible and affordable — without requiring direct
integration with utility providers.

> "SolarLink transforms excess solar energy into community-shared energy
> credits, making renewable energy more accessible, affordable, and
> transparent for everyone."

Note the scope: SolarLink shares the **value** of excess energy through
credits — it does not transfer electricity itself. That distinction is what
makes the concept technically feasible as a simulation and defensible as a
product idea.

---

## ⚡ Why This Isn't Just Net Metering

|                | Net Metering (existing) | SolarLink                  |
| -------------- | ----------------------- | -------------------------- |
| Beneficiary    | Homeowner only          | Entire community           |
| Structure      | Grid-centric            | Community-centric          |
| Value returned | Utility bill credits    | Renewable energy credits   |
| Matching       | None                    | AI demand forecasting      |
| Dependency     | Utility company         | Community-based            |
| Transparency   | Limited                 | Blockchain transaction log |

Net metering only benefits the solar panel owner through utility bill
credits. SolarLink expands those benefits to the entire community by enabling
transparent, AI-assisted sharing of renewable energy credits among
households and local institutions. **SolarLink isn't replacing net
metering — it's addressing the accessibility gap existing systems don't
solve.**

---

## ⚙️ How It Works (System Flow)

```
Solar Producers (Households / Establishments)
        ↓
   Excess Energy Detected
        ↓
 Energy Credits are Generated
        ↓
AI Forecasts Community Energy Demand & Supply
        ↓
Credits listed for sharing within the community
        ↓
Consumers purchase / use credits
        ↓
Blockchain validates transactions
        ↓
Smart Contracts finalize exchanges
        ↓
Transparent transaction logs
```

### Community energy cooperatives

Instead of one household trading with one buyer, SolarLink is designed
around **cooperatives** — groups of solar-producing homes pooling credits
that get distributed to nearby demand:

```
20 Solar Homes → Energy Cooperative → SolarLink
        ↓
   AI predicts demand
        ↓
Energy Credits Marketplace
        ↓
Schools · Barangays · MSMEs · Residents
        ↓
Blockchain Transactions
```

This also answers "what if nobody buys the credits?" — AI surfaces where
demand actually exists (e.g. _"The nearby barangay hall has high energy
demand this week"_) instead of leaving credits unsold.

---

## 🤖 AI Features

Kept intentionally minimal — not a feature-dump:

| Feature                           | What it does                                                                                                 | Example                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| **Smart Credit Matching**         | Recommends nearby users needing credits and optimal allocation across available community supply             | _"15 available energy credits can supply three nearby households this week."_ |
| **Demand Forecasting**            | Projects hourly/weekly community demand, flags peak consumption windows, and recommends a credit reservation | _"Evening is projected to be the highest-demand window — reserve 8 credits."_ |
| **Renewable Energy Insights**     | Surfaces consumption patterns, utilization rates, and energy-saving recommendations                          | _"Your household saved 18% more renewable energy this month."_                |
| **Energy Optimization Dashboard** | Displays credits earned, credits used, renewable energy contributions, and projected community demand        | Community-wide view of supply vs. demand                                      |

---

## 🔗 Blockchain — Simulated but Realistic

Blockchain here manages **credits and transactions**, not electricity or the
power grid — that's what keeps this technically feasible. The ledger records
three kinds of entries: shared credit transactions, community credit
allocations (how the pool distributes supply across contributors), and AI
recommendation logs (forecast output recorded for transparency).

- **Transparency** — All records are immutable and publicly verifiable.
- **Smart Contracts** — Automatically validate and finalize energy credit
  exchanges.
- **Security** — Prevents tampering of ledger records.
- **Decentralization** — Removes the need for a centralized intermediary for
  credit transfers.

---

## 🖥️ What the Simulation Includes

| Feature                                  | Description                                                                                                    | Status         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------- |
| **Energy Dashboard**                     | Simulated solar production, household consumption, and live credit balance                                     | ✅ Built       |
| **Credit Marketplace**                   | Browse and "purchase" energy credits from other simulated users                                                | ✅ Built       |
| **Transaction History**                  | Log of all simulated credit exchanges                                                                          | ✅ Built       |
| **Blockchain Ledger View**               | Visual representation of how transactions would be recorded                                                    | ✅ Built       |
| **Smart Contract Status**                | Confirmation flow of a simulated credit transfer                                                               | ✅ Built       |
| **Renewable Energy Insights**            | Simulated AI insights on usage, savings, and recommendations                                                   | 🚧 In progress |
| **Community Analytics**                  | Aggregated, community-wide credit and utilization stats                                                        | 🚧 In progress |
| **Smart Credit Matching**                | Simulated AI recommendation of buyer/seller matches                                                            | 🔜 Planned     |
| **Demand Forecasting**                   | Simulated hourly/weekly demand projection, peak-window detection, and recommended credit reservation           | ✅ Built       |
| **Cooperative / multi-buyer-type model** | Households, schools, barangays, small businesses, and boarding houses as distinct buyer-side participant types | ✅ Built       |

---

## 🎯 SDG 7 Alignment

SolarLink supports **UN Sustainable Development Goal 7: Affordable and Clean
Energy** by demonstrating how technology could:

- ☀️ Promote renewable energy adoption through community incentives
- ⚡ Improve local energy efficiency via AI-guided community sharing
- 💰 Make energy more affordable through transparent credit exchange
- 🌱 Reduce community dependence on fossil fuels and centralized utilities

---

## 🛠️ Tech Stack

| Layer              | Technology                                                     |
| ------------------ | -------------------------------------------------------------- |
| Frontend Framework | SvelteKit (Svelte 5, runes)                                    |
| Language           | TypeScript / JavaScript                                        |
| Styling            | Tailwind CSS 4                                                 |
| Package Manager    | Bun                                                            |
| Deployment         | Vercel                                                         |
| Simulation Data    | Hardcoded / randomly generated mock data                       |
| AI Layer           | Simulated client-side (rule-based mock outputs, no live model) |
| Blockchain UI      | Simulated ledger entries (no real chain)                       |

---

## 📁 Project Structure

```
solarlink/
├── src/
│   ├── routes/               # SvelteKit pages
│   │   ├── +page.svelte        # Energy dashboard
│   │   ├── simulation/         # Credit marketplace
│   │   ├── ledger/             # Blockchain ledger view
│   │   ├── contracts/          # Smart contract status
│   │   └── users/               # Sample household profiles
│   ├── lib/
│   │   ├── components/         # Reusable Svelte components
│   │   ├── data/                 # Simulated energy, user, and transaction data
│   │   ├── stores/               # Session-persisted app state
│   │   └── utils/                # Formatting helpers (e.g. currency)
│   └── app.css                # Tailwind entry point + design tokens
├── static/                    # Static assets
├── CLAUDE.md                  # Contributor / AI-agent rules for this repo
├── tailwind.config.js
├── svelte.config.js
└── README.md
```

---

## 🚀 Running the Project

```bash
# Install dependencies
bun install

# Start the development server
bun run dev

# Open in browser
http://localhost:5173
```

---

## ⚠️ Disclaimer

This is a **prototype simulation** for academic and demonstration purposes.
No real energy data, cryptocurrency, blockchain network, or AI model is
used. All values — including AI-style insights and forecasts — are
simulated to illustrate the SolarLink concept.

---

## 📄 License

MIT License — open for community use and contribution.
