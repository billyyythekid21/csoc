import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import DigitalRain from '../components/DigitalRain';

// Same width and padding as AppShell, so the page lines up with the app.
const container = 'mx-auto w-full max-w-7xl px-6 md:px-10';

// ----- Example timetable for the hero -----
// Each day lists its slots from 09:00 to 13:00, one entry per hour:
//   a unit code = a class, 'gap' = free between classes,
//   'match' = free at the same time as other students, '' = not on campus.
type Slot = string;

const hours = ['09', '10', '11', '12', '13'];

const week: { day: string; slots: Slot[] }[] = [
	{ day: 'Mon', slots: ['', 'FIT2004', 'FIT2004', 'gap', 'MTH1030'] },
	{ day: 'Tue', slots: ['MTH1030', 'gap', 'gap', 'FIT2014', ''] },
	{ day: 'Wed', slots: ['', 'FIT2004', 'gap', 'gap', 'FIT2014'] },
	{ day: 'Thu', slots: ['gap', 'FIT2014', 'FIT2014', 'match', 'MTH1030'] },
	{ day: 'Fri', slots: ['', '', 'FIT2004', 'gap', ''] },
];

const isClass = (slot: Slot) => slot !== '' && slot !== 'gap' && slot !== 'match';

function cellClass(slot: Slot) {
	if (slot === 'match')
		return 'bg-[var(--accent-fill)] text-[var(--on-accent)] font-semibold';
	if (slot === 'gap')
		// An empty slot you could fill: dashed outline, no fill.
		return 'border border-dashed border-[color-mix(in_srgb,var(--accent-fill)_70%,transparent)]';
	if (isClass(slot))
		return 'bg-[color-mix(in_srgb,var(--text)_8%,transparent)] text-[var(--muted)]';
	return '';
}

function WeekPreview() {
	return (
		<div
			className="card p-5"
			role="img"
			aria-label="Example timetable: classes in grey, free gaps highlighted in yellow, and one Thursday gap shared with three other students."
		>
			<div className="flex items-baseline justify-between gap-4">
				<p className="font-display font-semibold">This week</p>
				<div className="muted flex gap-3 text-xs">
					<span className="flex items-center gap-1.5">
						<span className="size-2.5 rounded-sm bg-[color-mix(in_srgb,var(--text)_8%,transparent)]" />
						Class
					</span>
					<span className="flex items-center gap-1.5">
						<span className="size-2.5 rounded-sm border border-dashed border-[var(--accent-fill)]" />
						Gap
					</span>
					<span className="flex items-center gap-1.5">
						<span className="size-2.5 rounded-sm bg-[var(--accent-fill)]" />
						Match
					</span>
				</div>
			</div>

			{/* 1 narrow column for the hour labels, then 5 equal day columns. */}
			<div className="mt-4 grid grid-cols-[2rem_repeat(5,minmax(0,1fr))] gap-1 text-[11px]">
				<span />
				{week.map(({ day }) => (
					<span key={day} className="font-display pb-1 text-center text-xs font-semibold">
						{day}
					</span>
				))}

				{hours.map((hour, row) => (
					<div key={hour} className="contents">
						<span className="muted self-center tabular-nums">{hour}</span>
						{week.map(({ day, slots }) => {
							const slot = slots[row];
							// Only label the first hour of a class that runs for several hours.
							const showLabel = isClass(slot) && slots[row - 1] !== slot;
							return (
								<span
									key={day}
									className={`flex h-9 items-center justify-center truncate rounded-md px-1 ${cellClass(slot)}`}
								>
									{showLabel && slot}
									{slot === 'match' && '+3'}
								</span>
							);
						})}
					</div>
				))}
			</div>

			<p className="muted mt-4 text-sm">
				<span className="font-medium text-[var(--text)]">Thu 12:00:</span> you
				and 3 others from FIT2014 have a gap.
			</p>
		</div>
	);
}

function Landing() {
	return (
		<div className="relative isolate flex min-h-screen flex-col">
			{/* Behind everything (-z-10), fading out towards the left so the
			    headline stays easy to read. Hidden on phones, where it would
			    sit behind the text. */}
			<DigitalRain className="absolute inset-0 -z-10 hidden size-full md:block [mask-image:linear-gradient(to_right,transparent_10%,black_70%)]" />
			<header className="border-b border-[var(--border)]">
				<div className={`${container} flex items-center gap-4 py-4`}>
					<Link
						to="/"
						className="font-display text-lg font-bold text-[var(--text)] hover:no-underline"
					>
						csoc<span className="cursor" aria-hidden="true" />
					</Link>
					<div className="ml-auto flex items-center gap-4 text-sm">
						<ThemeToggle />
						<Link to="/login" className="btn-text hover:no-underline">
							Log in
						</Link>
					</div>
				</div>
			</header>

			<main
				className={`${container} grid flex-1 items-center gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-16`}
			>
				<section>
					<h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance md:text-5xl lg:text-[3.4rem]">
						Meet people on campus who share your interests.
					</h1>
					<p className="muted mt-6 max-w-xl text-lg">
						For uni students everywhere, whatever you study. csoc suggests
						students based on your course and interests, finds events you'll
						actually enjoy, and shows when you're free to meet.
					</p>
					<div className="mt-10 flex flex-wrap items-center gap-6">
						<Link to="/signup" className="btn btn-primary px-8 py-3.5 text-base">
							Sign up
						</Link>
						<Link
							to="/login"
							className="font-medium text-[var(--text)] underline decoration-[var(--border)] decoration-2 underline-offset-8 transition-colors hover:decoration-[var(--accent)]"
						>
							I already have an account
						</Link>
					</div>
				</section>

				<WeekPreview />
			</main>

			<footer className={`${container} py-6 text-sm`}>
				<Link to="/support" className="muted hover:text-[var(--text)]">
					Need someone to talk to?
				</Link>
			</footer>
		</div>
	);
}

export default Landing;
