import { defineField, defineType } from 'sanity';

/** Every editable text exists in English, Arabic and French. English is required; others fall back to English. */
const LANGS = [
  { id: 'en', title: 'English', required: true },
  { id: 'ar', title: 'العربية (Arabic)' },
  { id: 'fr', title: 'Français (French)' },
];
const make = (name: string, type: 'string' | 'text') =>
  defineType({
    name, title: type === 'text' ? 'Localized text' : 'Localized string', type: 'object',
    fieldsets: [{ name: 'tr', title: 'Translations', options: { collapsible: true, collapsed: false } }],
    fields: LANGS.map((l) => defineField({ name: l.id, title: l.title, type, ...(type === 'text' ? { rows: 4 } : {}), fieldset: l.required ? undefined : 'tr', validation: l.required ? (r) => r.required() : undefined })),
  });
export const localeString = make('localeString', 'string');
export const localeText = make('localeText', 'text');
