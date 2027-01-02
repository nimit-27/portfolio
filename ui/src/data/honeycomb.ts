import type { HoneycombCell } from '../components/home/HoneycombGrid';
import content from './hexagons.json';

export type PortfolioPage = { title: string; description: string };
export const notFound: PortfolioPage = content.notFound;

// JSON imports widen tone to string. Check it before passing cells to the grid.
function toCell(cell: Omit<HoneycombCell, 'tone'> & { tone: string }): HoneycombCell {
  const { tone } = cell;
  if (tone !== 'gold' && tone !== 'violet' && tone !== 'blue' && tone !== 'mint' && tone !== 'ember') {
    throw new Error(`Unknown tone for ${cell.id}: ${tone}`);
  }
  return { ...cell, tone };
}

export const honeycombCells = content.home.map(toCell);

// A route turns a home cell into a link and registers its destination in App.
export const portfolioPages = honeycombCells.flatMap(({ route, data: { title, description } }) => {
  if (!route) return [];
  if (!title || !description) throw new Error(`Missing title or description for ${route}`);
  return [{ path: route, title, description }];
});

// Every destination, including the missing-page view, shares this layout.
export function buildPageHoneycombCells(page: PortfolioPage): HoneycombCell[] {
  const header = toCell(content.pageTitle);
  return [
    { ...header, data: { ...header.data, title: page.title, subtitle: page.description } },
    ...content.pageDecorations.map(toCell),
  ];
}
