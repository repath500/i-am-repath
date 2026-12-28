/// <reference types="node" />
import { readFileSync, writeFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import Portfolio from '../src/Portfolio'
import { origin, pages, email, linkedin, github, type Page } from '../src/pages'
import { scenes } from '../src/chapters'

const shell = readFileSync('dist/index.html', 'utf8')
const write = (file: string, data: string) =>
  writeFileSync('dist/' + file, data + '\n')
const paths = Object.keys(pages) as Page[]
const publicPaths = paths.filter((path) => path !== '/inbox')
const author = { '@id': origin + '/#ray' }
const site = { '@id': origin + '/#website' }
const person = {
  ...author,
  '@type': 'Person',
  name: 'Repath Khan',
  alternateName: 'Ray',
  url: origin + '/about',
  email,
  jobTitle: 'Founder and Chief Engineer',
  worksFor: {
    '@type': 'Organization',
    name: 'Leemer Group',
    url: 'https://leemergroup.com/',
    founder: author,
  },
  homeLocation: {
    '@type': 'City',
    name: 'Waterford',
    containedInPlace: { '@type': 'Country', name: 'Ireland' },
  },
  sameAs: [
    github,
    linkedin,
    'https://leemergroup.com/leadership/repath-khan',
    'https://www.leemerlabs.com/founder',
    'https://www.critique.sh/founder',
  ],
  knowsAbout: [
    'Software engineering',
    'AI model evaluation',
    'Product testing',
    'TypeScript',
    'React',
    'Node.js',
    'PostgreSQL',
  ],
}
function markup(path: Page) {
  const { title, description, image, alt } = pages[path]
  const url = origin + path
  const picture = origin + '/quay/' + image
  const id = url + '#page'
  const graph: Record<string, unknown>[] = [
    person,
    {
      ...site,
      '@type': 'WebSite',
      url: origin + '/',
      name: 'Repath Khan',
      publisher: author,
      inLanguage: 'en-IE',
    },
  ]
  const page: Record<string, unknown> = {
    '@type': path === '/about' ? 'ProfilePage' : 'WebPage',
    '@id': id,
    url,
    name: title,
    description,
    isPartOf: site,
    author,
    image: picture,
    inLanguage: 'en-IE',
    about: author,
  }
  graph.push(page)
  if (path === '/about') page.mainEntity = author
  if (path === '/story') {
    page.mainEntity = { '@id': url + '#video' }
    graph.push({
      '@type': 'VideoObject',
      '@id': url + '#video',
      name: 'Call me Ray',
      description,
      thumbnailUrl: picture,
      contentUrl: origin + '/quay/story.mp4',
      uploadDate: '2026-12-27T16:40:28Z',
      duration: 'PT1M2S',
      inLanguage: 'en-IE',
      creator: author,
      mainEntityOfPage: { '@id': id },
      transcript: scenes.map((s) => s.text).join(' '),
      hasPart: scenes.map((s) => ({
        '@type': 'Clip',
        name: s.name,
        startOffset: s.start,
        endOffset: s.end,
        url: url + '?t=' + s.start,
      })),
    })
  }
  if (path === '/daildex') {
    page.mainEntity = { '@id': url + '#article' }
    graph.push({
      '@type': 'TechArticle',
      '@id': url + '#article',
      headline: 'How I built DáilDex',
      description,
      image: picture,
      url,
      author,
      mainEntityOfPage: { '@id': id },
      about: {
        '@type': 'SoftwareSourceCode',
        name: 'DáilDex backend',
        codeRepository: 'https://github.com/repath500/daildex-backend',
      },
      citation: [
        'https://api.oireachtas.ie/',
        'https://github.com/repath500/daildex-backend',
      ],
    })
  }
  if (path === '/hire') {
    page.mainEntity = {
      '@type': 'Service',
      provider: author,
      name: 'Software engineering, web development and AI evaluation',
      serviceType: [
        'Full-stack web development',
        'AI development',
        'Software engineering',
        'Model evaluation',
      ],
      areaServed: 'Ireland',
    }
  }
  if (path === '/media') page['@type'] = 'CollectionPage'
  const escape = (s: string) =>
    s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  const tags = {
    description: description,
    author: 'Repath Khan',
    robots:
      path === '/inbox'
        ? 'noindex,nofollow'
        : 'index,follow,max-image-preview:large,max-video-preview:-1,max-snippet:-1',
    'og:site_name': 'Repath Khan',
    'og:locale': 'en_IE',
    'og:type':
      path === '/story'
        ? 'video.other'
        : path === '/daildex'
          ? 'article'
          : path === '/about'
            ? 'profile'
            : 'website',
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:image': picture,
    'og:image:alt': alt,
    'og:image:width': path === '/' ? '1200' : '1280',
    'og:image:height': path === '/' ? '630' : '720',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': picture,
    'twitter:image:alt': alt,
  }
  return [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + url + '">',
    ...Object.entries(tags).map(
      ([name, value]) =>
        '<meta ' +
        (name.startsWith('og:') ? 'property' : 'name') +
        '="' +
        name +
        '" content="' +
        escape(value) +
        '">',
    ),
    '<script type="application/ld+json">' +
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      }).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n')
}
for (const page of paths) {
  const html = renderToString(<Portfolio page={page} />)
  write(
    page === '/' ? 'index.html' : page.slice(1) + '.html',
    shell
      .replace(/<title>.*?<\/title>/, () => markup(page))
      .replace(
        '<div id="root"></div>',
        () => '<div id="root">' + html + '</div>',
      ),
  )
}
write(
  'robots.txt',
  'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml',
)
write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    publicPaths
      .map((path) => '  <url><loc>' + origin + path + '</loc></url>')
      .join('\n') +
    '\n</urlset>',
)
write(
  'llms.txt',
  [
    '# Repath Khan',
    '',
    '> Repath Khan (Ray) is a software engineer in Waterford, Ireland, and founder and chief engineer of Leemer Group.',
    '',
    '## Portfolio and first-hand accounts',
    '',
    ...publicPaths.map(
      (path) =>
        '- [' +
        pages[path].title +
        '](' +
        origin +
        path +
        '): ' +
        pages[path].description,
    ),
    '',
    '## Profiles and source code',
    '',
    '- [Leemer Group founder profile](https://leemergroup.com/leadership/repath-khan)',
    '- [GitHub](' + github + ')',
    '- [DáilDex backend](https://github.com/repath500/daildex-backend)',
    '- [LinkedIn](' + linkedin + ')',
  ].join('\n'),
)
