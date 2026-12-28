import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

// Same width and padding as AppShell, so the page lines up with the app.
const container = 'mx-auto w-full max-w-7xl px-6 md:px-10';

function Landing() {
	return (
		<div className="flex min-h-screen flex-col">
			<header className="border-b border-[var(--border)]">
				<div className={`${container} flex items-center gap-4 py-4`}>
					<Link
						to="/"
						className="font-display text-lg font-bold text-[var(--text)] hover:no-underline"
					>
						csoc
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
				className={`${container} flex flex-1 flex-col justify-center py-16`}
			>
				<section className="max-w-2xl">
					<p className="text-sm font-medium text-[var(--accent)]">
						For uni students from all over the globe, no matter who you are or what you study.
					</p>
					<h1 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">
						Meet people on campus who share your interests.
					</h1>
					<p className="muted mt-5 text-lg">
						csoc automatically suggests students based on your course and interests, finds
						events you'll actually enjoy and show up to, and shows when you're free to meet with your links.
					</p>
					<div className="mt-10 flex flex-wrap items-center gap-6">
						<Link
							to="/signup"
							className="group btn btn-ink px-7 py-3.5 text-base"
						>
							Sign up
							<span
								aria-hidden="true"
								className="transition-transform duration-200 group-hover:translate-x-1"
							>
								→
							</span>
						</Link>
						<Link
							to="/login"
							className="font-medium text-[var(--text)] underline decoration-[var(--border)] decoration-2 underline-offset-8 transition-colors hover:decoration-[var(--accent)]"
						>
							I already have an account
						</Link>
					</div>
				</section>			</main>

			<footer className={`${container} py-6 text-sm`}>
				<Link to="/support" className="muted hover:text-[var(--text)]">
					Need someone to talk to?
				</Link>
			</footer>
		</div>
	);
}

export default Landing;
