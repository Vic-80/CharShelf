import type { Dictionary } from '../types';

export const es: Dictionary = {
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
		all: 'Todas',
		notFoundTitle: 'Página no encontrada',
		notFoundText: 'La página que buscas no existe o ha sido movida.',
		errorTitle: 'Algo salió mal',
		errorText: 'Ocurrió un error inesperado. Inténtalo de nuevo.',
		goHome: 'Ir al inicio',
		skipToContent: 'Saltar al contenido'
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
			adjustableText: 'Columnas, contraste, set de caracteres e inversión de color, en tiempo real.'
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
			signingOut: 'Saliendo...',
			settings: 'Ajustes',
			setUsername: 'Elegir username',
			search: 'Buscar',
			menu: 'Menú',
			closeMenu: 'Cerrar menú'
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
			usernameUnchanged: 'Elige un username diferente',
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
			emptyVisitor: 'Esta biblioteca está vacía.',
			one: '{count} obra en tu colección.',
			other: '{count} obras en tu colección.',
			filteredOne: '{visible} de {total} obras coincide.',
			filteredOther: '{visible} de {total} obras coinciden.'
		},
		searchPlaceholder: 'Buscar por título…',
		searchAriaLabel: 'Buscar obras por título',
		searchClear: 'Limpiar búsqueda',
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
			year: 'Opcional.',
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
			minimal: 'Mínimo',
			solid: 'Sólido'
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

	settings: {
		metaTitle: 'Ajustes — PaperShelf',
		title: 'Ajustes',
		subtitle: 'Administra tu cuenta, seguridad y privacidad.',
		sections: {
			username: {
				title: 'Username',
				description: 'Este es tu identificador público. Los cambios se reflejan en /@username.',
				save: 'Guardar username',
				success: 'Username actualizado a @{username}.'
			},
			email: {
				title: 'Email',
				description: 'Tu email de acceso. Se enviará una confirmación a la nueva dirección.',
				save: 'Cambiar email',
				confirmationSent: 'Email de confirmación enviado a la nueva dirección.',
				unchanged: 'Ingresa un email nuevo para cambiarlo.',
				alreadyRegistered: 'Este email ya está registrado.'
			},
			password: {
				title: 'Contraseña',
				description: 'Confirma tu contraseña actual antes de establecer una nueva.',
				currentPassword: 'Contraseña actual',
				newPassword: 'Nueva contraseña',
				confirmPassword: 'Confirmar nueva contraseña',
				save: 'Cambiar contraseña',
				success: 'Contraseña actualizada correctamente.',
				minLength: 'La nueva contraseña debe tener al menos 6 caracteres.',
				mismatch: 'Las contraseñas no coinciden.',
				wrongCurrent: 'La contraseña actual es incorrecta.'
			},
			delete: {
				title: 'Eliminar cuenta',
				description: 'Esto eliminará permanentemente tu perfil y todas tus obras.',
				confirmLabel: 'Escribe tu username actual para confirmar',
				confirmPlaceholder: 'Tu @username',
				warning: 'Esta acción es irreversible.',
				button: 'Eliminar mi cuenta',
				mismatch: 'El username ingresado no coincide.',
				missingKey: 'No se puede eliminar la cuenta: falta la clave requerida en el servidor.',
				failed: 'No se pudo eliminar la cuenta. Intenta de nuevo.'
			}
		}
	},

	workDetail: {
		back: 'Volver',
		edit: 'Editar',
		synopsis: 'Sinopsis',
		notes: 'Notas personales',
		addedOn: 'Agregada el {date}',
		updatedOn: 'Actualizada el {date}'
	}
};
