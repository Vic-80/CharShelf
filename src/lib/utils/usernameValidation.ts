export interface UsernameValidationResult {
	valid: boolean;
	message?: string;
}

export function validateUsername(value: string): UsernameValidationResult {
	if (!value.trim()) {
		return { valid: false, message: 'auth.validation.usernameRequired' };
	}
	if (value.length < 3) {
		return { valid: false, message: 'auth.validation.usernameMin' };
	}
	if (value.length > 30) {
		return { valid: false, message: 'auth.validation.usernameMax' };
	}
	const usernameRegex = /^[a-z0-9][a-z0-9_-]{2,29}$/;
	if (!usernameRegex.test(value)) {
		return {
			valid: false,
			message: 'auth.validation.usernameFormat'
		};
	}
	return { valid: true };
}
