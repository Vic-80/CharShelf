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
		},

		auth: {
			layout: {
				tagline: 'A minimalist personal library.'
			},
			common: {
				email: 'Email',
				password: 'Password',
				confirmPassword: 'Confirm password',
				username: 'Username',
				emailPlaceholder: 'you@email.com',
				passwordPlaceholder: '••••••••'
			},
			validation: {
				emailRequired: 'Email is required',
				emailInvalid: 'Enter a valid email',
				passwordRequired: 'Password is required',
				passwordMin: 'At least 8 characters',
				passwordUppercase: 'At least one uppercase letter',
				passwordLowercase: 'At least one lowercase letter',
				passwordNumber: 'At least one number',
				confirmPasswordRequired: 'Confirm your password',
				confirmPasswordMismatch: 'Passwords do not match',
				usernameRequired: 'Username is required',
				usernameMin: 'At least 3 characters',
				usernameMax: 'Maximum 30 characters',
				usernameFormat:
					'Only lowercase letters, numbers, hyphens, and underscores. It must start with a letter or number.',
				usernameTaken: 'This username is already in use',
				usernameCheckError: 'Error checking availability',
				usernameChooseAvailable: 'Choose a valid and available username',
				notAuthenticated: 'You are not authenticated'
			},
			errors: {
				unexpected: 'An unexpected error occurred. Please try again.'
			},
			login: {
				metaTitle: 'Log in — PaperShelf',
				title: 'Log in',
				subtitle: 'Welcome back to your library.',
				submit: 'Log in',
				submitting: 'Logging in...',
				confirmed: 'Email confirmed! You can now log in.',
				confirmationFailed: 'Confirmation failed. Try again or request a new email.',
				switchText: "Don't have an account?",
				switchLink: 'Create account',
				errors: {
					invalidCredentials: 'Invalid email or password',
					emailNotConfirmed: 'Confirm your email before logging in. Check your inbox.',
					rateLimit: 'Too many attempts. Please wait a moment.'
				}
			},
			signup: {
				metaTitle: 'Create account — PaperShelf',
				title: 'Create account',
				subtitle: 'Start your minimalist personal library.',
				submit: 'Create account',
				submitting: 'Creating account...',
				successRedirect: 'Account created! Redirecting...',
				successConfirm: 'Account created! Check your email to confirm your account.',
				passwordHint: 'At least 8 characters, with uppercase, lowercase, and number.',
				switchText: 'Already have an account?',
				switchLink: 'Log in',
				errors: {
					alreadyRegistered: 'This email is already registered. Want to log in?',
					otherProvider: 'This email is already registered with another provider.',
					rateLimit: 'Too many attempts. Please wait a moment.'
				}
			},
			username: {
				metaTitle: 'Choose your username — PaperShelf',
				title: 'Choose your username',
				subtitleStart: 'This will be your public identifier:',
				placeholder: 'username',
				submit: 'Continue',
				submitting: 'Saving...',
				checking: 'Checking availability...',
				available: 'Available',
				taken: 'Already in use'
			}
		},

		library: {
			subtitle: {
				empty: 'You have not added any works yet.',
				one: '{count} work in your collection.',
				other: '{count} works in your collection.',
				filteredOne: '{visible} of {total} works matches.',
				filteredOther: '{visible} of {total} works match.'
			},
			searchPlaceholder: 'Search by title…',
			searchAriaLabel: 'Search works by title',
			sortLabel: 'Sort by',
			sort: {
				added: 'Date added',
				updated: 'Last updated',
				title: 'Title',
				year: 'Year'
			},
			noResults: 'No results',
			filters: {
				ariaLabel: 'Filter by type',
				all: 'All'
			}
		},
		workType: {
			movie: 'Movie',
			series: 'Series',
			anime: 'Anime',
			game: 'Game',
			book: 'Book'
		},

		workForm: {
			fields: {
				title: 'Title',
				type: 'Type',
				year: 'Year',
				synopsis: 'Synopsis',
				notes: 'Personal notes',
				cover: 'Cover (ASCII art)'
			},
			placeholders: {
				title: 'E.g. Blade Runner 2049',
				year: 'E.g. 2017',
				synopsis: 'Brief description of the work...',
				notes: 'Your thoughts, opinions, memories...'
			},
			hints: {
				year: 'Optional. Between 1900 and 2100.',
				synopsis: 'Optional. Describe what the work is about.',
				notes: 'Optional. Space for your personal reflections.',
				coverAdd:
					'Optional. The image is converted to ASCII art in your browser; it is never uploaded to the server.',
				coverEdit:
					'To regenerate the ASCII, upload the image again. Parameters are preloaded from your last configuration.'
			},
			buttons: {
				saving: 'Saving...'
			},
			errors: {
				duplicate: 'A work with this data already exists',
				unexpected: 'An unexpected error occurred. Please try again.',
				deleteFailed: 'An error occurred while deleting the work.',
				invalidAscii: 'The cover data is invalid. Please regenerate the ASCII art.'
			},
			delete: {
				button: 'Delete this work',
				title: 'Delete this work?',
				textStart: 'You are about to delete',
				textEnd: '. This action cannot be undone.',
				cancel: 'Cancel',
				confirm: 'Yes, delete',
				deleting: 'Deleting...'
			},
			validation: {
				titleRequired: 'Title is required',
				titleMax: 'Maximum 500 characters',
				yearInvalid: 'Enter a valid year',
				yearTooOld: 'Year is too early',
				yearTooFuture: 'Year is too far in the future',
				yearInteger: 'Year must be an integer'
			}
		},
		addWork: {
			metaTitle: 'Add work — PaperShelf',
			title: 'Add work',
			subtitle: 'Add a new work to your personal library.',
			submit: 'Add work',
			success: 'Work added successfully!'
		},
		editWork: {
			metaTitle: 'Edit: {title} — PaperShelf',
			title: 'Edit work',
			subtitle: 'Modify the details of your work.',
			submit: 'Save changes',
			success: 'Changes saved!'
		},

		ascii: {
			controls: {
				columns: 'Columns: {count}',
				contrast: 'Contrast: {value}',
				charset: 'Character set',
				invertColors: 'Invert colors'
			},
			charset: {
				default: 'Default',
				detailed: 'Detailed',
				blocks: 'Blocks',
				binary: 'Binary',
				minimal: 'Minimal'
			},
			preview: {
				processing: 'Processing image in canvas…',
				finalPreview: 'Final preview',
				savedHint: 'This is how it will be saved in your library',
				ariaLabel: 'Color ASCII preview'
			}
		},
		uploader: {
			previewAlt: 'Cover preview',
			remove: 'Remove',
			reading: 'Reading image...',
			uploadText: 'Upload cover image',
			uploadHint: 'JPG, PNG, WEBP or GIF · Max. {max}MB',
			errors: {
				unsupportedFormat: 'Unsupported format. Use JPG, PNG, WEBP or GIF.',
				tooLarge: 'Image too large ({size}MB). Maximum {max}MB.',
				readError: 'Error reading the file. Please try again.'
			}
		},
		theme: {
			toggleToDark: 'Switch to dark mode',
			toggleToLight: 'Switch to light mode'
		},

		workDetail: {
			back: 'Back',
			edit: 'Edit',
			synopsis: 'Synopsis',
			notes: 'Personal notes',
			addedOn: 'Added on {date}',
			updatedOn: 'Updated on {date}'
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
		},

		auth: {
			layout: {
				tagline: 'Una biblioteca personal minimalista.'
			},
			common: {
				email: 'Email',
				password: 'Contraseña',
				confirmPassword: 'Confirmar contraseña',
				username: 'Username',
				emailPlaceholder: 'tu@email.com',
				passwordPlaceholder: '••••••••'
			},
			validation: {
				emailRequired: 'El email es obligatorio',
				emailInvalid: 'Ingresa un email válido',
				passwordRequired: 'La contraseña es obligatoria',
				passwordMin: 'Mínimo 8 caracteres',
				passwordUppercase: 'Al menos una mayúscula',
				passwordLowercase: 'Al menos una minúscula',
				passwordNumber: 'Al menos un número',
				confirmPasswordRequired: 'Confirma tu contraseña',
				confirmPasswordMismatch: 'Las contraseñas no coinciden',
				usernameRequired: 'El username es obligatorio',
				usernameMin: 'Mínimo 3 caracteres',
				usernameMax: 'Máximo 30 caracteres',
				usernameFormat:
					'Solo minúsculas, números, guiones y guiones bajos. Debe empezar con letra o número.',
				usernameTaken: 'Este username ya está en uso',
				usernameCheckError: 'Error al verificar disponibilidad',
				usernameChooseAvailable: 'Elige un username válido y disponible',
				notAuthenticated: 'No estás autenticado'
			},
			errors: {
				unexpected: 'Ocurrió un error inesperado. Intenta de nuevo.'
			},
			login: {
				metaTitle: 'Iniciar sesión — PaperShelf',
				title: 'Iniciar sesión',
				subtitle: 'Bienvenido de vuelta a tu biblioteca.',
				submit: 'Iniciar sesión',
				submitting: 'Iniciando sesión...',
				confirmed: '¡Email confirmado! Ya puedes iniciar sesión.',
				confirmationFailed: 'La confirmación falló. Intenta de nuevo o solicita un nuevo email.',
				switchText: '¿No tienes cuenta?',
				switchLink: 'Crear cuenta',
				errors: {
					invalidCredentials: 'Email o contraseña incorrectos',
					emailNotConfirmed:
						'Confirma tu email antes de iniciar sesión. Revisa tu bandeja de entrada.',
					rateLimit: 'Demasiados intentos. Espera un momento.'
				}
			},
			signup: {
				metaTitle: 'Crear cuenta — PaperShelf',
				title: 'Crear cuenta',
				subtitle: 'Comienza tu biblioteca personal minimalista.',
				submit: 'Crear cuenta',
				submitting: 'Creando cuenta...',
				successRedirect: '¡Cuenta creada! Redirigiendo...',
				successConfirm: '¡Cuenta creada! Revisa tu email para confirmar tu cuenta.',
				passwordHint: 'Mínimo 8 caracteres, con mayúscula, minúscula y número.',
				switchText: '¿Ya tienes cuenta?',
				switchLink: 'Inicia sesión',
				errors: {
					alreadyRegistered: 'Este email ya está registrado. ¿Quieres iniciar sesión?',
					otherProvider: 'Este email ya está registrado con otro proveedor.',
					rateLimit: 'Demasiados intentos. Espera un momento.'
				}
			},
			username: {
				metaTitle: 'Elige tu username — PaperShelf',
				title: 'Elige tu username',
				subtitleStart: 'Este será tu identificador público:',
				placeholder: 'username',
				submit: 'Continuar',
				submitting: 'Guardando...',
				checking: 'Verificando disponibilidad...',
				available: 'Disponible',
				taken: 'Ya está en uso'
			}
		},

		library: {
			subtitle: {
				empty: 'Aún no has agregado obras.',
				one: '{count} obra en tu colección.',
				other: '{count} obras en tu colección.',
				filteredOne: '{visible} de {total} obras coincide.',
				filteredOther: '{visible} de {total} obras coinciden.'
			},
			searchPlaceholder: 'Buscar por título…',
			searchAriaLabel: 'Buscar obras por título',
			sortLabel: 'Ordenar por',
			sort: {
				added: 'Fecha agregada',
				updated: 'Última actualización',
				title: 'Título',
				year: 'Año'
			},
			noResults: 'Sin resultados',
			filters: {
				ariaLabel: 'Filtrar por tipo',
				all: 'Todas'
			}
		},
		workType: {
			movie: 'Película',
			series: 'Serie',
			anime: 'Anime',
			game: 'Juego',
			book: 'Libro'
		},

		workForm: {
			fields: {
				title: 'Título',
				type: 'Tipo',
				year: 'Año',
				synopsis: 'Sinopsis',
				notes: 'Notas personales',
				cover: 'Portada (ASCII art)'
			},
			placeholders: {
				title: 'Ej: Blade Runner 2049',
				year: 'Ej: 2017',
				synopsis: 'Breve descripción de la obra...',
				notes: 'Tus pensamientos, opiniones, recuerdos...'
			},
			hints: {
				year: 'Opcional. Entre 1900 y 2100.',
				synopsis: 'Opcional. Describe de qué trata la obra.',
				notes: 'Opcional. Espacio para tus reflexiones personales.',
				coverAdd:
					'Opcional. La imagen se convierte a ASCII art en tu navegador; nunca se sube al servidor.',
				coverEdit:
					'Para regenerar el ASCII, vuelve a subir la imagen. Los parámetros se precargan de tu última configuración.'
			},
			buttons: {
				saving: 'Guardando...'
			},
			errors: {
				duplicate: 'Ya existe una obra con estos datos',
				unexpected: 'Ocurrió un error inesperado. Intenta de nuevo.',
				deleteFailed: 'Ocurrió un error al eliminar la obra.',
				invalidAscii: 'Los datos de la portada no son válidos. Regenera el arte ASCII.'
			},
			delete: {
				button: 'Eliminar esta obra',
				title: '¿Eliminar esta obra?',
				textStart: 'Estás a punto de eliminar',
				textEnd: '. Esta acción no se puede deshacer.',
				cancel: 'Cancelar',
				confirm: 'Sí, eliminar',
				deleting: 'Eliminando...'
			},
			validation: {
				titleRequired: 'El título es obligatorio',
				titleMax: 'Máximo 500 caracteres',
				yearInvalid: 'Ingresa un año válido',
				yearTooOld: 'Año muy antiguo',
				yearTooFuture: 'Año muy futuro',
				yearInteger: 'El año debe ser un número entero'
			}
		},
		addWork: {
			metaTitle: 'Agregar obra — PaperShelf',
			title: 'Agregar obra',
			subtitle: 'Añade una nueva obra a tu biblioteca personal.',
			submit: 'Agregar obra',
			success: '¡Obra agregada exitosamente!'
		},
		editWork: {
			metaTitle: 'Editar: {title} — PaperShelf',
			title: 'Editar obra',
			subtitle: 'Modifica los detalles de tu obra.',
			submit: 'Guardar cambios',
			success: '¡Cambios guardados!'
		},

		ascii: {
			controls: {
				columns: 'Columnas: {count}',
				contrast: 'Contraste: {value}',
				charset: 'Set de caracteres',
				invertColors: 'Invertir colores'
			},
			charset: {
				default: 'Predeterminado',
				detailed: 'Detallado',
				blocks: 'Bloques',
				binary: 'Binario',
				minimal: 'Mínimo'
			},
			preview: {
				processing: 'Procesando imagen en el canvas…',
				finalPreview: 'Vista previa final',
				savedHint: 'Así se guardará en tu biblioteca',
				ariaLabel: 'Vista previa ASCII a color'
			}
		},
		uploader: {
			previewAlt: 'Vista previa de la portada',
			remove: 'Quitar',
			reading: 'Leyendo imagen...',
			uploadText: 'Subir imagen de portada',
			uploadHint: 'JPG, PNG, WEBP o GIF · Máx. {max}MB',
			errors: {
				unsupportedFormat: 'Formato no soportado. Usa JPG, PNG, WEBP o GIF.',
				tooLarge: 'Imagen muy pesada ({size}MB). Máximo {max}MB.',
				readError: 'Error al leer el archivo. Intenta de nuevo.'
			}
		},
		theme: {
			toggleToDark: 'Cambiar a modo oscuro',
			toggleToLight: 'Cambiar a modo claro'
		},

		workDetail: {
			back: 'Volver',
			edit: 'Editar',
			synopsis: 'Sinopsis',
			notes: 'Notas personales',
			addedOn: 'Agregada el {date}',
			updatedOn: 'Actualizada el {date}'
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
