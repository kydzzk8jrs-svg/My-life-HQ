# My Life HQ 🦋 — GitHub Pages starter

A free, mobile-friendly static website starter for My Life HQ. It uses HTML, CSS and JavaScript; no build tools or paid APIs are required.

## Publish for free with GitHub Pages

1. Sign in at https://github.com/ and create a **new public repository** named `my-life-hq`.
2. On the repository page, choose **Add file → Upload files**.
3. Upload the contents of this folder (upload `index.html`, `style.css`, `app.js`, and the `assets` folder — not the ZIP itself).
4. Choose **Commit changes**.
5. Open **Settings → Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**.
7. Select branch **main** and folder **/(root)**, then press **Save**.
8. Wait a few minutes. Your site should appear at `https://YOUR-USERNAME.github.io/my-life-hq/`.

GitHub's interface can change. If a menu is named differently, use GitHub's Pages documentation: https://docs.github.com/pages

## Included in this starter

- Monaco Riviera-inspired ivory, blush, champagne and burgundy design
- Butterfly branding and favicon
- Responsive navigation with a fixed mobile tab bar
- Simple tasks and dated planner reminders
- Goals and monthly intention
- Journal entries
- Custom folder names
- A reorderable home dashboard
- Device photo uploads for the vision board (saved locally in IndexedDB)
- Wellness checklist
- Soft night theme
- Local browser storage for tasks, goals, entries, and dashboard layout; IndexedDB for photos

## Important limitations and privacy

This is a starter website, not the complete feature set described in the larger app plan. It does **not** currently include user accounts, cloud sync, real device notifications, full calendar views, finance charts or cross-device backup. On supported mobile browsers, the vision-board photo picker may offer a camera option; device permissions and browser support determine whether direct camera capture is available.

Tasks, goals, journal entries, folder names and dashboard order are stored in local storage. Vision-board photos are saved in IndexedDB. All of this data stays in the current browser on the current device and does not automatically sync to another device or other people. Clearing browser site data may erase it.

A GitHub Pages site from a public repository is publicly accessible. Do not put private journal entries, passwords, sensitive information or personal documents in the repository. The website itself does not send your local entries to GitHub, but anyone using your device/browser profile may be able to access them.

## Customize

- Change colors and layout in `style.css`.
- Edit page content in `index.html`.
- Add interactions in `app.js`.
- Replace `assets/butterfly.svg` with your own icon if desired.

The design uses system font fallbacks and does not require external font services.
