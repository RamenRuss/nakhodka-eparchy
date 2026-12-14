import { sections } from '../data/sections.js';
import { titleOf, descriptions } from '../data/site.js';
import { pageHead, innerLayout } from '../components/ui.js';
import { renderBlocks } from '../components/blocks.js';
import notFound from './notFound.js';

const darkHeads = ['fotoalbom', 'videoalbom', 'palomnichestv', 'o-khrame'];

export default (slug) => {
  const data = sections[slug];
  const title = titleOf(slug);
  if (!data || !title) return notFound();

  const page = `${pageHead({
    title,
    lead: data.lead || descriptions[slug] || '',
    items: [{ title }],
    dark: darkHeads.includes(slug),
  })}
  ${innerLayout(
    `<div class="prose">${renderBlocks(data.blocks)}</div>`,
    slug,
    { wide: data.width === 'narrow' },
  )}`;

  return {
    title,
    description: data.lead || descriptions[slug] || '',
    html: page,
  };
};
