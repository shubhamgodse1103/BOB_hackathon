# Digital Twin Implementation Guide

## 1. Purpose of this document

This file is the full A-to-Z implementation note for the current `Digital Twin` project.

It explains:

- what problem the project is solving
- what data is being used
- how the data pipeline works
- how the digital twin is built
- how the rule-based detection engine works
- how the money-flow and identity-trust layers are combined
- what UI pages are implemented
- what is real in the current build
- what is still proxy-based or future-ready
- which files are responsible for which behavior

This document is meant for:

- hackathon presentation preparation
- internal handoff
- future development
- debugging
- explaining the system to judges, teammates, or mentors

---

## 2. Problem statement the project is solving

The original challenge is around `Identity Trust, Protection & Safety`.

The project aims to design a privacy-first, risk-based framework that:

- protects customer identities across digital channels
- continuously validates trust, not only at login
- detects risky identity events such as:
  - new device usage
  - suspicious recovery attempts
  - onboarding anomalies
  - abnormal behavior
  - trusted-context drift
- triggers real-time verification only when risk is elevated

While understanding the problem and the available data, the implementation evolved into a stronger position:

> Do not only look at identity in isolation.  
> Follow the money movement, then use identity and trust signals to explain the movement.

So the current system is best described as:

> A digital twin investigation platform that combines money-flow analysis, transit-account indicators, identity trust, and explainable risk decisions.

---

## 3. Core idea behind the current solution

The system does **not** just say:

- new device = risky
- new location = risky
- high amount = risky

Instead, the system tries to answer:

1. Is this event unusual for this specific customer twin?
2. Is this account behaving like a transit or mule-like account?
3. Does the money trail itself look suspicious?
4. Do identity, trust, journey, and network signals strengthen the case?
5. What should the platform do right now?

The final output is an explainable action:

- `allow`
- `monitor`
- `step_up`
- `restrict`
- `deny`

---

## 4. High-level architecture

The implemented architecture is:

```text
Transaction / Identity Event
        ->
Context Builder
        ->
Signal Extractor
        ->
Rule Engine
        ->
Layer 1: Transaction Screening
        ->
Layer 2: Transit Detection
        ->
Layer 3: Money Flow Analysis
        ->
Layer 4: Identity & Trust
        ->
Layer 5: Network Analysis
        ->
Layer 6: Risk Aggregation
        ->
Decision Engine
        ->
Dashboard / Simulator Output
```

### Why this architecture was chosen

This architecture is better than a direct `if/else risk engine` because:

- it is cleaner to maintain
- it is auditable
- it is explainable
- it separates raw facts from rules
- it can grow into a larger bank-grade system
- it matches the linked synthetic data better

---

## 5. Repo-level implementation summary

The current repo contains:

- a React + Vite frontend
- generated JSON twin/demo data
- a Python data-generation pipeline
- a TypeScript detection runtime
- a transaction simulator
- an investigation dashboard
- product/story pages aligned to the actual implementation

The app is a local demo product today, but the internal architecture is designed so it can later sit behind:

- real APIs
- streaming events
- a core banking event bus
- case-management workflows

---

## 6. Tech stack actually used

### Frontend

- `React 18`
- `TypeScript`
- `Vite 6`
- `Tailwind CSS 4`
- `Recharts`
- `lucide-react`

### Data engineering

- `Python`
- `pandas`
- `NumPy`

### Runtime model

- local generated JSON fixtures
- TypeScript rule engine
- explainable layered scoring

### Build and scripts

- `npm run dev`
- `npm run build`
- `npm run generate:data`

---

## 7. Datasets currently used

The user collected and moved the useful data into the repo so the implementation could use the full ecosystem instead of only a small subset.

The current system is based on these linked data sources:

1. `customer_master.csv`
2. `account_master.csv`
3. `device_registry.csv`
4. `location_registry.csv`
5. `beneficiary_registry.csv`
6. `identity_events.csv`
7. `customer_journeys.csv`
8. `digital_twin_features.csv`
9. `network_features.csv`
10. `trust_history.csv`

### What each source contributes

#### `customer_master.csv`

Used for:

- identity basics
- age and segment hints
- occupation/income context
- KYC posture
- relationship age

#### `account_master.csv`

Used for:

- account type
- account status
- balance-related context
- account-level posture

#### `device_registry.csv`

Used for:

- known device list
- primary device status
- device trust
- rooted device flags
- device familiarity baseline

#### `location_registry.csv`

Used for:

- home location
- trusted location set
- location trust
- location drift checks

#### `beneficiary_registry.csv`

Used for:

- known beneficiaries
- repeat beneficiary behavior
- beneficiary diversity
- suspicious beneficiary context

#### `identity_events.csv`

Used for:

- event history
- journey examples
- scoring scenarios
- event sampling and demos

#### `customer_journeys.csv`

Used for:

- journey risk posture
- sequence pattern understanding
- onboarding / recovery / beneficiary-change context

#### `digital_twin_features.csv`

Used for:

- amount bands
- behavior baselines
- typical timing
- confidence and rhythm shaping

#### `network_features.csv`

Used for:

- network risk score
- fan-in / fan-out style enrichment
- exposure and connected-risk context

#### `trust_history.csv`

Used for:

- trust trend
- trust decline signals
- twin-level trust history visualization

---

## 8. Data volume currently reflected in the app

Based on generated summary output:

- `100,000` customers
- `100,000` accounts
- `1,200,904` linked events / transactions in the current sample corpus
- `200,214` devices
- `200,011` locations
- `100,712` beneficiaries
- `60,000` trust-series records
- `10` linked source files

Date range currently represented:

- start: `2014-01-06`
- end: `2026-06-16`

Note:

- the frontend does **not** load all raw CSVs directly
- the Python pipeline converts raw sources into compact generated JSON outputs for app consumption

---

## 9. Generated data artifacts

The Python pipeline produces frontend-ready outputs under:

`src/app/data/generated/`

Current outputs include:

1. `personas.json`
2. `customer_profiles.json`
3. `account_profiles.json`
4. `risk_events.json`
5. `dashboard_summary.json`
6. `manifest.json`

### Purpose of each output

#### `personas.json`

Contains derived persona definitions such as:

- label
- story
- amount bands
- preferred channels
- recovery sensitivity
- device tolerance
- step-up thresholds

#### `customer_profiles.json`

This is the main digital twin dataset.

Each customer twin includes:

- static profile
- persona assignment
- behavioral baseline
- financial rhythm
- device baseline
- location baseline
- beneficiary baseline
- journey baseline
- network baseline
- trust history
- explainability fields

#### `account_profiles.json`

Contains account-level summary data such as:

- average balance
- channel mix
- debit behavior
- network risk score
- beneficiary count

#### `risk_events.json`

Contains scenario-ready events used by:

- Home spotlight
- Use Cases page
- Dashboard event selector
- scoring demos

#### `dashboard_summary.json`

Contains:

- sample counts
- headline metrics
- journey counts
- persona counts

#### `manifest.json`

Acts as generated metadata and traceability for the derived outputs.

---

## 10. Persona model currently used

The system currently uses four personas:

1. `Mobile Native Explorer`
2. `Structured Professional`
3. `Senior Steady-State`
4. `Business Operator`

### Why personas exist

Personas are not used as simple labels for storytelling only.

They are used to shape:

- amount tolerance
- device tolerance
- recovery sensitivity
- step-up thresholds
- typical trust posture
- expected rhythm

### Example logic difference

A new device for:

- a mobile-native user may be less suspicious
- a senior steady-state user may be more suspicious

A large transfer for:

- a business operator may still fit the baseline
- a low-variance customer may be abnormal

This is the key point behind digital twin behavior:

> same event, different meaning depending on the twin

---

## 11. Structure of a digital twin profile

The main TypeScript contract is `CustomerTwinProfile`.

Each twin includes the following major sections:

### Static identity profile

Examples:

- age
- occupation
- income band
- account type
- KYC level
- relationship years

### Behavioral baseline

Examples:

- transactions observed
- preferred channel
- median transaction hour
- amount bands
- counterparty diversity
- burst ratio
- night event ratio

### Financial rhythm baseline

Examples:

- salary-like months
- pension-like months
- EMI-like behavior
- recurring obligations
- transfer ratio
- UPI ratio

### Device baseline

Examples:

- preferred devices
- device count
- average trust score
- rooted device count
- tolerance for new device usage

### Location baseline

Examples:

- home city / state
- trusted locations
- travel tolerance
- average location trust

### Beneficiary baseline

Examples:

- unique beneficiaries
- repeat beneficiary ratio
- top beneficiary list

### Journey baseline

Examples:

- average journey risk
- risky journey count
- top journey type

### Network baseline

Examples:

- network risk score
- transaction count
- unique beneficiaries

### Risk tolerance profile

Examples:

- step-up threshold
- recovery sensitivity
- privacy mode

### Explainability fields

Examples:

- what looks normal
- what looks abnormal
- persona reasoning evidence

---

## 12. Type contracts currently implemented

Main app types are defined in:

`src/app/types/identity.ts`

Important contracts include:

- `PersonaProfile`
- `CustomerTwinProfile`
- `AccountProfile`
- `TransactionEvent`
- `RiskSignal`
- `RiskDecision`
- `OnboardingAssessment`
- `DashboardSummary`
- `TransactionSimulationInput`
- `DetectionAlert`
- `RiskContext`
- `SignalMap`
- `RuleDefinition`
- `TriggeredRule`
- `LayerAssessment`
- `Flow`
- `TransitMetrics`

Why this matters:

- the app is not just passing loose objects around
- data shape is formalized
- frontend, rule engine, simulator, and dashboard all work on a shared contract

---

## 13. Detection engine design

The detection engine is not a giant block of hardcoded conditions.

It is broken into modules.

### Current module structure

Under `src/app/lib/` the key logic includes:

- `contextBuilder.ts`
- `signalExtractor.ts`
- `ruleCatalog.ts`
- `ruleEngine.ts`
- `decisionEngine.ts`
- `riskEngine.ts`
- `muleLayerEngine.ts`
- `flowTracker.ts`
- `detectionRuntime.ts`

---

## 14. Context Builder

File:

`src/app/lib/contextBuilder.ts`

### Purpose

The raw incoming event is not enough to decide risk.

Example raw event:

```json
{
  "customer_id": "CUST_001",
  "amount": 180000,
  "device_id": "DEV_X",
  "location_id": "LOC_Y"
}
```

This alone cannot answer:

- is the device known?
- is the location trusted?
- is the amount normal for this person?
- is trust declining?
- is the journey risky?

So the Context Builder enriches the event into a full `RiskContext`.

### Context sections built

- event
- customer
- account
- device
- location
- beneficiary
- twin
- trust
- journey
- network
- flow
- original profile

### Why this step is mandatory

Without context:

- signals are weak
- rules become shallow
- the engine becomes generic

With context:

- the engine can compare event vs twin
- rules become meaningful
- explanations become credible

---

## 15. Signal Extractor

File:

`src/app/lib/signalExtractor.ts`

### Purpose

Signals are reusable facts extracted from the context.

This avoids writing all logic directly inside rules.

### Example signal groups

#### Device signals

- `device_new`
- `device_primary`
- `device_rooted`
- `device_trust_low`
- `device_compromised`

#### Location signals

- `location_new`
- `location_home`
- `location_trust_low`
- `location_drift`

#### Behavioral signals

- `amount_deviation_ratio`
- `amount_spike`
- `amount_shift`
- `velocity_spike`
- `balance_shock`
- `activity_shift`
- `time_anomaly`
- `night_activity`

#### Trust signals

- `trust_decline`
- `trust_low`
- `trust_stable`

#### Journey signals

- `recovery_flow`
- `device_change_flow`
- `beneficiary_add_flow`
- `high_risk_journey`
- `journey_watch`

#### Transit and flow signals

- `pass_through_risk`
- `retention_low`
- `holding_duration_short`
- `transit_repetition`
- `source_diversity_high`
- `destination_diversity_high`
- `route_reuse`
- `hop_count_high`
- `flow_similarity_high`

#### Network signals

- `network_risk_high`
- `beneficiary_concentration`
- `fan_in_high`
- `fan_out_high`
- `network_centrality_high`

#### Identity-proofing signals

- `weak_kyc`
- `income_mismatch`
- `baseline_gap`
- `source_risk_high`
- `source_risk_medium`

### Why signals matter

One signal can be reused by many rules.

For example:

- `device_new` can matter in payment, recovery, onboarding, and login scenarios

That makes the engine:

- modular
- reusable
- easier to extend

---

## 16. Rule Engine

Files:

- `src/app/lib/ruleCatalog.ts`
- `src/app/lib/ruleEngine.ts`

### Purpose

The rule catalog stores deterministic rule definitions.

The rule engine:

1. receives `RiskContext`
2. receives `SignalMap`
3. evaluates rule definitions
4. returns triggered rules

### Why this approach is good

Compared to a giant hardcoded scoring block, this is:

- cleaner
- auditable
- easier to explain
- easier to tune
- closer to enterprise fraud platforms

---

## 17. Money-flow and mule layers

Files:

- `src/app/lib/flowTracker.ts`
- `src/app/lib/muleLayerEngine.ts`

### Why money-flow was added

A pure identity engine is not enough for suspicious account / mule style behavior.

Example:

- money arrives
- money leaves quickly
- account retains very little
- path repeats

Even if:

- device is trusted
- location is trusted
- identity does not look broken

the money behavior can still be suspicious.

### That is why the platform now includes these layers

#### Layer 1: Transaction Screening

Answers:

- should this event be investigated?

Looks at:

- amount spike
- velocity spike
- balance shock
- activity shift

#### Layer 2: Transit Detection

Answers:

- is this account acting like a transit account?

Looks at:

- pass-through ratio
- retention ratio
- holding duration
- transit repetition

#### Layer 3: Money Flow Analysis

Answers:

- what does the money path look like?

Looks at:

- source diversity
- destination diversity
- route reuse
- hop count
- similarity proxies

#### Layer 4: Identity & Trust

Answers:

- does identity context make the event more suspicious or less suspicious?

Looks at:

- device risk
- location drift
- recovery posture
- trust decline
- journey risk

#### Layer 5: Network Analysis

Answers:

- does this account sit inside a risky broader graph?

Looks at:

- fan-in
- fan-out
- beneficiary concentration
- centrality-style proxies
- connected network risk

#### Layer 6: Aggregation

Combines layer outputs into a final overall score and action.

---

## 18. Flow entity and transit metrics

Current types:

- `Flow`
- `TransitMetrics`

### Flow entity includes

- flow id
- source account
- current account
- destination account
- amount
- start time
- optional end time
- path

### Transit metrics include

- incoming total
- outgoing total
- pass-through ratio
- retention ratio
- holding duration in minutes
- transit cycle count
- source diversity
- destination diversity
- route reuse score
- hop count

### Important honesty note

Layer 2 and Layer 3 are implemented, but they are still strongest as:

- tracked flow entities
- derived flow indicators
- proxy-based money intelligence from the available synthetic ecosystem

They are **not yet** the same as a full raw-ledger graph reconstruction engine.

This is important to say honestly during presentation.

Recommended wording:

> Current implementation uses tracked flow entities and derived transaction-flow indicators from available synthetic data. The architecture is designed to support direct ledger-based flow analysis when richer event history or bank-stream integration becomes available.

---

## 19. Risk scoring and decisions

Files:

- `src/app/lib/riskEngine.ts`
- `src/app/lib/decisionEngine.ts`

### What happens in scoring

1. Build context
2. Extract signals
3. Evaluate rules
4. Assess layer scores
5. Aggregate overall score
6. Convert score into action
7. Return explanation objects

### Current output format includes

- `action`
- `riskScore`
- `riskLevel`
- `triggeredSignals`
- `personaComparison`
- `recommendedVerification`
- `summary`
- `layerBreakdown`

### Final possible actions

- `allow`
- `monitor`
- `step_up`
- `restrict`
- `deny`

### Why this is useful

The app is not only producing a number.

It produces:

- operational decision
- reason behind that decision
- human-readable explanation
- dashboard-friendly investigation data

---

## 20. Onboarding assessment support

The project also includes onboarding assessment logic.

File:

`src/app/lib/riskEngine.ts`

Function:

- `assessOnboarding(customerId)`

### What it does

It creates a synthetic onboarding assessment grounded in:

- KYC posture
- device trust
- location trust
- baseline maturity
- journey risk
- network posture

### Why this matters

The original problem statement explicitly included:

- suspicious onboarding
- KYC fraud

So this was made a first-class supported scenario in the current implementation.

---

## 21. Detection runtime

File:

`src/app/lib/detectionRuntime.ts`

### Purpose

This connects the simulator and dashboard with the scoring engine.

It supports:

- seed alert generation
- simulation-to-alert conversion
- live demo flow

### Why this matters

This is what makes the app feel interactive instead of static:

- a transaction is created in the simulator
- detection runs immediately
- an alert is created
- the dashboard can show that alert

---

## 22. App data loading

File:

`src/app/data/demoData.ts`

### What it does

This file imports generated JSON and exposes app-level helpers:

- `personas`
- `customerProfiles`
- `accountProfiles`
- `riskEvents`
- `dashboardSummary`
- `customerProfileMap`
- `accountProfileMap`
- `getCustomerEvents()`
- `getPersonaProfiles()`

This is the bridge between:

- generated data layer
- frontend pages
- scoring engine

---

## 23. Python data-generation pipeline

Script:

`scripts/generate_identity_twin_data.py`

### Main role of the script

It transforms raw CSVs into compact application-ready JSON.

### Main responsibilities

- read linked source datasets
- normalize customer/account relationships
- derive persona-level patterns
- build customer twin profiles
- build account summaries
- generate event scenarios
- generate dashboard summary artifacts
- write frontend-consumable outputs

### Why this was necessary

Loading raw huge CSV files directly inside the React app would be:

- inefficient
- messy
- slow
- hard to maintain

The pipeline makes the frontend lightweight and demo-friendly.

---

## 24. Current UI pages and what each page does

The app is a single-page product shell controlled from:

`src/app/App.tsx`

Current pages include:

1. Home
2. Simulator
3. Solution
4. Features
5. Architecture
6. Use Cases
7. Dashboard
8. Technology

---

## 25. Home page

File:

`src/app/components/HomePage.tsx`

### Current purpose

The Home page now explains the **actual** product, not a generic concept.

### Current behavior

- shows headline metrics from generated data
- shows persona-switching spotlight
- visualizes trust score
- compares normal vs elevated event outcomes
- explains why the twin feels real
- emphasizes linked dataset scale and layered detection

### Key improvement from older prototype

Earlier the app behaved more like a visual prototype.

Now the Home page is aligned with:

- generated data
- personas
- trust baselines
- explainable scoring

---

## 26. Transaction Simulator page

File:

`src/app/components/TransactionSimulatorPage.tsx`

### Current purpose

This page acts like a lightweight customer transaction interface.

### What the user can simulate

- transfer
- beneficiary add
- password reset
- device change
- login

### Adjustable inputs

- customer
- event type
- amount
- time
- new device vs known device
- home location vs unfamiliar location
- new beneficiary vs known beneficiary

### What happens after submission

- event is sent into detection runtime
- decision is computed
- layer breakdown is shown
- triggered signals are shown
- flow and transit metrics are shown
- alert is pushed to dashboard

### Why this page is important

This page demonstrates real-time-like behavior in a demo-safe way.

It proves the app is not just showing static cards.

---

## 27. Dashboard page

File:

`src/app/components/DashboardPage.tsx`

### Current purpose

This is the investigation command center.

### Major sections currently implemented

- trust score and action summary cards
- source/sender/receiver flow graph
- transit snapshot
- flow metrics
- trust trend chart
- risk posture radar
- layered investigation breakdown
- triggered rules and reasoning
- live alert queue
- onboarding and journey posture
- trusted device matrix
- rhythm / recurring obligation view
- persona fit explanation

### Important point

This is no longer a fake generic dashboard.

It is directly driven by:

- customer twin data
- selected events
- scoring engine outputs
- live alerts created by the simulator

---

## 28. Solution page

File:

`src/app/components/SolutionPage.tsx`

### Current purpose

This page explains the implemented product logic.

### What it now communicates

- context first
- signal-driven rules
- money flow plus identity trust
- actionable decisions
- six-layer investigation stack
- current build honesty around strengths and limits

### Why this was changed

Earlier content was still closer to an old generic security story.

It was updated to align with:

- digital twin
- money-flow logic
- explainable layered scoring

---

## 29. Features page

File:

`src/app/components/FeaturesPage.tsx`

### Current purpose

This page lists capabilities that actually exist in the build.

### Current feature themes

- linked data foundation
- context builder
- signal extraction layer
- transit and flow intelligence
- digital twin identity trust
- explainable decisions
- investigation dashboard
- simulator-to-detection loop

### Why this matters

It avoids fake claims like:

- huge ML pipelines
- enterprise streaming clusters
- unsupported biometrics stacks

Instead it reflects the current implementation truthfully.

---

## 30. Use Cases page

File:

`src/app/components/UseCasesPage.tsx`

### Current purpose

This page shows implemented scenarios instead of only descriptive marketing examples.

### Current scenario style

Each use case is tied to:

- a real generated customer twin
- a real scored event
- an action
- triggered signals
- risk tags
- layer response
- platform explanation

### Covered scenario types

- suspicious recovery
- new device risk
- beneficiary anomaly
- transaction anomaly
- onboarding/KYC assessment
- identity-drift style journeys

---

## 31. Technology page

File:

`src/app/components/TechnologyPage.tsx`

### Current purpose

This page now reflects the **actual** stack.

### It now describes

- React + TypeScript + Vite
- Tailwind + Recharts + Lucide
- Python + pandas + NumPy data pipeline
- TypeScript detection runtime
- generated JSON delivery model
- current runtime truth

### Why it was changed

Earlier it claimed many things not actually implemented, such as:

- PyTorch
- Kafka
- Kubernetes
- large-scale enterprise services

These were removed to keep the story honest and strong.

---

## 32. Architecture page

File:

`src/app/components/ArchitecturePage.tsx`

### Current purpose

This page communicates the layered system design.

It has already been updated earlier to reflect the new architecture direction instead of older generic trust-screening language.

---

## 33. Navigation and live state flow

File:

`src/app/App.tsx`

### Current behavior

App state currently tracks:

- active page
- live alerts

### Important flow

When simulator creates an alert:

1. `handleAlertCreated()` updates app-level alert state
2. dashboard receives this live alert list
3. dashboard renders the latest events in the live queue

This creates a coherent product demo flow.

---

## 34. Current risks addressed by the solution

Based on current implementation, the product addresses:

- Account Takeover (ATO)
- KYC Fraud
- Suspicious Account Recovery
- New Device Risk
- Behavioral Anomalies
- Beneficiary anomalies
- Identity trust drift
- Suspicious transaction / transit behavior
- Mule-like or transit-account indicators
- Network-linked suspicious behavior

### Partially represented today

- Insider Threats
- Privileged Access Misuse

These are not the strongest focus of the current build and should not be oversold.

The current build is strongest in:

- customer identity trust
- suspicious digital journeys
- suspicious account behavior
- money-flow and transit logic

---

## 35. What is fully real today vs what is still proxy-based

### Strong and real today

- linked multi-file data foundation
- generated customer twins
- persona-aware baseline logic
- context builder
- signal extractor
- deterministic rules
- explainable decisions
- onboarding assessment
- simulator-to-dashboard flow
- layered investigation outputs
- dashboard storytelling and drilldown

### Real but still maturing

- transit metrics
- flow tracker
- route/path analysis
- mule-like layer scoring

These are implemented, but they still rely partly on:

- derived indicators
- synthetic assumptions
- proxy representations from available data

### Not yet fully implemented as enterprise-grade realtime infrastructure

- live bank integration
- external APIs
- real streaming bus
- raw ledger graph reconstruction at production scale
- analyst case workflow backend

This is okay for the current stage. The architecture is already ready for that evolution.

---

## 36. Honest presentation guidance

### Best framing for judges

Good positioning:

> Digital Twin is a context-first, explainable risk investigation platform that uses linked identity, trust, and account-behavior data to build customer twins. It scores suspicious journeys through layered money-flow, transit, identity, and network analysis, then returns an operational decision with clear reasoning.

### Good honesty statement

> The current build uses generated linked data, explainable rules, and tracked flow indicators. It is already strong for digital twin trust scoring and investigation storytelling, while Layer 2 and Layer 3 are designed to become even stronger when direct ledger or realtime banking streams are connected.

### What not to oversell

Do not claim:

- full production realtime ingestion
- complete direct bank integration
- fully built enterprise network graph backend
- heavy ML models if not actually used

---

## 37. Files most important for further development

### Data generation

- `scripts/generate_identity_twin_data.py`

### App data bridge

- `src/app/data/demoData.ts`

### Type system

- `src/app/types/identity.ts`

### Core engine

- `src/app/lib/contextBuilder.ts`
- `src/app/lib/signalExtractor.ts`
- `src/app/lib/ruleCatalog.ts`
- `src/app/lib/ruleEngine.ts`
- `src/app/lib/decisionEngine.ts`
- `src/app/lib/riskEngine.ts`
- `src/app/lib/muleLayerEngine.ts`
- `src/app/lib/flowTracker.ts`
- `src/app/lib/detectionRuntime.ts`

### Product UI

- `src/app/components/HomePage.tsx`
- `src/app/components/TransactionSimulatorPage.tsx`
- `src/app/components/SolutionPage.tsx`
- `src/app/components/FeaturesPage.tsx`
- `src/app/components/ArchitecturePage.tsx`
- `src/app/components/UseCasesPage.tsx`
- `src/app/components/DashboardPage.tsx`
- `src/app/components/TechnologyPage.tsx`
- `src/app/components/Navigation.tsx`

### App shell

- `src/app/App.tsx`

---

## 38. Build and run instructions

From the project root:

```powershell
npm install
npm run generate:data
npm run dev
```

For production build:

```powershell
npm run build
```

Current known build status:

- build passes
- there is still a chunk-size warning from Vite for large frontend bundle size

---

## 39. Known issues already fixed during this phase

During implementation, several UI/runtime issues were cleaned up, including:

- missing icon import crashes like `Shield is not defined`
- missing icon import crashes like `RefreshCw is not defined`
- invalid generated JSON issues
- old fake content mismatches across pages
- old naming mismatches such as `FundTrace` vs `Digital Twin`

The current build has been aligned around the `Digital Twin` product identity.

---

## 40. Recommended next steps

If development continues, the strongest next upgrades are:

### Priority 1: Stronger Layer 2 and Layer 3

- use richer transaction history
- reconstruct more direct money trails
- improve pass-through evidence
- improve retention evidence
- improve actual holding-duration evidence

### Priority 2: Backend/API layer

- replace local JSON access with endpoints
- expose event scoring APIs
- expose customer and alert APIs

### Priority 3: Realtime integration path

- connect transaction intake to a stream or webhook
- run scoring on incoming events
- push alerts into dashboard automatically

### Priority 4: Investigation workflow

- analyst case notes
- alert acknowledgement
- case status
- evidence export

### Priority 5: Enterprise extension

- employee / insider journey modeling
- privileged access misuse support
- role-based enterprise trust twins

---

## 41. Short final project summary

`Digital Twin` is now much more than a visual prototype.

The project currently includes:

- a linked multi-dataset foundation
- generated persona-aware customer twins
- a context-first scoring pipeline
- reusable signals
- deterministic explainable rules
- layered investigation across screening, transit, flow, identity, and network logic
- onboarding assessment
- transaction simulator
- alert-producing detection runtime
- investigation dashboard
- product pages aligned with the actual implementation

The strongest part of the current build is:

- explainable digital twin trust scoring grounded in linked synthetic banking data

The biggest future opportunity is:

- making money-flow and transit layers even more direct with richer ledger-style event evidence

---

## 42. One-line positioning statement

> Digital Twin is a context-first, explainable banking trust and investigation platform that builds customer digital twins from linked behavioral data, follows suspicious account movement through layered money-flow and identity analysis, and returns real-time operational decisions with clear reasoning.
