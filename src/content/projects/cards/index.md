---
title: Cards
headline: Play Blackjack, Klondike and Cambio in the browser, or Cambio online with friends
slug: cards
category: games
summary: A pixel-art card game site with single-player Blackjack, Klondike Solitaire and Cambio, plus private online rooms where friends join Cambio by code or link, without accounts.
featured: false
order: 6
role: Solo project
# First and latest commits: 31 December 2026 and 1 January 2027.
dates: Dec 2026 – Jan 2027
tech: [TypeScript, React, Node.js, WebSockets, Vite, Vitest, Railway]
metrics:
  - Three playable games, one of them online
  - Online rooms for two to four players, with bots for empty seats and anyone away over 20 seconds
  - The server checks every move and never sends a player a card they shouldn't see
  - 146 automated tests, including full games played by bots
repo: https://github.com/LegendaryBean123/Cards
demo: https://cards-production-c1b80f70.up.railway.app
demoLabel: Play Cards
video: null
cover: ./cover.png
coverAlt: The start of a Cambio game on a burgundy pixel-art card table. Three bots, Ada, Bo and Cy, each have four face-down cards, and the player sees two of their own four cards above a Ready button, with the message Remember these.
status: in-progress
next:
  - Play with friends on real phones, then fix what comes up.
  - Add a turn timer, and a way for the host to remove someone from a room.
  - Possibly a shared Blackjack table for friends.
---

## Problem

I wanted a place to play card games with friends in the browser, with no accounts to create. The
hardest of the three games to put online is Cambio, a memory game where the lowest total wins. Most
cards are face down, and anyone can "snap" a matching card at any moment, even out of turn. An online
version has to keep those cards secret and be fair when two people act at almost the same time.

## Approach

- Wrote each game's rules as plain TypeScript with no screens, timers or networking. The browser uses
  them for single-player games, and the **same Cambio rules run on the server** for online ones.
- Gave every player, including bots, a view with only what they are allowed to know. Bots remember
  cards they have been shown, and easier bots forget sooner.
- Built a Node WebSocket server that holds the deck, checks every move and sends each player only
  their own view.
- Let players keep their seat through a dropped connection. After 20 seconds a bot plays for them
  until they return.
- Styled it as a pixel-art casino, with a different table color for each game, designed for phones
  first.
- Used Claude Code as an AI coding assistant.

## Results

- **Playable now:** Blackjack with play-money chips, Klondike with drag and drop and undo, and Cambio
  against one to three bots at three skill levels.
- **Online Cambio works** for two to four players, who join with a four-letter code or a link.
- **Tested:** 146 tests cover the rules, the bots and the rooms. Some play complete Cambio games with
  bots, and others check that hidden cards never reach the wrong player.

The live game runs on a free plan that sleeps when idle, so the first visit may take a few seconds.
Rooms are kept in memory, so updating the server closes any that are open.

## What I learned

**Being late isn't the same as being wrong.** A wrong snap costs a penalty card, but online, a correct
snap can arrive just after the discard has changed. Each move now says which version of the table the
player was looking at. If the card they meant to match is gone, the server drops the snap without a
penalty.

**Keep secrets on the server.** Hiding a card on screen isn't enough if the browser has already
received it. Sending each player only their own view solves that, and it keeps the bots honest too,
because they get the same view a person would.

**Separate the rules from everything else.** Because the rules never touch the screen or the network,
moving Cambio online didn't mean writing the game a second time.
