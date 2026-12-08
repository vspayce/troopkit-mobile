# TroopKit Mobile

An unofficial add-on that makes [TroopKit](https://www.troopkit.com) easy to use on an iPhone. It isn't made by or connected to TroopKit.

It runs inside Safari on your own phone and rearranges TroopKit's pages as they load. Your login goes straight to TroopKit, as usual. Nothing passes through any other server, and nothing is stored.

## What it changes

- **Every page** fits the phone's width, with a menu bar that stays at the top.
- **Home and Events:** each event is a card with the date and a colored status (Going, Not going, Needs reply), plus **Open** and **📅 Add** buttons. The month calendar is folded away.
- **Event page:** a **Sign up** box at the top with a button for each person in your family, showing their current status. The patrol roster is folded under "Who's signed up".
- **Sign-up page:** the description is folded, the attend / not-attend choices are big tap targets, the permission text is in a scrolling box, and Submit is a big button.

## Install on iPhone

1. Install **Userscripts** (free) from the App Store and open it once.
2. In Settings → Apps → Safari → Extensions → **Userscripts**, turn it on.
3. In Safari, open this link: <https://raw.githubusercontent.com/vspayce/troopkit-mobile/main/troopkit-mobile.user.js>
   Tap the icon at the left of the address bar, then **Userscripts**, then **Install**.
   (Or save `troopkit-mobile.user.js` into the folder you picked in the Userscripts app.)
4. Go to troopkit.com. Tap the same icon, then **Userscripts**, and choose **Always Allow on This Website**.
5. Log in as usual.

## Optional: choose the calendar for "📅 Add"

On its own, iPhone puts calendar files in your default calendar and doesn't let you choose. The **📅 Add** button instead sends the event to a shortcut called **Add Troop Event**, which asks which calendar to use. To build it in the Shortcuts app:

1. Tap **+** and name the shortcut exactly **Add Troop Event**.
2. Add **Get Dictionary from Input**, with its input set to **Shortcut Input**.
3. Add five **Get Dictionary Value** actions, one each for the keys `title`, `start`, `end`, `location` and `notes`. Each should read from the Dictionary made in step 2.
4. Add **Add New Event** and tap **Show More**. Set Title, Location, Start Date, End Date and Notes to the matching values, and set Calendar to **Ask Each Time**.

The first time, allow Safari to open Shortcuts and let the shortcut use your calendars.

## Notes

- This only changes how pages look on your own phone. It doesn't change anything on TroopKit or for anyone else.
- If TroopKit changes its pages, parts of this may stop working. Please open an issue if they do.
## No-install version for a whole troop

The `functions/` folder is a small Cloudflare Pages site that passes every page between the parent's phone and TroopKit and adds this layout on the way. Parents just open one link, in any browser, and sign in as usual. Nothing is stored: sign-ins and cookies go straight through to TroopKit.

To run your own: create a Cloudflare Pages project from this repo with
- Build command: `mkdir -p public/_tkm && cp troopkit-mobile.user.js public/_tkm/troopkit-mobile.js`
- Build output directory: `public`

It's best run by the troop itself, under the troop's own account and domain.
