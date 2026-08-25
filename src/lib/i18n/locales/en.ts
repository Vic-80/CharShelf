import type { Dictionary } from '../types';

export const en: Dictionary = {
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
		all: 'All',
		notFoundTitle: 'Page not found',
		notFoundText: 'The page you are looking for does not exist or has moved.',
		errorTitle: 'Something went wrong',
		errorText: 'An unexpected error occurred. Please try again.',
		goHome: 'Go home',
		skipToContent: 'Skip to content'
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
			signingOut: 'Signing out...',
			settings: 'Settings',
			setUsername: 'Set username',
			search: 'Search',
			menu: 'Menu',
			closeMenu: 'Close menu'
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
			usernameUnchanged: 'Choose a different username',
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
			emptyVisitor: 'This shelf is empty.',
			one: '{count} work in your collection.',
			other: '{count} works in your collection.',
			filteredOne: '{visible} of {total} works matches.',
			filteredOther: '{visible} of {total} works match.'
		},
		searchPlaceholder: 'Search by title…',
		searchAriaLabel: 'Search works by title',
		searchClear: 'Clear search',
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
			year: 'Optional.',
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
			minimal: 'Minimal',
			solid: 'Solid'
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

	settings: {
		metaTitle: 'Settings — PaperShelf',
		title: 'Settings',
		subtitle: 'Manage your account, security, and privacy.',
		sections: {
			username: {
				title: 'Username',
				description: 'This is your public identifier. Changes are reflected at /@username.',
				save: 'Save username',
				success: 'Username updated to @{username}.'
			},
			email: {
				title: 'Email',
				description: 'Your login email. A confirmation will be sent to the new address.',
				save: 'Change email',
				confirmationSent: 'Confirmation email sent to the new address.',
				unchanged: 'Enter a new email to change it.',
				alreadyRegistered: 'This email is already registered.'
			},
			password: {
				title: 'Password',
				description: 'Confirm your current password before setting a new one.',
				currentPassword: 'Current password',
				newPassword: 'New password',
				confirmPassword: 'Confirm new password',
				save: 'Change password',
				success: 'Password updated successfully.',
				minLength: 'New password must be at least 6 characters.',
				mismatch: 'Passwords do not match.',
				wrongCurrent: 'Current password is incorrect.'
			},
			delete: {
				title: 'Delete account',
				description: 'This will permanently remove your profile and all works.',
				confirmLabel: 'Type your current username to confirm',
				confirmPlaceholder: 'Your @username',
				warning: 'This action is irreversible.',
				button: 'Delete my account',
				mismatch: 'Typed username does not match.',
				missingKey: 'Cannot delete account: server is missing the required key.',
				failed: 'Could not delete account. Please try again.'
			}
		}
	},

	workDetail: {
		back: 'Back',
		edit: 'Edit',
		synopsis: 'Synopsis',
		notes: 'Personal notes',
		addedOn: 'Added on {date}',
		updatedOn: 'Updated on {date}'
	}
};
