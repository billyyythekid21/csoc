import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const links = [
	{ to: '/', label: 'Home', end: true },
	{ to: '/match', label: 'Discover', end: false },
	{ to: '/matches', label: 'Matches', end: false },
	{ to: '/events', label: 'Events', end: false },
	{ to: '/search', label: 'Search', end: false },
	{ to: '/support', label: 'Support', end: false },
];

const container = 'mx-auto w-full max-w-7xl px-6 md:px-10';

// Game-menu tabs: the current page sits on a faint yellow chip. Every link
// gets the same padding so the row doesn't shift when the active tab changes.
const linkClass = ({ isActive }: { isActive: boolean }) =>
	`rounded-[var(--radius-control)] px-2.5 py-1 font-display font-medium hover:no-underline transition-colors ${
		isActive
			? 'bg-[color-mix(in_srgb,var(--accent-fill)_16%,transparent)] text-[var(--text)]'
			: 'text-[var(--muted)] hover:text-[var(--text)]'
	}`;

function AppShell({ children }: { children: ReactNode }) {
	const navigate = useNavigate();

	const logout = () => {
		localStorage.removeItem('token');
		navigate('/login');
	};

	return (
		<div className="min-h-screen">
			<header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-md">
				<div
					className={`${container} flex flex-wrap items-center gap-x-8 gap-y-2 py-3`}
				>
					<NavLink
						to="/"
						className="font-display text-lg font-bold text-[var(--text)] hover:no-underline"
					>
						csoc<span className="cursor" aria-hidden="true" />
					</NavLink>
					<nav className="order-last -mx-2.5 flex w-full flex-wrap gap-1 text-sm sm:order-none sm:mx-0 sm:w-auto">
						{links.map((link) => (
							<NavLink
								key={link.to}
								to={link.to}
								end={link.end}
								className={linkClass}
							>
								{link.label}
							</NavLink>
						))}
					</nav>
					<div className="ml-auto flex items-center gap-4 text-sm">
						<ThemeToggle />
						<NavLink to="/profile" className={linkClass}>
							Profile
						</NavLink>
						<button onClick={logout} className="btn-text">
							Log out
						</button>
					</div>
				</div>
			</header>
			<main className={`${container} py-10 md:py-12`}>{children}</main>
		</div>
	);
}

export default AppShell;
