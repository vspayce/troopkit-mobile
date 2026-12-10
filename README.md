# TroopKit Mobile

A free, phone-friendly way to use [TroopKit](https://www.troopkit.com). It's unofficial: it isn't made by or connected to TroopKit.

Parents open one link in any browser on any phone, sign in with their usual TroopKit access code, and get a layout made for small screens. There's nothing to install.

For Troops 2 & 7 the link is **https://troop2and7.pages.dev**.

## For parents

1. Open the troop's link on your phone.
2. Sign in with your TroopKit access code, or your username and password, the same as on TroopKit.
3. Optional: add it to your home screen so it opens like an app. On iPhone, tap Share → **Add to Home Screen**. On Android, tap ⋮ → **Add to Home screen**.

Everything you do there happens in TroopKit itself. Signing up, changing a sign-up, and adding events to your calendar all work as they do on the regular site.

## What it changes

- **Every page** fits the phone's width, with a menu bar that stays at the top.
- **Sign-in page:** just the sign-in box, big and easy to tap.
- **Home and Events:** each event is a card with the date and a colored status (Going, Not going, Needs reply), plus **Open** and **📅 Add** buttons. **📅 Add** offers the same calendar choices TroopKit does: Apple / iPhone, Google, Outlook and Yahoo. The month calendar is folded away.
- **Event page:** a **Sign up** box at the top with a button for each person in your family, showing their current status. The patrol roster is folded under "Who's signed up".
- **Sign-up page:** the description is folded, the attend / not-attend choices are big tap targets, the permission text is in a scrolling box, and Submit is a big button.

## Privacy

The site passes each page between your phone and TroopKit and rearranges it on the way. Nothing is saved: your sign-in and TroopKit's cookies go straight through to TroopKit and back to your phone. Search engines are told not to index it.

## Running it for your own troop

It's best run by the troop itself, under the troop's own Cloudflare account, so parents are trusting the troop rather than one person.

1. Make a free Cloudflare account for the troop.
2. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git**, and pick this repo (or your own copy of it).
3. Use these build settings:
   - Build command: `mkdir -p public/_tkm && cp troopkit-mobile.user.js public/_tkm/troopkit-mobile.js`
   - Build output directory: `public`
4. Optional: point a subdomain of the troop's website at it, such as `troopkit.yourtroop.org`, under **Custom domains**.

## What's in this repo

- `troopkit-mobile.user.js` is the phone layout. The site adds it to every TroopKit page.
- `functions/[[path]].js` is the pass-through that runs the site on Cloudflare Pages.

If TroopKit changes its pages, parts of this may stop working. Please open an issue if they do.
