# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two equally primary audiences, both simulated Filipino community participants:

- **Household prosumers** — households with solar installations who generate
  excess energy, convert it into credits, and sell into the community pool.
- **Community buyers** — households without solar, plus institutions
  (schools, barangays, MSMEs/small businesses, cooperatives) who purchase
  credits to offset conventional energy use.

Today only households have a full buyer-side user POV with a dedicated page
(`users/[slug]`); schools, barangays, and businesses exist only as pool
contributors (sellers), not as buyers with their own page — see
`CLAUDE.md`'s "Current known gaps."

## Product Purpose

SolarLink is a frontend simulation demonstrating a community-based renewable
energy credit-sharing platform: it converts excess solar energy into
transferable "energy credits" that can be exchanged locally, coordinated by
simulated AI demand-matching and recorded on a simulated blockchain ledger.
Success is a coherent, convincing demonstration of the concept end-to-end —
not real energy transfer, real AI, or a real chain.

## Positioning

Not net metering. Net metering returns value only to the individual
panel-owning homeowner, via the utility. SolarLink pools excess solar credits
from many producers into a community-wide marketplace, uses AI-style demand
matching to route credits to where local demand actually exists (a school, a
barangay hall, a neighboring household), and makes every exchange visible
through a public ledger — without requiring integration with a utility
provider.

## Operating Context

- A prospective buyer or seller browses a marketplace of listed credits from
  a **Community Energy Pool** of multiple contributors (households,
  cooperatives, schools, businesses) — never a single centralized hub.
- Transactions simulate a flow: excess energy → credits generated → AI
  demand forecast/matching → listed in marketplace → purchased → blockchain
  validation → smart contract finalization → transaction log.
- All monetary values are Philippine Peso; all data is client-side
  mock/random generation with no real backend.

## Capabilities and Constraints

Built today (per README status table): Energy Dashboard, Credit
Marketplace, Transaction History, Blockchain Ledger View, Smart Contract
Status flow, Community page (community-wide analytics, in progress per
README but present as a route).

In progress / planned, not yet real: Renewable Energy Insights (rule-based
mock text, not a model), Smart Credit Matching (planned, not implemented),
full cooperative/multi-buyer-type model where schools/barangays/MSMEs are
buyers with their own pages (currently sellers-only).

Hard constraint: no real backend, database, blockchain SDK, or LLM call —
every "AI" and "blockchain" feature must stay a client-side simulation
(see `CLAUDE.md` Rule 1 and the AI-features note under "Current known
gaps").

## Evidence on Hand

No real user data, testimonials, partner institutions, or case studies.
All energy, user, and transaction data in `src/lib/data/` is fabricated
mock/seed data for demonstration purposes; do not treat it as evidence or
extend it as if it were real. The README's "Disclaimer" section states this
explicitly.

## Product Principles

1. Simulate convincingly, but never silently imply reality — every AI and
   blockchain surface should read as a believable simulation of a real
   system, not claim to be one.
2. Community over individual — design decisions should reinforce the pooled,
   multi-contributor cooperative model over a single buyer/single seller
   transaction.
3. Transparency is a feature, not decoration — the ledger and transaction
   history exist to make the "why trust this system" case, so they should
   stay legible and prominent.
4. Both sides of the market matter — prosumer (selling) and buyer
   (consuming) experiences are equally primary; don't let one atrophy while
   building out the other.
5. This is a demonstration artifact — clarity and credibility of the concept
   for an academic/demo audience outweighs production-grade scale or
   real-world integration concerns.

## Accessibility & Inclusion

No product-specific accessibility requirement established yet.
