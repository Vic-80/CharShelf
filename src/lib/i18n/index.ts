import { derived, get, writable } from 'svelte/store';
import { browser } from '$app/environment';
import type { Dictionary, Locale, TranslateParams } from './types';

const STORAGE_KEY = 'lang';

const dictionaries: Record<Locale, Dictionary> = {
	en: {
		app: {
			name: 'PaperShelf',
			tagline: 'A minimalist personal library.'
		},
		language: {
			label: 'Language',
			toggleAriaLabel: 'Change language',
			switchToSpanish: 'Switch to Spanish',
			switchToEnglish: 'Switch to English',
			spanish: 'Spanish',
			english: 'English'
		},
		common: {
			loading: 'Loading...',
			cancel: 'Cancel',
			delete: 'Delete',
			back: 'Back',
			close: 'Close',
			optional: 'Optional',
			required: 'Required',
			search: 'Search',
			all: 'All'
		},

		landing: {
			meta: {
				title: 'PaperShelf — Your personal library'
			},
			nav: {
				features: 'Features',
				howItWorks: 'How it works',
				login: 'Log in',
				signup: 'Create account'
			},
			hero: {
				eyebrow: 'Your minimalist personal library',
				titleLine1: 'Your shelf,',
				titleLine2: 'made of text.',
				subtitle:
					'Turn movie, series, anime, game, and book covers into color ASCII art. A public, lightweight collection.',
				goToLibrary: 'Go to my library',
				addWork: '+ Add work',
				getStarted: 'Get started',
				seeHowItWorks: 'See how it works',
				statsBrowser: 'in your browser',
				statsImages: 'images on servers',
				statsTypes: 'work types'
			},
			features: {
				heading: 'Everything a shelf should be.',
				subheading: 'Use one part or all of it. Integrated like a platform.',
				asciiEngineTitle: 'ASCII art engine',
				asciiEngineText:
					'Every cover becomes color text pixel art, generated pixel by pixel in your browser.',
				publicLibraryTitle: 'Public library',
				publicLibraryTextStart: 'Your collection lives at',
				publicLibraryCode: '/@username',
				publicLibraryTextEnd: ', ready to be shared and visited.',
				privacyTitle: 'Privacy first',
				privacyText: 'Images are never uploaded. Only the resulting ASCII text is stored.',
				authTitle: 'Auth with RLS',
				authText: 'Email and password accounts, protected by Supabase Row Level Security.',
				searchTitle: 'Search and filters',
				searchText: 'Find any work by title or type instantly.',
				adjustableTitle: 'Adjustable ASCII',
				adjustableText: 'Columns, contrast, character set, and color inversion, in real time.'
			},
			how: {
				heading: 'From image to shelf in three steps.',
				uploadTitle: 'Upload an image',
				uploadText: 'Choose your work cover. It is processed locally, never uploaded.',
				adjustTitle: 'Adjust the ASCII',
				adjustText: 'Tweak columns, contrast, and colors until it looks right.',
				shareTitle: 'Share your shelf',
				shareTextStart: 'Your public library is ready at',
				shareCode: '/@username',
				shareTextEnd: '.'
			},
			footer: {
				tagline: 'A minimalist personal library, made of text.',
				product: 'Product',
				account: 'Account',
				features: 'Features',
				howItWorks: 'How it works',
				myLibrary: 'My library',
				addWork: 'Add work',
				createAccount: 'Create account',
				login: 'Log in',
				rights: '© 2026 PaperShelf.'
			}
		},

		nav: {
			auth: {
				addWork: '+ Add work',
				signOut: 'Sign out',
				signingOut: 'Signing out...'
			}
		}
	},
	es: {
		app: {
			name: 'PaperShelf',
			tagline: 'Una biblioteca personal minimalista.'
		},
		language: {
			label: 'Idioma',
			toggleAriaLabel: 'Cambiar idioma',
			switchToSpanish: 'Cambiar a español',
			switchToEnglish: 'Cambiar a inglés',
			spanish: 'Español',
			english: 'Inglés'
		},
		common: {
			loading: 'Cargando...',
			cancel: 'Cancelar',
			delete: 'Eliminar',
			back: 'Volver',
			close: 'Cerrar',
			optional: 'Opcional',
			required: 'Obligatorio',
			search: 'Buscar',
			all: 'Todas'
		},

		landing: {
			meta: {
				title: 'PaperShelf — Tu biblioteca personal'
			},
			nav: {
				features: 'Características',
				howItWorks: 'Cómo funciona',
				login: 'Iniciar sesión',
				signup: 'Crear cuenta'
			},
			hero: {
				eyebrow: 'Tu biblioteca personal minimalista',
				titleLine1: 'Tu estantería,',
				titleLine2: 'hecha de texto.',
				subtitle:
					'Convierte portadas de películas, series, anime, juegos y libros en arte ASCII a color. Una colección pública y ligera.',
				goToLibrary: 'Ir a mi biblioteca',
				addWork: '+ Agregar obra',
				getStarted: 'Comenzar ahora',
				seeHowItWorks: 'Ver cómo funciona',
				statsBrowser: 'en tu navegador',
				statsImages: 'imágenes en servidores',
				statsTypes: 'tipos de obra'
			},
			features: {
				heading: 'Todo lo que una estantería debe ser.',
				subheading: 'Usa una parte o todo. Integrado como una plataforma.',
				asciiEngineTitle: 'Motor ASCII art',
				asciiEngineText:
					'Cada portada se convierte en pixel art de texto a color, generado píxel a píxel en tu navegador.',
				publicLibraryTitle: 'Biblioteca pública',
				publicLibraryTextStart: 'Tu colección vive en',
				publicLibraryCode: '/@username',
				publicLibraryTextEnd: ', lista para compartirse y visitarse.',
				privacyTitle: 'Privacidad primero',
				privacyText: 'Las imágenes nunca se suben. Solo se guarda el texto ASCII resultante.',
				authTitle: 'Auth con RLS',
				authText: 'Cuentas con email y contraseña, protegidas por Row Level Security de Supabase.',
				searchTitle: 'Búsqueda y filtros',
				searchText: 'Encuentra cualquier obra por título o por tipo al instante.',
				adjustableTitle: 'ASCII ajustable',
				adjustableText:
					'Columnas, contraste, set de caracteres e inversión de color, en tiempo real.'
			},
			how: {
				heading: 'De imagen a estantería en tres pasos.',
				uploadTitle: 'Sube una imagen',
				uploadText: 'Elige la portada de tu obra. Se procesa localmente, sin subirse.',
				adjustTitle: 'Ajusta el ASCII',
				adjustText: 'Mueve columnas, contraste y colores hasta que se vea perfecto.',
				shareTitle: 'Comparte tu estantería',
				shareTextStart: 'Tu biblioteca pública queda lista en',
				shareCode: '/@username',
				shareTextEnd: '.'
			},
			footer: {
				tagline: 'Una biblioteca personal minimalista, hecha de texto.',
				product: 'Producto',
				account: 'Cuenta',
				features: 'Características',
				howItWorks: 'Cómo funciona',
				myLibrary: 'Mi biblioteca',
				addWork: 'Agregar obra',
				createAccount: 'Crear cuenta',
				login: 'Iniciar sesión',
				rights: '© 2026 PaperShelf.'
			}
		},

		nav: {
			auth: {
				addWork: '+ Agregar',
				signOut: 'Salir',
				signingOut: 'Saliendo...'
			}
		}
	}
};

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
