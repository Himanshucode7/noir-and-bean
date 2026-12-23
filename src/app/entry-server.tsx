/**
 * Server entry, used only at build time by scripts/prerender.mjs to write each page's
 * markup into its HTML file. The browser then hydrates that markup.
 */
import type { ReactElement } from 'react'
import { prerender } from 'react-dom/static'
import { HomePage } from './HomePage'
import { MenuPage } from './MenuPage'
import { NotFoundPage } from './NotFoundPage'

export type Page = 'home' | 'menu' | 'notFound'

const pages: Record<Page, () => ReactElement> = {
  home: () => <HomePage />,
  menu: () => <MenuPage />,
  notFound: () => <NotFoundPage />,
}

/** Renders a page to HTML once everything in it has loaded (prerender waits for all data). */
export async function render(page: Page): Promise<string> {
  const { prelude } = await prerender(pages[page]())
  return new Response(prelude).text()
}
