import { derived, get, writable } from 'svelte/store';
import { browser } from '$app/environment';
import type { Dictionary, Locale, TranslateParams } from './types';
import { en } from './locales/en';
import { es } from './locales/es';

const STORAGE_KEY = 'lang';

const dictionaries: Record<Locale, Dictionary> = { en, es };

let initialized = false;

function isValidLocale(value: string | null): value is Locale {
	return value === 'en' || value === 'es';
}

function readStoredLocale(): Locale | null {
	if (!browser) return null;

	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		return isValidLocale(stored) ? stored : null;
	} catch {
		return null;
	}
}

function persistLocale(next: Locale) {
	if (!browser) return;

	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch {
		// Ignore storage errors.
	}
}

function detectBrowserLocale(): Locale {
	if (!browser) return 'en';

	const languages = navigator.languages ?? [navigator.language];

	for (const language of languages) {
		const normalized = language.toLowerCase();

		if (normalized.startsWith('es')) return 'es';
		if (normalized.startsWith('en')) return 'en';
	}

	return 'en';
}

function lookup(dictionary: Dictionary, key: string): string | undefined {
	let current: unknown = dictionary;

	for (const part of key.split('.')) {
		if (current === null || typeof current !== 'object') return undefined;
		current = (current as Record<string, unknown>)[part];
	}

	return typeof current === 'string' ? current : undefined;
}

function translate(locale: Locale, key: string, params?: TranslateParams): string {
	let text = lookup(dictionaries[locale], key) ?? lookup(dictionaries.en, key) ?? key;

	if (params) {
		for (const [name, value] of Object.entries(params)) {
			text = text.split(`{${name}}`).join(String(value));
		}
	}

	return text;
}

export const locale = writable<Locale>('en');

export const t = derived(locale, (currentLocale) => {
	return (key: string, params?: TranslateParams) => translate(currentLocale, key, params);
});

export function getLocale(): Locale {
	return get(locale);
}

export function setLocale(next: Locale, options: { persist?: boolean } = {}) {
	locale.set(next);

	if (!browser) return;

	if (options.persist !== false) {
		persistLocale(next);
	}

	document.documentElement.lang = next;
}

export function initLocale() {
	if (!browser || initialized) return;

	const stored = readStoredLocale();

	if (stored) {
		setLocale(stored, { persist: false });
	} else {
		setLocale(detectBrowserLocale(), { persist: false });
	}

	initialized = true;
}

export function toggleLocale() {
	setLocale(getLocale() === 'en' ? 'es' : 'en');
}
