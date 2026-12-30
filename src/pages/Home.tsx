import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AppShell from '../components/AppShell';
import { subscribeToPush } from '../api/push';
import { formatEventTime, joinWords } from '../lib/format';
import Landing from './Landing';

interface Me {
	username: string;
	course: string | null;
	bio: string | null;
	interests: string | null;
}

interface Person {
	id: string;
	username: string;
	course: string | null;
}

interface SuggestedEvent {
	id: string;
	title: string;
	starts_at: string;
	location: string | null;
}

function greeting() {
	const hour = new Date().getHours();
	if (hour < 12) return 'Good morning';
	if (hour < 18) return 'Good afternoon';
	return 'Good evening';
}

function Home() {
	const navigate = useNavigate();
	const [me, setMe] = useState<Me | null>(null);
	const [mutual, setMutual] = useState<Person[]>([]);
	const [liked, setLiked] = useState<Person[]>([]);
	const [events, setEvents] = useState<SuggestedEvent[]>([]);
	const [eventTotal, setEventTotal] = useState(0);

	const token = localStorage.getItem('token');

	useEffect(() => {
		// Logged-out visitors see the landing page instead (rendered below).
		if (!token) return;
		const headers = { Authorization: `Bearer ${token}` };

		axios
			.get('/me', { headers })
			.then((res) => {
				setMe(res.data);
				subscribeToPush(token).catch(() => {});
			})
			.catch(() => {
				localStorage.removeItem('token');
				navigate('/login');
			});

		axios
			.get('/matches/mutual', { headers })
			.then((res) => setMutual(res.data))
			.catch(() => {});
		axios
			.get('/matches/liked', { headers })
			.then((res) => setLiked(res.data))
			.catch(() => {});
		axios
			.get('/events?limit=3', { headers })
			.then((res) => {
				setEvents(res.data.events);
				setEventTotal(res.data.total);
			})
			.catch(() => {});
	}, [token, navigate]);

	// After every hook call, so hooks run in the same order on every render.
	if (!token) return <Landing />;

	if (!me) {
		return (
			<AppShell>
				<p className="muted text-sm">Loading…</p>
			</AppShell>
		);
	}

	// Profile progress, shown like an XP bar. Suggestions are built from these
	// three fields, so filling them in is what "levels up" the matching.
	const profileFields = [
		{ label: 'course', done: Boolean(me.course) },
		{ label: 'interests', done: Boolean(me.interests) },
		{ label: 'bio', done: Boolean(me.bio) },
	];
	const filled = profileFields.filter((field) => field.done).length;
	const missing = profileFields
		.filter((field) => !field.done)
		.map((field) => field.label);

	const stats = [
		{ label: 'Matches', value: mutual.length, to: '/matches' },
		{ label: 'Waiting on', value: liked.length, to: '/matches' },
		{ label: 'Upcoming events', value: eventTotal, to: '/events' },
	];

	return (
		<AppShell>
			{/* Player card: initial, greeting, and the profile XP bar. */}
			<div className="flex flex-wrap items-center justify-between gap-6">
				<div className="flex min-w-0 items-center gap-4">
					<span
						aria-hidden="true"
						className="grid size-14 shrink-0 place-items-center rounded-[var(--radius-panel)] bg-[var(--accent-fill)] font-display text-2xl font-bold text-[var(--on-accent)]"
					>
						{me.username.charAt(0).toUpperCase()}
					</span>
					<div className="min-w-0">
						<h1 className="break-words font-display text-2xl font-semibold md:text-3xl">
							{greeting()}, {me.username}
						</h1>
						<p className="muted mt-1">{me.course || 'No course set'}</p>
					</div>
				</div>

				<div className="w-full sm:w-72">
					<div className="flex items-baseline justify-between text-sm">
						<span className="font-display font-medium">Profile</span>
						<span className="muted tabular-nums">
							{filled}/{profileFields.length}
						</span>
					</div>
					<div
						role="progressbar"
						aria-label="Profile complete"
						aria-valuemin={0}
						aria-valuemax={profileFields.length}
						aria-valuenow={filled}
						className="mt-2 h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--text)_10%,transparent)]"
					>
						<div
							className="h-full rounded-full bg-[var(--accent-fill)]"
							style={{ width: `${(filled / profileFields.length) * 100}%` }}
						/>
					</div>
					{missing.length > 0 && (
						<p className="muted mt-2 text-xs">
							Add your {joinWords(missing)} to get better suggestions.{' '}
							<Link to="/profile">Edit profile</Link>
						</p>
					)}
				</div>
			</div>

			{/* Stat tiles. Each one links to the page it counts. */}
			<ul className="mt-8 grid grid-cols-3 gap-3">
				{stats.map((stat) => (
					<li key={stat.label}>
						<Link
							to={stat.to}
							className="card block p-4 transition-colors hover:border-[var(--accent)] hover:no-underline md:p-5"
						>
							<span className="muted block text-sm">{stat.label}</span>
							<span className="mt-1 block font-display text-3xl font-bold tabular-nums text-[var(--text)]">
								{stat.value}
							</span>
						</Link>
					</li>
				))}
			</ul>

			<div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
				<div className="flex min-w-0 flex-col gap-6">
					<div className="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
						<div>
							<h2 className="font-display text-lg font-semibold">Find people</h2>
							<p className="muted mt-1 text-sm">
								Suggested students, one at a time. Like each other to swap
								contact details.
							</p>
						</div>
						<button
							onClick={() => navigate('/match')}
							className="btn btn-primary shrink-0"
						>
							Start
						</button>
					</div>

					<section className="card p-5 md:p-6">
						<div className="flex items-baseline justify-between gap-4">
							<h2 className="font-display text-lg font-semibold">
								Suggested events
							</h2>
							<Link to="/events" className="text-sm">
								All events
							</Link>
						</div>
						{events.length === 0 ? (
							<p className="muted mt-3 text-sm">
								Nothing posted yet. <Link to="/events">Post an event</Link>.
							</p>
						) : (
							<ul className="mt-2 divide-y divide-[var(--border)]">
								{events.map((event) => (
									<li
										key={event.id}
										className="flex flex-col gap-1 py-4 last:pb-0 sm:flex-row sm:gap-6"
									>
										<span className="font-display text-sm font-medium text-[var(--accent)] sm:w-40 sm:shrink-0">
											{formatEventTime(event.starts_at)}
										</span>
										<span className="min-w-0">
											<span className="block font-medium">{event.title}</span>
											{event.location && (
												<span className="muted block text-sm">
													{event.location}
												</span>
											)}
										</span>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>

				<aside className="flex flex-col gap-6">
					<section className="card p-5">
						<div className="flex items-baseline justify-between gap-4">
							<h2 className="font-display text-lg font-semibold">Matches</h2>
							<Link to="/matches" className="text-sm">
								View all
							</Link>
						</div>
						{mutual.length === 0 ? (
							<p className="muted mt-3 text-sm">
								No mutual matches yet. Start with Find people.
							</p>
						) : (
							<ul className="mt-2 divide-y divide-[var(--border)] text-sm">
								{mutual.slice(0, 5).map((person) => (
									<li key={person.id} className="py-3 last:pb-0">
										<span className="block font-medium">{person.username}</span>
										{person.course && (
											<span className="muted block truncate">
												{person.course}
											</span>
										)}
									</li>
								))}
							</ul>
						)}
					</section>

					<section className="card p-5 text-sm">
						<h2 className="font-display text-base font-semibold">
							Need someone to talk to?
						</h2>
						<p className="muted mt-1">
							Free, confidential support from your uni and 24/7 crisis lines.
						</p>
						<Link to="/support" className="mt-2 inline-block font-medium">
							Get support
						</Link>
					</section>
				</aside>
			</div>
		</AppShell>
	);
}

export default Home;
