# DEAL SLEUTH — Black Friday 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sybl2710-creator/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sybl2710-creator/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**DEAL SLEUTH** is a high-performance, real-time verified Black Friday & Cyber Monday 2026 deal finder built for the make.fun bounty.

## Overview

- **Verified Deals:** 31 curated deals across 5 top retailers (Amazon, Best Buy, Walmart, Target, B&H Photo).
- **Categories:** Audio, TVs, Laptops, Gaming, Smart Home, Kitchen, Wearables, Phones & Tablets, and Home.
- **Honest Signals:** Every deal is audited against historical street prices and categorized with explicit verdicts (*New Low*, *Strong Deal*, *Routine Sale*, or *Inflated*).
- **Architecture:** Zero runtime network requests. Pure static ES modules and CSS under `app/`, fully responsive for desktop and mobile viewports.

## Running Locally

```bash
# Start development server
node serve.ts --port 8085

# Build hand-in dossier
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Methodology

Deals were checked live on 27 November 2026 against official retail product pages and trusted holiday deal roundups (Tom's Guide, The Verge, CNET). Baseline "was" prices are verified against historical trackers to eliminate fake discounts.
