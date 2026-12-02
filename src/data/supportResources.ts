// Mental health support contacts shown on /support.
// Numbers are safety-critical: re-check each one against its source page
// before editing, and update LAST_CHECKED when you do.

export const LAST_CHECKED = 'December 2026';

export type Country = 'AU' | 'CA';

export interface Line {
	name: string;
	description?: string;
	phone?: string;
	text?: { number: string; keyword?: string };
	hours?: string;
	url?: string;
}

export interface University {
	id: string;
	name: string;
	country: Country;
	/** Email domains; subdomains match too (student.monash.edu → monash.edu). */
	domains: string[];
	lines: Line[];
	url: string;
}

export const COUNTRIES: Record<
	Country,
	{ name: string; emergency: string; lines: Line[] }
> = {
	AU: {
		name: 'Australia',
		emergency: '000',
		lines: [
			{
				name: 'Lifeline',
				description: 'Crisis support and suicide prevention.',
				phone: '13 11 14',
				text: { number: '0477 13 11 14' },
				hours: '24/7',
				url: 'https://www.lifeline.org.au/',
			},
			{
				name: 'Beyond Blue',
				description: 'Anxiety, depression and general mental health.',
				phone: '1300 22 4636',
				hours: '24/7',
				url: 'https://www.beyondblue.org.au/',
			},
			{
				name: 'Suicide Call Back Service',
				description: 'Counselling for anyone affected by suicide.',
				phone: '1300 659 467',
				hours: '24/7',
				url: 'https://www.suicidecallbackservice.org.au/',
			},
			{
				name: '13YARN',
				description: 'Crisis support for Aboriginal and Torres Strait Islander people.',
				phone: '13 92 76',
				hours: '24/7',
				url: 'https://www.13yarn.org.au/',
			},
			{
				name: '1800RESPECT',
				description: 'Sexual assault, domestic and family violence.',
				phone: '1800 737 732',
				hours: '24/7',
				url: 'https://www.1800respect.org.au/',
			},
		],
	},
	CA: {
		name: 'Canada',
		emergency: '911',
		lines: [
			{
				name: '9-8-8 Suicide Crisis Helpline',
				description: 'National crisis line, in English and French.',
				phone: '988',
				text: { number: '988' },
				hours: '24/7',
				url: 'https://988.ca/',
			},
			{
				name: 'Kids Help Phone',
				description: 'Counselling and crisis support for young people.',
				phone: '1-800-668-6868',
				text: { number: '686868', keyword: 'CONNECT' },
				hours: '24/7',
				url: 'https://kidshelpphone.ca/',
			},
			{
				name: 'Hope for Wellness',
				description: 'Support for First Nations, Inuit and Métis people.',
				phone: '1-855-242-3310',
				hours: '24/7',
				url: 'https://www.hopeforwellness.ca/',
			},
		],
	},
};

export const UNIVERSITIES: University[] = [
	{
		id: 'monash',
		name: 'Monash University',
		country: 'AU',
		domains: ['monash.edu'],
		lines: [
			{
				name: 'Monash after-hours counselling',
				phone: '1300 788 336',
				hours: '24/7',
			},
			{
				name: 'Monash Counselling appointments',
				description: 'Free for all Monash students.',
				phone: '03 9905 3020',
				hours: 'Business hours',
			},
		],
		url: 'https://www.monash.edu/students/support/health/mental-health/resources/after-hours-contacts',
	},
	{
		id: 'unimelb',
		name: 'University of Melbourne',
		country: 'AU',
		domains: ['unimelb.edu.au'],
		lines: [
			{
				name: 'Mental health support line',
				phone: '1300 219 459',
				text: { number: '0480 079 188' },
				hours: '24/7',
			},
			{
				name: 'Counselling and Psychological Services (CAPS)',
				phone: '03 8344 6927',
				hours: 'Business hours',
			},
		],
		url: 'https://services.unimelb.edu.au/counsel/emergencies',
	},
	{
		id: 'rmit',
		name: 'RMIT University',
		country: 'AU',
		domains: ['rmit.edu.au'],
		lines: [
			{
				name: 'RMIT urgent mental health support',
				phone: '1300 305 737',
				text: { number: '0488 884 162' },
				hours: '24/7',
			},
		],
		url: 'https://www.rmit.edu.au/students/support-and-facilities/student-support/counselling/emergency-assistance',
	},
	{
		id: 'deakin',
		name: 'Deakin University',
		country: 'AU',
		domains: ['deakin.edu.au'],
		lines: [
			{
				name: 'After-hours mental health support line',
				phone: '1300 239 002',
				text: { number: '0485 829 309' },
				hours: '5pm–9am weekdays, 24 hours weekends and public holidays',
			},
		],
		url: 'https://www.deakin.edu.au/students/help/emergency-and-crisis-information',
	},
	{
		id: 'latrobe',
		name: 'La Trobe University',
		country: 'AU',
		domains: ['latrobe.edu.au'],
		lines: [
			{
				name: 'After-hours crisis line',
				phone: '1300 146 307',
				text: { number: '0488 884 100' },
				hours: '5pm–9am weekdays, 24 hours weekends and public holidays',
			},
		],
		url: 'https://www.latrobe.edu.au/students/support/wellbeing/services/counselling/emergencies',
	},
	{
		id: 'swinburne',
		name: 'Swinburne University',
		country: 'AU',
		domains: ['swin.edu.au', 'swinburne.edu.au'],
		lines: [
			{
				name: 'Student wellbeing support line',
				phone: '1300 854 144',
				text: { number: '0488 884 145' },
				hours: '24/7',
			},
		],
		url: 'https://www.swinburne.edu.au/life-at-swinburne/locations/your-safety-at-swinburne/after-hours-support',
	},
	{
		id: 'uoft',
		name: 'University of Toronto',
		country: 'CA',
		domains: ['utoronto.ca'],
		lines: [
			{
				name: 'U of T Telus Health Student Support',
				description:
					'Free counselling by phone or chat. From outside North America call 001-416-380-6578.',
				phone: '1-844-451-9700',
				hours: '24/7',
			},
			{
				name: 'Good2Talk',
				description: 'Helpline for post-secondary students in Ontario.',
				phone: '1-866-925-5454',
				text: { number: '686868', keyword: 'GOOD2TALKON' },
				hours: '24/7',
			},
		],
		url: 'https://mentalhealth.utoronto.ca/get-urgent-help/',
	},
];

export function universityForEmail(email: string): University | undefined {
	const domain = email.split('@')[1]?.toLowerCase();
	if (!domain) return undefined;
	return UNIVERSITIES.find((uni) =>
		uni.domains.some((d) => domain === d || domain.endsWith(`.${d}`)),
	);
}
