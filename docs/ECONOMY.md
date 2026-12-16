# Virtual Economy Design — SNAKE: Evolution Adventure

This document is the source of truth for currencies, pricing rules and the
anti-pay-to-win policy. The implementation lives in `js/shop.js` (catalog,
packs, rotation, audit) with balance numbers in `js/config.js`.

## Currencies

| Currency | How players get it | What it buys | Trusted? |
| --- | --- | --- | --- |
| **Coins** | Runs, missions, check-ins, boss defeats (device-local prototype today; server-validated ledger planned) | Cosmetic frames, trails, emotes, solo supplies | Earned, soft currency |
| **Gems** | Real-money purchase through the platform store (App Store / Google Play — external integration) | Cosmetic-only catalog entries and starter packs | Premium, requires server-side receipt validation |

Coins and gems never convert into each other at an exploitable rate, and
neither currency modifies combat statistics.

## Purchasable packs

`Shop.packs()` defines the gem bundles (pouch / chest / vault) with a bonus
amount on larger packs. `Shop.firstPurchaseBonus()` grants extra gems once per
account after the first completed purchase. Prices and product IDs are display
placeholders until the store product catalog (external) is configured; the
server must validate receipts before granting gems.

## Shop rotation

`Shop.rotation(date)` returns a deterministic featured selection for a UTC
date: the same items appear for every player on that day, no server round-trip
required. Rotation only affects presentation order — prices never change mid-
rotation.

## Anti-pay-to-win rules

Enforced by `Shop.auditPayToWin()` (unit-test.js + CI):

1. Every entry priced in **gems** must be `category: 'cosmetic'`.
2. No catalog entry may expose a combat-stat field (speed, boost, shield,
   magnet, damage, score multipliers, extra segments, …).
3. Cosmetic means visual only: skins, trails, emotes, profile frames.
4. Balance numbers that affect combat (`js/config.js` evolution, boss, snake
   blocks) are never written by shop purchases.
5. Solo supplies remain earnable through play; any convenience sold must not
   enter the authoritative multiplayer simulation.

Violations fail CI, so a future catalog edit cannot quietly introduce paid
advantage.

## Local vs trusted state

Today coins, check-ins and missions are **device-local prototypes** (`js/quests.js`,
`js/retention.js`, `js/season.js`). The server-side claim ledger
(`server/api.js`, see `server/API.md`) mirrors these rules with durable,
idempotent transactions so rewards can become cross-device and trusted without
changing what players see.
