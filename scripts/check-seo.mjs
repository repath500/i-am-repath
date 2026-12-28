import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const read = (file) => readFileSync('dist/' + file, 'utf8')
const addresses = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => m[1],
)
const titles = new Set()
const descriptions = new Set()
assert.ok(
  read('robots.txt').includes('Sitemap: https://www.repath.life/sitemap.xml'),
)
assert.match(read('404.html'), /noindex/)
assert.match(read('inbox.html'), /noindex/)
assert.ok(!addresses.includes('https://www.repath.life/inbox'))
for (const url of addresses) {
  const path = new URL(url).pathname
  const html = read((path === '/' ? 'index' : path.slice(1)) + '.html')
  const title = html.match(/<title>(.+?)<\/title>/)?.[1]
  const description = html.match(/name="description" content="(.+?)"/)?.[1]
  assert.ok(
    title &&
      description &&
      !titles.has(title) &&
      !descriptions.has(description),
    url,
  )
  titles.add(title)
  descriptions.add(description)
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, url)
  assert.ok(
    html.includes('rel="canonical" href="' + url + '"') &&
      html.includes('property="og:url" content="' + url + '"'),
    url,
  )
  assert.ok(read('llms.txt').includes('(' + url + ')'), url)
  assert.doesNotMatch(html, /noindex/)
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1],
  )['@graph']
  assert.ok(
    graph.some(
      (node) => node['@type'] === 'Person' && node.name === 'Repath Khan',
    ),
  )
  assert.ok(
    graph.some(
      (node) =>
        node.url === url && node.name === title.replaceAll('&amp;', '&'),
    ),
  )
  for (const [, asset] of html.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)) {
    const target = new URL(asset, url)
    assert.ok(
      target.pathname === '/inbox' ||
        addresses.includes(target.origin + target.pathname) ||
        existsSync('dist' + target.pathname),
      asset,
    )
  }
  const video = graph.find((node) => node['@type'] === 'VideoObject')
  if (path === '/story') {
    assert.equal(video.hasPart.length, 8)
    assert.ok(
      video.transcript.includes('Analog Devices') &&
        html.includes('Moonshot AI'),
    )
    assert.ok(existsSync('dist' + new URL(video.thumbnailUrl).pathname))
  }
}
assert.ok(addresses.length >= 4)
console.log(
  'Verified static HTML, unique metadata, links and structured data on ' +
    titles.size +
    ' pages.',
)
