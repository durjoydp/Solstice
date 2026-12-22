/* Solstice — icons, colours, templates */
window.SOL = window.SOL || {};
(function (S) {
  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="3.5"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2"/>',
    chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1.2"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    sunrise: '<path d="M12 3v3M4.9 8.9l1.6 1.6M19.1 8.9l-1.6 1.6M2.5 16h2M19.5 16h2M7 16a5 5 0 0 1 10 0M3 20h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-6.8 0-2.6-1.3-4.4-2.6-6-.5 1.2-1.4 2-2.4 2.2.5-3.4-.9-6.4-4-9.4-.3 3.2-2 5.2-3.6 7.2C5 11 5 13 5 15.2 5 19.2 8 22 12 22z"/>',
    drop: '<path d="M12 3c3.5 4.2 6 7.3 6 10.5A6 6 0 0 1 6 13.5C6 10.3 8.5 7.2 12 3z"/>',
    book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zm0 0A2 2 0 0 0 6 21h13"/>',
    activity: '<path d="M3 12h4l2.500-7 5 14 2.500-7H21"/>',
    dumbbell: '<path d="M6.500 6.500v11M17.500 6.500v11M3.500 9v6M20.500 9v6M6.500 12h11"/>',
    leaf: '<path d="M5 19C5 10 10 4 20 4c0 10-5 16-13 16M5 19c2-5 5-8 9-10"/>',
    pen: '<path d="M4 20h4L19.500 8.500a2.100 2.100 0 0 0-3-3L5 17zM14.500 7.500l3 3"/>',
    heart: '<path d="M12 20.500s-8-4.700-8-10.600A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.900c0 5.900-8 10.600-8 10.600z"/>',
    coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M7 3v3M10 3v3M13 3v3"/>',
    apple: '<path d="M12 7.500c-2-2-7-1.500-7 3.500 0 5 3 9.500 5 9.500 1 0 1.500-.5 2-.5s1 .5 2 .5c2 0 5-4.500 5-9.500 0-5-5-5.500-7-3.500zM12 7.500C12 5 13 3.500 15 3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    music: '<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    sparkle: '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21.500a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 22l5-3 5 3-1.500-8"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    edit: '<path d="M4 20h4L19.500 8.500a2.100 2.100 0 0 0-3-3L5 17z"/>',
    chevR: '<path d="M9 5l7 7-7 7"/>',
    chevL: '<path d="M15 5l-7 7 7 7"/>',
    chevD: '<path d="M5 9l7 7 7-7"/>',
    arrowUR: '<path d="M7 17L17 7M8 7h9v9"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    arrowDown: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.500 9.500a2 2 0 0 1 2-1.500h1.500a1.800 1.800 0 0 1 0 3.500h-2a1.800 1.800 0 0 0 0 3.500h1.700a2 2 0 0 0 2-1.500"/>',
    zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>',
    undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    dots: '<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>',
    mountain: '<path d="M3 20l6-11 4 6 3-4 5 9z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.500 3 14.500 0 18M12 3c-3 3.500-3 14.500 0 18"/>',
    pill: '<path d="M10.500 20.500l-7-7a4.900 4.900 0 0 1 7-7l7 7a4.900 4.900 0 0 1-7 7zM8.500 8.500l7 7"/>',
    wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14.500a4.500 4.500 0 0 0 8 0M9 9.500v.5M15 9.500v.5"/>',
    bed: '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 11.500a1.500 1.500 0 1 0 0-.01"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.500 6h.01M3.500 12h.01M3.500 18h.01"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M10 18h4"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 7M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.300.2-2.800 1.800-2.800H18a3 3 0 0 0 3-3 9 9 0 0 0-9-10zM7.500 11h.01M10 7.500h.01M14.500 7.500h.01"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
  };

  S.ICONS = I;
  S.icon = function (name, size, cls) {
    size = size || 20;
    return '<svg class="i ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || I.star) + '</svg>';
  };

  S.HABIT_ICONS = ['drop', 'book', 'activity', 'dumbbell', 'leaf', 'pen', 'moon', 'heart', 'coffee', 'apple', 'target', 'music', 'code', 'sparkle', 'sun', 'bell', 'mountain', 'globe', 'pill', 'wind', 'star', 'zap', 'smile', 'clock', 'bed', 'coin', 'users', 'trophy', 'bulb', 'gift', 'sunrise', 'shield'].filter(Boolean);

  S.COLORS = [
    { id: 'blue', hex: '#2f7cf6', name: 'Sky' },
    { id: 'green', hex: '#10a56b', name: 'Emerald' },
    { id: 'violet', hex: '#7c5cf0', name: 'Violet' },
    { id: 'pink', hex: '#ec4899', name: 'Pink' },
    { id: 'amber', hex: '#f0a30a', name: 'Amber' },
    { id: 'rose', hex: '#f43f5e', name: 'Rose' },
    { id: 'teal', hex: '#14b8a6', name: 'Teal' },
    { id: 'orange', hex: '#f97316', name: 'Tangerine' },
    { id: 'indigo', hex: '#4457ee', name: 'Indigo' },
    { id: 'slate', hex: '#64748b', name: 'Slate' }
  ];
  S.colorHex = function (id) {
    const c = S.COLORS.find(function (x) { return x.id === id; });
    return c ? c.hex : S.COLORS[0].hex;
  };

  S.ACCENTS = {
    indigo: { a: '#3b4bf0', b: '#7c5cf0', name: 'Indigo' },
    ocean: { a: '#0a7fd1', b: '#35b6f0', name: 'Ocean' },
    emerald: { a: '#0f9d6e', b: '#2cc9a0', name: 'Emerald' },
    rose: { a: '#e63f6b', b: '#f77aa0', name: 'Rose' },
    amber: { a: '#e08a06', b: '#f5b83d', name: 'Amber' },
    violet: { a: '#7c3aed', b: '#b26cf5', name: 'Violet' }
  };

  S.CATEGORIES = ['Health', 'Mind', 'Productivity', 'Learning', 'Creativity', 'Social', 'Finance', 'Home'];

  // name, icon, color, type, target, unit, step, time, category, why
  function T(name, icon, color, category, time, type, target, unit, step, why) {
    return { name: name, icon: icon, color: color, category: category, time: time, type: type, target: target, unit: unit, step: step, note: why };
  }
  S.TEMPLATES = [
    T('Drink water', 'drop', 'blue', 'Health', 'anytime', 'count', 8, 'glasses', 1, 'Hydration lifts energy, focus and mood.'),
    T('Walk', 'activity', 'green', 'Health', 'morning', 'count', 6000, 'steps', 1000, 'Daily steps are the easiest cardio there is.'),
    T('Workout', 'dumbbell', 'orange', 'Health', 'morning', 'count', 30, 'min', 10, 'Strength and cardio compound over months.'),
    T('Eat fruit & veg', 'apple', 'rose', 'Health', 'afternoon', 'count', 5, 'servings', 1, 'Aim for colour on every plate.'),
    T('Sleep before 11', 'bed', 'slate', 'Health', 'evening', 'check', 1, '', 1, 'A steady bedtime fixes more than any supplement.'),
    T('Take vitamins', 'pill', 'amber', 'Health', 'morning', 'check', 1, '', 1, 'Tie it to breakfast so you never forget.'),
    T('Stretch', 'wind', 'teal', 'Health', 'evening', 'count', 10, 'min', 5, 'Ten minutes keeps your back and hips happy.'),
    T('Meditate', 'leaf', 'teal', 'Mind', 'morning', 'count', 10, 'min', 5, 'Stillness trains attention like a muscle.'),
    T('Journal', 'pen', 'amber', 'Mind', 'evening', 'check', 1, '', 1, 'Three lines a night is enough to start.'),
    T('Gratitude', 'heart', 'pink', 'Mind', 'evening', 'check', 1, '', 1, 'Name one good thing. It rewires what you notice.'),
    T('Deep breathing', 'wind', 'blue', 'Mind', 'afternoon', 'count', 5, 'min', 1, 'A reset button for stress.'),
    T('No phone in bed', 'bell', 'indigo', 'Mind', 'evening', 'check', 1, '', 1, 'Protect the last 30 minutes of your day.'),
    T('Plan your day', 'target', 'indigo', 'Productivity', 'morning', 'check', 1, '', 1, 'Pick your top three before the world picks for you.'),
    T('Deep work', 'zap', 'violet', 'Productivity', 'morning', 'count', 90, 'min', 30, 'One distraction-free block beats a scattered day.'),
    T('Inbox zero', 'check', 'green', 'Productivity', 'afternoon', 'check', 1, '', 1, 'Clear it once, then keep it clear.'),
    T('Read', 'book', 'violet', 'Learning', 'evening', 'count', 20, 'pages', 5, 'Twenty pages a day is roughly 30 books a year.'),
    T('Learn a language', 'globe', 'blue', 'Learning', 'anytime', 'count', 15, 'min', 5, 'Short daily practice beats weekend cramming.'),
    T('Practice coding', 'code', 'slate', 'Learning', 'afternoon', 'count', 30, 'min', 10, 'Consistency is the whole secret.'),
    T('Play music', 'music', 'pink', 'Creativity', 'evening', 'count', 20, 'min', 5, 'Play first, perfect later.'),
    T('Write', 'pen', 'indigo', 'Creativity', 'morning', 'count', 300, 'words', 100, 'Write badly every day. Edit later.'),
    T('Call someone you love', 'heart', 'rose', 'Social', 'evening', 'check', 1, '', 1, 'Relationships need small, regular deposits.'),
    T('Compliment someone', 'smile', 'amber', 'Social', 'anytime', 'check', 1, '', 1, 'It costs nothing and changes a whole day.'),
    T('Track spending', 'coin', 'green', 'Finance', 'evening', 'check', 1, '', 1, 'What you measure, you manage.'),
    T('Save a little', 'coin', 'teal', 'Finance', 'anytime', 'check', 1, '', 1, 'Small and automatic wins every time.'),
    T('Tidy for 10 minutes', 'sparkle', 'orange', 'Home', 'evening', 'count', 10, 'min', 5, 'A calm space makes a calm head.'),
    T('Water the plants', 'leaf', 'green', 'Home', 'morning', 'check', 1, '', 1, 'Tiny caretaking, real satisfaction.'),
    T('Morning sunlight', 'sun', 'amber', 'Health', 'morning', 'count', 10, 'min', 5, 'Early light sets your body clock and lifts your mood.'),
    T('Make the bed', 'sparkle', 'orange', 'Home', 'morning', 'check', 1, '', 1, 'Your first win of the day takes 60 seconds.'),
    T('Brush & floss', 'sparkle', 'blue', 'Health', 'evening', 'check', 1, '', 1, 'Small routine, big payoff over decades.'),
    T('Eat breakfast', 'apple', 'amber', 'Health', 'morning', 'check', 1, '', 1, 'Fuel up before the day starts asking things of you.'),
    T('No added sugar', 'apple', 'rose', 'Health', 'anytime', 'check', 1, '', 1, 'Steady energy beats the afternoon crash.'),
    T('Run', 'activity', 'orange', 'Health', 'morning', 'count', 3, 'km', 1, 'Start slow. Distance comes with time.'),
    T('Yoga', 'leaf', 'green', 'Health', 'morning', 'count', 20, 'min', 10, 'Strength, balance and calm in one practice.'),
    T('Push-ups', 'dumbbell', 'rose', 'Health', 'morning', 'count', 30, 'reps', 10, 'No equipment, no excuses.'),
    T('Wake up early', 'sun', 'amber', 'Health', 'morning', 'check', 1, '', 1, 'Own the quiet hours before everyone else.'),
    T('Cook at home', 'coffee', 'orange', 'Health', 'evening', 'check', 1, '', 1, 'Healthier, cheaper and a skill that compounds.'),
    T('Limit social media', 'bell', 'slate', 'Mind', 'afternoon', 'check', 1, '', 1, 'Stay under your own limit. Reclaim your attention.'),
    T('Digital detox hour', 'clock', 'indigo', 'Mind', 'evening', 'count', 60, 'min', 30, 'One screen-free hour resets your nervous system.'),
    T('Prayer or reflection', 'heart', 'violet', 'Mind', 'anytime', 'check', 1, '', 1, 'A quiet moment to pause and centre yourself.'),
    T('Study session', 'book', 'blue', 'Learning', 'afternoon', 'count', 60, 'min', 15, 'Focused blocks beat all-night cramming.'),
    T('Revise notes', 'pen', 'violet', 'Learning', 'evening', 'count', 20, 'min', 10, 'Review within a day and memory sticks.'),
    T('Flashcards', 'sparkle', 'pink', 'Learning', 'anytime', 'count', 15, 'min', 5, 'Spaced repetition is the cheat code for memory.'),
    T('Listen to a podcast', 'music', 'teal', 'Learning', 'anytime', 'count', 20, 'min', 10, 'Turn commutes and chores into learning time.'),
    T('Learn something new', 'bulb', 'amber', 'Learning', 'anytime', 'check', 1, '', 1, 'One new fact a day adds up to a different mind.'),
    T('Review your goals', 'target', 'green', 'Productivity', 'evening', 'check', 1, '', 1, 'Keep the big picture in sight.'),
    T('Clean your desk', 'sparkle', 'slate', 'Productivity', 'evening', 'check', 1, '', 1, 'Tomorrow starts clear.'),
    T('Draw or sketch', 'pen', 'pink', 'Creativity', 'evening', 'count', 15, 'min', 5, 'Make something with your hands.'),
    T('Call family', 'users', 'rose', 'Social', 'anytime', 'check', 1, '', 1, 'A short call means a lot to someone.'),
    T('Do a kind act', 'heart', 'pink', 'Social', 'anytime', 'check', 1, '', 1, 'Kindness is a habit too.'),
    T('Declutter 5 items', 'sparkle', 'teal', 'Home', 'anytime', 'count', 5, 'items', 1, 'Lighter space, lighter mind.')
  ];

  S.PACKS = [
    { id: 'morning', name: 'Morning routine', icon: 'sunrise', color: 'amber', desc: 'Start the day well', habits: ['Wake up early', 'Drink water', 'Morning sunlight', 'Stretch', 'Meditate', 'Plan your day'] },
    { id: 'student', name: 'Student focus', icon: 'book', color: 'blue', desc: 'Study smarter', habits: ['Study session', 'Revise notes', 'Read', 'Flashcards', 'Plan your day', 'Sleep before 11'] },
    { id: 'fitness', name: 'Fitness', icon: 'dumbbell', color: 'orange', desc: 'Move and fuel', habits: ['Workout', 'Walk', 'Drink water', 'Eat fruit & veg', 'Stretch', 'Sleep before 11'] },
    { id: 'mindful', name: 'Mindful', icon: 'leaf', color: 'teal', desc: 'Calm and clarity', habits: ['Meditate', 'Journal', 'Gratitude', 'Deep breathing', 'Digital detox hour', 'No phone in bed'] },
    { id: 'productive', name: 'Productivity', icon: 'zap', color: 'violet', desc: 'Get things done', habits: ['Plan your day', 'Deep work', 'Inbox zero', 'Review your goals', 'Clean your desk', 'Track spending'] }
  ];
  S.DEFAULT_PICKS = ['Drink water', 'Meditate', 'Read', 'Workout', 'Plan your day', 'Sleep before 11', 'Journal', 'Stretch'];

  S.GENRES = ['Fiction', 'Non-fiction', 'Self-growth', 'Productivity', 'Science', 'History', 'Philosophy', 'Psychology', 'Finance', 'Biography', 'Technology', 'Poetry', 'Other'];
  S.BOOK_COLORS = [
    { id: 'indigo', a: '#4457ee', b: '#232d9e' }, { id: 'blue', a: '#2f7cf6', b: '#1648a8' }, { id: 'teal', a: '#14b8a6', b: '#0b6b61' }, { id: 'green', a: '#10a56b', b: '#0a5f3e' },
    { id: 'amber', a: '#f5b02e', b: '#c07a07' }, { id: 'orange', a: '#f97316', b: '#b2400a' }, { id: 'rose', a: '#ec4899', b: '#a21f66' }, { id: 'crimson', a: '#e0445a', b: '#8c1730' },
    { id: 'violet', a: '#8b6cf5', b: '#4b2fb3' }, { id: 'slate', a: '#64748b', b: '#2f3a4d' }, { id: 'ink', a: '#2a2f55', b: '#0e1126' }, { id: 'forest', a: '#3f7d4e', b: '#1d3d27' }
  ];
  S.PATTERNS = ['plain', 'stripes', 'dots', 'waves', 'rays'];

  S.QUOTES = [
    ['We are what we repeatedly do. Excellence, then, is not an act but a habit.', 'Will Durant'],
    ['You do not rise to the level of your goals. You fall to the level of your systems.', 'James Clear'],
    ['Motivation gets you started. Habit keeps you going.', 'Jim Ryun'],
    ['Small disciplines repeated with consistency every day lead to great achievements.', 'John C. Maxwell'],
    ['The chains of habit are too light to be felt until they are too heavy to be broken.', 'Warren Buffett'],
    ['Never miss twice. Missing once is an accident; twice is the start of a new habit.', 'James Clear'],
    ['Success is the sum of small efforts, repeated day in and day out.', 'Robert Collier'],
    ['First forget inspiration. Habit is more dependable.', 'Octavia Butler']
  ];

  S.TIPS = [
    { icon: 'target', color: 'blue', title: 'Make it obvious', body: 'Put the cue where you will see it. Shoes by the door, book on the pillow, water bottle on the desk.' },
    { icon: 'sparkle', color: 'violet', title: 'The two-minute rule', body: 'Scale any habit down to two minutes. Starting is the hard part, and starting is all you need today.' },
    { icon: 'link', color: 'green', title: 'Stack your habits', body: 'Attach a new habit to an existing one: after I pour my coffee, I meditate for five minutes.' },
    { icon: 'undo', color: 'amber', title: 'Never miss twice', body: 'Everyone slips. The rule is simple: when you miss a day, get back on the next one.' }
  ];
  S.ICONS.link = '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700L11.800 6.500M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200"/>';
})(window.SOL);
