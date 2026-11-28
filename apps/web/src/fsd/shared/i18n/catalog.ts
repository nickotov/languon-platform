import type { Locale } from './config';

export type LocalizedValue<T = string> = Readonly<Record<Locale, T>>;
export type EnglishMessageCatalog = Record<
    string,
    Readonly<Record<Exclude<Locale, 'en'>, string>>
>;

/** Some catalogs use their English source label as their message key. */
export function englishMessage<Catalog extends EnglishMessageCatalog>(
    catalog: Catalog,
    message: keyof Catalog & string,
    locale: Locale,
): string {
    return locale === 'en' ? message : catalog[message]![locale];
}
