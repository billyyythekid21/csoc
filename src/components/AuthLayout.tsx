import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

interface AuthLayoutProps {
	title: string;
	subtitle?: string;
	error?: string | null;
	children: ReactNode;
	footer: ReactNode;
}

function AuthLayout({
	title,
	subtitle,
	error,
	children,
	footer,
}: AuthLayoutProps) {
	return (
		<div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
			<div className="w-full max-w-sm">
				<div className="mb-10 flex items-center justify-between">
					<p className="font-display text-lg font-bold">
						csoc<span className="cursor" aria-hidden="true" />
					</p>
					<ThemeToggle />
				</div>

				<h1 className="font-display text-2xl font-semibold">{title}</h1>
				{subtitle && <p className="muted mt-1">{subtitle}</p>}

				{error && (
					<p className="mt-6 border border-[var(--danger)]/30 bg-[var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
						{error}
					</p>
				)}

				<div className="mt-8">{children}</div>

				<p className="muted mt-8 text-sm">{footer}</p>
				<p className="muted mt-2 text-sm">
					<Link to="/support">Need someone to talk to?</Link>
				</p>
			</div>
		</div>
	);
}

interface FieldProps {
	label: string;
	name: string;
	type?: string;
	autoComplete?: string;
	hint?: string;
	onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function Field({
	label,
	name,
	type = 'text',
	autoComplete,
	hint,
	onChange,
}: FieldProps) {
	return (
		<div>
			<label htmlFor={name} className="label">
				{label}
			</label>
			<input
				id={name}
				name={name}
				type={type}
				autoComplete={autoComplete}
				onChange={onChange}
				required
				className="input"
			/>
			{hint && <p className="hint">{hint}</p>}
		</div>
	);
}

export default AuthLayout;
