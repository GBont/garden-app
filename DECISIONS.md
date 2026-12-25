# Decisions

Entries are never rewritten. A changed decision gets a new entry that supersedes the old one.

## D001: Web app instead of native iOS app
- **Date:** 2026-12-25
- **Context:** A personal garden bloom app, used mainly on an iPhone. It must work offline, is view only, and has no backend.
- **Options:** (1) Installable web app in plain HTML/CSS/JS. (2) Native iOS app in SwiftUI.
- **Decision:** Installable web app.
- **Rationale:** Version 1 only displays data, so it needs no native-only features. A web app needs no App Store review or paid developer account, updates by publishing files, and has no build step.
- **Trade-offs:** Installed by hand through Safari's Share menu. Needs HTTPS hosting and one online visit before it works offline. iOS may clear stored files, which would need another online visit. No Home Screen widgets, and weaker system integration than native.
- **Status:** Accepted

Revisit if widgets, or photo and bloom logging on the phone, become important.

## D002: A status and source on every plant fact
- **Date:** 2026-12-25
- **Context:** Plant facts must never be guessed, and unknowns must be visible.
- **Options:** (1) Each fact holds a value, a status and source IDs. (2) Whole months only, with one source list per plant.
- **Decision:** Option 1. Status is `sourced`, `owner` or `unknown`. Bloom is a list of ranges in early, mid or late month, or whole months when the source is no more precise.
- **Rationale:** Shows which source backs which fact. Handles repeat flowering and ranges across New Year.
- **Trade-offs:** Longer to edit by hand, so a data checker is included.
- **Status:** Accepted

## D003: Season timeline with field guide symbols
- **Date:** 2026-12-25
- **Context:** The app opens on what is usually in bloom now.
- **Options:** (1) Field guide. (2) Colour beds. (3) Season timeline.
- **Decision:** Season timeline, with a line-drawn symbol per plant from the field guide direction and a drawn SVG illustration instead of a photo.
- **Rationale:** The owner's choice. Shows current bloom and gaps in the year together.
- **Trade-offs:** Denser than large tiles. Illustrations are stylised and cannot be used to identify plants.
- **Status:** Accepted

## D004: Host on GitHub Pages
- **Date:** 2026-12-25
- **Context:** Installing from Safari with offline use needs an HTTPS address.
- **Options:** (1) GitHub Pages. (2) Netlify or Cloudflare. (3) Decide later.
- **Decision:** GitHub Pages. Nothing is published until the owner approves it.
- **Rationale:** Free, and serves plain files without a build step.
- **Trade-offs:** On a free account the repository is public, including the plant list and location names. The app is served from a subfolder, so all paths must be relative.
- **Status:** Accepted

## D005: How to record plants known only by a general name
- **Date:** 2026-12-25
- **Context:** The plant list gives general Dutch names such as "clematis" or "tulpen", mostly without a species or cultivar.
- **Options:** (1) Assume the most common species. (2) Record group facts where a source gives them, and leave the rest unknown. (3) Leave everything unknown until the plant is identified.
- **Decision:** Option 2. A species is recorded only when the Dutch name points to one. A bloom range for a whole group is used and explained in the plant's notes. A colour is recorded only when a source gives one usual colour.
- **Rationale:** Useful from the start without guessing which plant is in the garden.
- **Trade-offs:** Group ranges are wide, so the app can list a plant as usually in bloom when this variety is not. Many bars are grey until the owner gives colours.
- **Status:** Under Review

## D006: App text and plant data in Dutch
- **Date:** 2026-12-25
- **Context:** Plant names were Dutch while the app was English, so an English VoiceOver voice could mispronounce them.
- **Options:** (1) Keep English. (2) Dutch only. (3) Both, with a switch.
- **Decision:** Option 2. The screens, dates, colours, plant notes and page language are Dutch. The project logs and code stay in English.
- **Rationale:** The owner asked for Dutch. One language keeps the app and `plants.json` simple.
- **Trade-offs:** Colours in `plants.json` must use the Dutch words listed in `app.js`, or the bar is grey.
- **Status:** Accepted

## D007: Offline use asks the network first
- **Date:** 2026-12-25
- **Context:** The app must work offline, and changed plant data must reach an installed app the next time it is online.
- **Options:** (1) Saved copy first, with a version number to raise at each change. (2) Network first, with the saved copy as fallback.
- **Decision:** Option 2 for the app and plant data, with a 3-second limit on a slow connection. Artwork uses the saved copy first and refreshes in the background. All artwork is saved at install.
- **Rationale:** No version number to forget when `plants.json` is edited.
- **Trade-offs:** Opening can take up to 3 seconds on a poor connection. Redrawn artwork appears the second time it is viewed.
- **Status:** Accepted

## D008: Miniature illustrations in the lists
- **Date:** 2026-12-25
- **Context:** The line-drawn symbols were a single colour, and many bars are grey because the flower colour is unknown. The owner asked for more colour.
- **Options:** (1) Keep the symbols. (2) Colour the symbols. (3) Show small versions of the illustrations.
- **Decision:** Option 3. This supersedes the symbol part of D003; the season timeline stays. A plant without an illustration still shows its symbol.
- **Rationale:** The owner's choice. Uses artwork that is already saved for offline use.
- **Trade-offs:** Bars are slightly shorter. Where the flower colour is unknown, the picture's colour is an example; only the plant screen says so.
- **Status:** Accepted
