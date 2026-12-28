import { useEffect, useRef } from 'react';

// Falling characters, a quiet nod to "digital rain". The characters come
// from timetable text (unit codes, hours, weekdays), so the rain is
// "made of" the same things csoc reads from your timetable.
const GLYPHS = 'FIT2004MTH1030FIT2014090010001100120013001400MONTUEWEDTHUFRI';

const FONT_SIZE = 14; // px, height of one character
const COLUMN_GAP = 22; // px between columns; wider = sparser rain
const FRAME_MS = 70; // draw about 14 frames a second: slow, and cheap on battery
const FADE = 0.1; // how much older characters fade each frame (higher = shorter trails)

function DigitalRain({ className = '' }: { className?: string }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext('2d');
		if (!canvas || !ctx) return;

		// Respect the OS "reduce motion" setting: draw nothing at all.
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// drops[i] = the row the next character in column i will be drawn on.
		let drops: number[] = [];

		const resize = () => {
			// Match the canvas's pixel buffer to its on-screen size, times the
			// screen's pixel density, so characters stay sharp on retina screens.
			const dpr = window.devicePixelRatio || 1;
			canvas.width = canvas.clientWidth * dpr;
			canvas.height = canvas.clientHeight * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const columns = Math.ceil(canvas.clientWidth / COLUMN_GAP);
			// Start each column at a random height, some already on screen and
			// some above it, so the rain is there straight away and the columns
			// don't fall in one straight line.
			const rows = canvas.clientHeight / FONT_SIZE;
			drops = Array.from({ length: columns }, () => (Math.random() - 0.3) * rows);
		};
		resize();
		window.addEventListener('resize', resize);

		let frameId = 0;
		let lastDraw = 0;

		const draw = (time: number) => {
			frameId = requestAnimationFrame(draw);
			if (time - lastDraw < FRAME_MS) return;
			lastDraw = time;

			const width = canvas.clientWidth;
			const height = canvas.clientHeight;

			// Fade what's already drawn towards transparent. This is what
			// leaves a fading trail behind each falling character.
			ctx.globalCompositeOperation = 'destination-out';
			ctx.fillStyle = `rgba(0, 0, 0, ${FADE})`;
			ctx.fillRect(0, 0, width, height);
			ctx.globalCompositeOperation = 'source-over';

			// Canvas can't read CSS variables, but it can read the computed
			// colour of an element. The canvas's CSS colour is var(--rain), so
			// this follows the light/dark theme, even after a toggle.
			ctx.fillStyle = getComputedStyle(canvas).color;
			ctx.font = `${FONT_SIZE}px ui-monospace, Menlo, monospace`;

			drops.forEach((row, i) => {
				const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
				ctx.fillText(glyph, i * COLUMN_GAP, row * FONT_SIZE);

				// Past the bottom: sometimes restart at the top. The randomness
				// keeps columns out of step with each other.
				const offScreen = row * FONT_SIZE > height;
				drops[i] = offScreen && Math.random() > 0.97 ? 0 : row + 1;
			});
		};
		frameId = requestAnimationFrame(draw);

		// Cleanup when the component unmounts (e.g. after logging in):
		// stop the animation loop and remove the resize listener.
		return () => {
			cancelAnimationFrame(frameId);
			window.removeEventListener('resize', resize);
		};
	}, []);

	return (
		<canvas
			ref={canvasRef}
			aria-hidden="true"
			className={`pointer-events-none text-[var(--rain)] ${className}`}
		/>
	);
}

export default DigitalRain;
