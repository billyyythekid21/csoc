import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AppShell from '../components/AppShell';
import ThemeToggle from '../components/ThemeToggle';
import {
	COUNTRIES,
	LAST_CHECKED,
	UNIVERSITIES,
	universityForEmail,
	type Country,
	type Line,
} from '../data/supportResources';

const STORAGE_KEY = 'supportUni';

// A university id, or "other-AU" / "other-CA" when the user picks
// "Other / not listed" (the country picks the emergency number and lines).
type Choice = string;

function countryOf(choice: Choice): Country {
	if (choice.startsWith('other-')) return choice.slice(6) as Country;
	return UNIVERSITIES.find((u) => u.id === choice)?.country ?? 'AU';
}

function readStoredChoice(): Choice | null {
	try {
		return localStorage.getItem(STORAGE_KEY);
	} catch {
		return null;
	}
}

const digits = (s: string) => s.replace(/[^\d+]/g, '');

function LineItem({ line }: { line: Line }) {
	return (
		<li className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
			<div className="min-w-0">
				<p className="font-medium">
					{line.url ? (
						<a href={line.url} target="_blank" rel="noreferrer">
							{line.name}
						</a>
					) : (
						line.name
					)}
				</p>
				{line.description && (
					<p className="muted mt-1 text-sm">{line.description}</p>
				)}
				{line.hours && (
					<p className="mt-1 text-sm text-[var(--accent)]">{line.hours}</p>
				)}
			</div>
			<div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
				{line.phone && (
					<a
						href={`tel:${digits(line.phone)}`}
						className="btn btn-primary whitespace-nowrap hover:no-underline"
					>
						Call {line.phone}
					</a>
				)}
				{line.text && (
					<a
						href={`sms:${digits(line.text.number)}${
							line.text.keyword ? `?&body=${line.text.keyword}` : ''
						}`}
						className="btn btn-secondary whitespace-nowrap hover:no-underline"
					>
						{line.text.keyword
							? `Text ${line.text.keyword} to ${line.text.number}`
							: `Text ${line.text.number}`}
					</a>
				)}
			</div>
		</li>
	);
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="mt-12">
			<h2 className="border-b border-[var(--border)] pb-3 font-display text-base font-semibold">
				{title}
			</h2>
			{children}
		</section>
	);
}

function PublicShell({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen">
			<header className="border-b border-[var(--border)]">
				<div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 md:px-10">
					<Link
						to="/login"
						className="font-display text-lg font-bold text-[var(--text)] hover:no-underline"
					>
						csoc
					</Link>
					<div className="flex items-center gap-4 text-sm">
						<ThemeToggle />
						<Link to="/login">Log in</Link>
					</div>
				</div>
			</header>
			<main className="mx-auto w-full max-w-7xl px-6 py-10 md:px-10 md:py-12">
				{children}
			</main>
		</div>
	);
}

function Support() {
	const token = localStorage.getItem('token');
	const [choice, setChoice] = useState<Choice>(
		() => readStoredChoice() ?? 'other-AU',
	);

	// Logged-in users with no saved choice get their university from their email.
	useEffect(() => {
		if (!token || readStoredChoice()) return;
		axios
			.get('/me', { headers: { Authorization: `Bearer ${token}` } })
			.then((res) => {
				const uni = universityForEmail(res.data.email ?? '');
				if (uni) setChoice(uni.id);
			})
			.catch(() => {});
	}, [token]);

	const choose = (value: Choice) => {
		setChoice(value);
		try {
			localStorage.setItem(STORAGE_KEY, value);
		} catch {
			// Not saved; the choice still applies for this visit.
		}
	};

	const uni = UNIVERSITIES.find((u) => u.id === choice);
	const country = COUNTRIES[countryOf(choice)];
	const Shell = token ? AppShell : PublicShell;

	return (
		<Shell>
			<div className="max-w-3xl">
				<h1 className="font-display text-2xl font-semibold">
					Support
				</h1>
				<p className="muted mt-3 text-lg">
					If things feel like a lot right now, you don't have to work it out
					alone. These services are free and confidential.
				</p>

				<p className="mt-8 border border-[var(--danger)]/30 bg-[var(--danger)]/8 px-5 py-4 text-[var(--danger)]">
					<span className="font-medium">
						If you or someone else is in immediate danger, call{' '}
						<a
							href={`tel:${country.emergency}`}
							className="font-bold text-[var(--danger)] underline"
						>
							{country.emergency}
						</a>
						.
					</span>
				</p>

				<div className="mt-10 flex flex-col gap-4 sm:flex-row">
					<div className="min-w-0 flex-1">
						<label htmlFor="university" className="label">
							Your university
						</label>
						<select
							id="university"
							className="input"
							value={uni ? uni.id : 'other'}
							onChange={(e) =>
								choose(
									e.target.value === 'other'
										? `other-${countryOf(choice)}`
										: e.target.value,
								)
							}
						>
							{(Object.keys(COUNTRIES) as Country[]).map((code) => (
								<optgroup key={code} label={COUNTRIES[code].name}>
									{UNIVERSITIES.filter((u) => u.country === code).map((u) => (
										<option key={u.id} value={u.id}>
											{u.name}
										</option>
									))}
								</optgroup>
							))}
							<option value="other">Other / not listed</option>
						</select>
					</div>
					{!uni && (
						<div className="sm:w-48">
							<label htmlFor="country" className="label">
								Country
							</label>
							<select
								id="country"
								className="input"
								value={countryOf(choice)}
								onChange={(e) => choose(`other-${e.target.value}`)}
							>
								{(Object.keys(COUNTRIES) as Country[]).map((code) => (
									<option key={code} value={code}>
										{COUNTRIES[code].name}
									</option>
								))}
							</select>
						</div>
					)}
				</div>

				{uni ? (
					<Section title={`${uni.name} support`}>
						<ul className="divide-y divide-[var(--border)]">
							{uni.lines.map((line) => (
								<LineItem key={line.name} line={line} />
							))}
						</ul>
						<p className="mt-2 text-sm">
							<a href={uni.url} target="_blank" rel="noreferrer">
								More support options on the {uni.name} website →
							</a>
						</p>
					</Section>
				) : (
					<p className="muted mt-6 text-sm">
						Your university's student services or counselling page will list
						its own after-hours line. Until then, the services below are open
						to everyone.
					</p>
				)}

				<Section title={`Support lines in ${country.name}`}>
					<ul className="divide-y divide-[var(--border)]">
						{country.lines.map((line) => (
							<LineItem key={line.name} line={line} />
						))}
					</ul>
				</Section>

				<p className="muted mt-12 text-sm">
					csoc isn't a crisis service and doesn't monitor messages. Contact
					details were last checked in {LAST_CHECKED}; the linked websites have
					the latest.
				</p>
			</div>
		</Shell>
	);
}

export default Support;
