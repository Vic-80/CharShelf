export type Locale = 'en' | 'es';

export type Dictionary = {
	[key: string]: string | Dictionary;
};

export type TranslateParams = Record<string, string | number>;
