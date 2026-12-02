import { useState } from 'react';

type Theme = 'light' | 'dark';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function currentTheme(): Theme {
	const forced = document.documentElement.dataset.theme;
	if (forced === 'light' || forced === 'dark') return forced;
	return media().matches ? 'dark' : 'light';
}

// Switches between light and dark and remembers the choice. Until someone
// clicks it, the site follows the OS setting. index.html applies the saved
// choice before first paint.
function ThemeToggle({ className = '' }: { className?: string }) {
	const [theme, setTheme] = useState<Theme>(currentTheme);

	const toggle = () => {
		const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem('theme', next);
		} catch {
			// Not saved; still applies until the page reloads.
		}
		setTheme(next);
	};

	return (
		<button
			type="button"
			onClick={toggle}
			className={`btn-text ${className}`}
			aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
		>
			{theme === 'dark' ? 'Light mode' : 'Dark mode'}
		</button>
	);
}

export default ThemeToggle;
