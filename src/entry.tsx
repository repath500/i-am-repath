import { createRoot, hydrateRoot } from 'react-dom/client'
import Portfolio from './Portfolio'
import { pages, type Page } from './pages'
const root = document.getElementById('root')!
const path = location.pathname.replace(/\/$/, '') || '/'
const page = Object.hasOwn(pages, path) ? (path as Page) : '/'
const app = <Portfolio page={page} />
if (root.hasChildNodes()) hydrateRoot(root, app)
else {
  document.title = pages[page].title
  createRoot(root).render(app)
}
