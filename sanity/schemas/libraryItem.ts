import { defineField, defineType } from 'sanity';
import { THEMES } from './article';

/** A research or publication record. Add only items that appear in Dr. Hammoud's CV or that she has confirmed. */
export const libraryItem = defineType({
  name: 'libraryItem', title: 'Research library item', type: 'document',
  fields: [
    defineField({ name: 'year', type: 'number', validation: (r) => r.required() }),
    defineField({ name: 'type', type: 'string', options: { list: ['doctoral', 'masters', 'policy', 'study', 'brief', 'templates', 'research', 'talk'] } }),
    defineField({ name: 'themes', type: 'array', of: [{ type: 'string' }], options: { list: THEMES } }),
    defineField({ name: 'title', type: 'localeString', validation: (r) => r.required() }),
    defineField({ name: 'description', type: 'localeText' }),
    defineField({ name: 'language', title: 'Language of the original', type: 'string', options: { list: ['', 'en', 'ar', 'fr'] } }),
  ],
  preview: { select: { title: 'title.en', subtitle: 'year' } },
});
