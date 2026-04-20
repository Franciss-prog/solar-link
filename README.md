# ☀️ SolarLink

### Community-Based Peer-to-Peer Renewable Energy Credit Sharing System

![SDG 7](https://img.shields.io/badge/SDG%207-Affordable%20%26%20Clean%20Energy-yellow)
![Blockchain](https://img.shields.io/badge/Blockchain-Enabled-blue)
![Type](https://img.shields.io/badge/Type-Frontend%20Simulation-orange)
![SvelteKit](https://img.shields.io/badge/Built%20with-SvelteKit-FF3E00)

---

## 🌍 The Problem

Many households **cannot afford solar panel installations**, while those that do often generate **excess energy that goes unused**. At the same time, entire communities remain dependent on expensive, non-renewable energy sources — not by choice, but by lack of access.

The result: wasted renewable energy on one end, and unaffordable energy bills on the other.

---

## 💡 The Solution

**SolarLink** is a simulated community-based platform that demonstrates how households with solar panels could share or sell excess energy credits to nearby users through a **peer-to-peer system**.

This project is a **frontend simulation built with SvelteKit and Tailwind CSS** — all energy readings, credit transactions, and blockchain logs are simulated on the client side to demonstrate the concept and user experience of such a platform.

---

## ⚙️ How It Works (Simulated Flow)

```
1. Solar user generates excess energy (simulated meter reading)
        ↓
2. System converts excess into Energy Credits
        ↓
3. Credits are listed on the SolarLink Marketplace
        ↓
4. Nearby users purchase or redeem credits
        ↓
5. Transaction is logged (simulated blockchain entry)
        ↓
6. Smart contract confirmation displayed ✅
```

---

## 🖥️ What the Simulation Includes

| Feature                    | Description                                                     |
| -------------------------- | --------------------------------------------------------------- |
| **Energy Dashboard**       | Displays simulated solar production and household consumption   |
| **Credit Marketplace**     | Browse and "purchase" energy credits from other simulated users |
| **Transaction History**    | View a log of all simulated credit exchanges                    |
| **Blockchain Ledger View** | Visual representation of how transactions would be recorded     |
| **Smart Contract Status**  | Shows confirmation flow of a simulated credit transfer          |

---

## 🔗 Blockchain — Simulated but Realistic

The blockchain layer is simulated on the frontend to demonstrate how it _would_ work in a real deployment:

- **Decentralization** — Credits flow directly between users, no central reseller
- **Transparency** — All transactions shown on a mock public ledger
- **Smart Contracts** — Automated transfer confirmation is visualized in the UI
- **Security** — Simulated tamper-proof log entries

---

## 🎯 SDG 7 Alignment

SolarLink supports **UN Sustainable Development Goal 7: Affordable and Clean Energy** by demonstrating how technology could:

- ☀️ Promote renewable energy adoption through solar incentives
- ⚡ Improve local energy efficiency via community sharing
- 💰 Make energy more affordable through peer-to-peer exchange
- 🌱 Reduce community dependence on fossil fuels

---

## 🛠️ Tech Stack

| Layer              | Technology                               |
| ------------------ | ---------------------------------------- |
| Frontend Framework | SvelteKit                                |
| Styling            | Tailwind CSS                             |
| Simulation Data    | Hardcoded / randomly generated mock data |
| Blockchain UI      | Simulated ledger entries (no real chain) |

---

## 📁 Project Structure

```
solarlink/
├── src/
│   ├── routes/          # SvelteKit pages (dashboard, marketplace, ledger)
│   ├── lib/
│   │   ├── components/  # Reusable Svelte components
│   │   └── data/        # Simulated energy and transaction data
│   └── app.css          # Tailwind CSS entry point
├── static/              # Static assets
├── tailwind.config.js
├── svelte.config.js
└── README.md
```

---

## 🚀 Running the Project

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Open in browser
http://localhost:5173
```

---

## ⚠️ Disclaimer

This is a **prototype simulation** for academic and demonstration purposes. No real energy data, cryptocurrency, or blockchain network is used. All values are simulated to illustrate the SolarLink concept.

---

## 📄 License

MIT License — open for community use and contribution.
