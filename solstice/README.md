# Solstice — Habit Tracker

A premium, offline-first habit tracker built with plain HTML, CSS and JavaScript. No build step, no dependencies.

## Run it
Double-click `index.html` (or serve the folder with any static server). Data is saved in your browser's localStorage.
Fonts (Inter + Instrument Serif) load from Google Fonts when online; system fonts are used as a fallback.

## Features
- **Today** dashboard: time-of-day hero scene, segmented progress ring, stat tiles, habit cards, mood check-in, weekly chart, day notes
- **Habits**: yes/no or count-toward-a-goal, custom days, time of day, category, reminders, icons and colours, 26 ready-made templates
- **Streaks**: current and best streaks, rest days that keep a streak safe
- **Calendar**: monthly view, tap any day to review or back-fill
- **Statistics**: 7/30/90-day trends, weekday pattern, consistency heatmap, category donut, leaderboard, mood
- **Suggestions**: personalised insights from your own data, habit-science tips, idea library
- **Rewards**: XP and levels, 18 badges, coins, and a reward shop with rewards you define
- **Celebrations**: confetti, sound effects, streak milestones, perfect-day and level-up screens, badge toasts
- **Settings**: light/dark/auto theme, 6 accent colours, week start, browser reminders, JSON export/import, reset

## New in v2
- **Profiles**: multiple profiles on one device, each with its own habits, history, rewards and badges. Photo upload or icon avatar, colour, bio and a personal "focus" statement. Switch from the avatar menu in the sidebar.
- **Profile page**: stats, level, badge showcase, activity map, habit portfolio, journey timeline, share-progress summary, profile manager.
- **52 default habits + 5 starter packs** (Morning routine, Student focus, Fitness, Mindful, Productivity). New profiles choose their starting habits, with a balanced set pre-selected.
- **Analytics in three tabs**: Overview (consistency score gauge, month-by-month, trend, time of day, categories), Habits (28-day habit matrix, completion rings, streak race, habit explorer, leaderboard), Patterns (weekday x time-of-day heatmap, life-balance radar, mood vs completion, highlights). CSV export of your full history.

## Shortcuts
`N` new habit · `1`–`6` switch screens · `Esc` close dialogs

## Files
```
index.html
css/styles.css
js/icons.js     icons, colours, templates, quotes
js/store.js     data, streaks, XP, badges, demo data
js/insights.js  smart suggestions
js/fx.js        confetti, sounds
js/charts.js    SVG charts
js/views.js     screen renderers
js/analytics.js advanced statistics tabs
js/profile.js   avatars and the profile page
js/app.js       events, modals, forms, celebrations
```

## v3: Library and bulk habits

**Library** (press `3`, or the book icon): a 3D bookshelf.
- Books stand on wooden shelves. Hover a spine to pull it out; click it to open the details.
- Details: drag the 3D book to turn it, set progress with a slider, a percent or a page number, or use +5/+10/+25 pages, +10% and Finish. Add a rating, notes and quotes.
- Add or edit a book with a title, author, pages, genre, status, starting percent, cover colour and pattern, your own cover photo, or search Open Library (needs internet).
- "Now reading" shows face-out books that tilt with your mouse, with quick +10/+25 page buttons and a finish estimate.
- Yearly goal ring, pages read, reading streak, average rating, pages per day, genre split and reading pace.
- Finishing a book gives +50 XP and +20 coins, plus a celebration. New badges: Bookworm, Page turner, Thousand pages and Home library.

**Habits**
- "Add several" (Today and Habits pages) opens a multi-row editor, a quick-list box (`Read 20 pages`) and idea chips. Create them all at once.
- "Save & add another" in the habit form keeps the form open for the next habit.
- "Complete all" ticks every pending habit for the day (respects the time-of-day filter).

New files: `js/library.js`, `js/library-ui.js`, `js/bulk.js`.
