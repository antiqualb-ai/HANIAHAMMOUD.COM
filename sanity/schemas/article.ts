import { defineArrayMember, defineField, defineType } from 'sanity';

export const THEMES = ['fbl', 'gov', 'succ', 'med', 'women', 'agri', 'edu'];

/** An Insights article. Only "Approved" articles appear on the public site. */
export const article = defineType({
  name: 'article', title: 'Article', type: 'document',
  fields: [
    defineField({ name: 'status', title: 'Status', type: 'string', initialValue: 'draft', options: { list: [{ title: 'Draft (hidden)', value: 'draft' }, { title: 'Approved (published)', value: 'approved' }], layout: 'radio' }, validation: (r) => r.required() }),
    defineField({ name: 'title', type: 'localeString', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title.en' }, validation: (r) => r.required() }),
    defineField({ name: 'dek', title: 'Summary', type: 'localeText' }),
    defineField({ name: 'theme', type: 'string', options: { list: THEMES } }),
    defineField({ name: 'date', type: 'date', validation: (r) => r.required() }),
    defineField({ name: 'readMinutes', title: 'Reading time (minutes)', type: 'number' }),
    defineField({ name: 'body', type: 'array', of: [defineArrayMember({ type: 'object', name: 'section', fields: [defineField({ name: 'heading', type: 'localeString' }), defineField({ name: 'text', type: 'localeText' })], preview: { select: { title: 'heading.en', subtitle: 'text.en' } } })] }),
  ],
  preview: { select: { title: 'title.en', subtitle: 'status' } },
  orderings: [{ title: 'Date, newest', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
});
