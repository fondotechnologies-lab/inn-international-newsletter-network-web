const SECTIONS = ['World','Politics','Business','Economy','Technology','Science','Health','Sports','Culture','Education','Opinion','Investigations'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const section = params.get('s'), slug = params.get('a'), query = (params.get('q') || '').trim();
const demo = INN.url.startsWith('PASTE');

$('date').textContent = new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
$('nav').innerHTML = '<a href="./">Home</a>' + SECTIONS.map(n =>
  `<a href="?s=${n.toLowerCase()}" ${section === n.toLowerCase() ? 'aria-current="page"' : ''}>${n}</a>`).join('');
$('demo').hidden = !demo;
document.querySelector('[name=q]').value = query;

function samples() {
  return SECTIONS.flatMap((n, i) => [1, 2].map(k => ({
    headline: `${n}: sample headline ${k} shows how a story sits on the page`,
    subheadline: 'This placeholder line stands where the story summary will appear.',
    slug: `sample-${i}-${k}`, published_at: new Date().toISOString(),
    body: 'This is placeholder text. It is not a news report.\n\nYour published articles will appear here.',
    categories: { name: n, slug: n.toLowerCase() }
  })));
}

async function load() {
  if (demo) return samples();
  const db = supabase.createClient(INN.url, INN.key, { auth: { persistSession: false } });
  let q = db.from('articles')
    .select('*,categories(name,slug),authors(name),media(url,caption,credit),sources(title,url)')
    .eq('status', 'published').lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(100);
  if (slug) q = q.eq('slug', slug);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

const photo = a => a.media?.url
  ? `<img class="photo" src="${esc(a.media.url)}" alt="${esc(a.media.caption)}">`
  : demo ? '<div class="ph">Photograph</div>' : '';
const when = a => new Date(a.published_at).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
const label = a => a.kind === 'opinion' ? 'Opinion. ' : a.kind === 'sponsored' ? 'Sponsored. ' : '';
const card = (a, big, img) => `<a class="story ${big ? 'lead' : ''}" href="?a=${esc(a.slug)}">
  ${img ? photo(a) : ''}<${big ? 'h2' : 'h3'}>${esc(a.headline)}</${big ? 'h2' : 'h3'}>
  ${img ? `<p>${esc(a.subheadline)}</p>` : ''}<span class="meta">${label(a)}${esc(a.categories?.name)}, ${when(a)}</span></a>`;

function list(items) {
  const [first, ...rest] = items;
  let html = `<div class="front"><div>${card(first, true, true)}</div><div>${rest.slice(0, 4).map(a => card(a)).join('')}</div></div>`;
  if (section || query) return html + `<div class="cols">${rest.slice(4).map(a => card(a, false, true)).join('')}</div>`;
  html += '<div class="cols">';
  for (const n of SECTIONS) {
    const own = items.filter(a => a.categories?.name === n).slice(0, 3);
    if (own.length) html += `<section class="sec"><h2>${n}</h2>${own.map((a, i) => card(a, false, !i)).join('')}</section>`;
  }
  return html + '</div>';
}

function read(a) {
  document.title = a.headline + ' | INN';
  const url = encodeURIComponent(location.href), title = encodeURIComponent(a.headline);
  const minutes = Math.max(1, Math.round(a.body.split(/\s+/).length / 220));
  $('main').innerHTML = `<article><h1>${esc(a.headline)}</h1><p>${esc(a.subheadline)}</p>
    <p class="meta">${label(a)}${a.authors ? 'By ' + esc(a.authors.name) + '. ' : ''}Published ${when(a)}. Updated ${new Date(a.updated_at || a.published_at).toLocaleString('en-GB')}. ${minutes} min read.</p>
    <div class="tools">
      <a href="https://wa.me/?text=${title}%20${url}">WhatsApp</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${url}">Facebook</a>
      <a href="https://twitter.com/intent/tweet?text=${title}&url=${url}">X</a>
      <button data-do="copy">Copy link</button><button data-do="bigger">A+</button>
      <button data-do="smaller">A−</button><button data-do="print">Print</button></div>
    <figure>${photo(a)}<figcaption>${a.media ? esc(a.media.caption) + ' Credit: ' + esc(a.media.credit) : ''}</figcaption></figure>
    <div class="body">${a.body.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
    ${a.sources?.length ? '<h3>Sources</h3>' + a.sources.map(s => `<p><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></p>`).join('') : ''}</article>`;
  let size = 1.1;
  $('main').onclick = e => {
    const act = e.target.dataset.do;
    if (act === 'copy') navigator.clipboard.writeText(location.href).then(() => e.target.textContent = 'Link copied');
    if (act === 'print') print();
    if (act === 'bigger' || act === 'smaller') {
      size = Math.min(1.5, Math.max(.95, size + (act === 'bigger' ? .1 : -.1)));
      document.querySelector('article').style.setProperty('--size', size + 'rem');
    }
  };
}

load().then(all => {
  if (slug) {
    const a = all.find(x => x.slug === slug);
    return a ? read(a) : $('main').textContent = 'This article is not available.';
  }
  const items = all.filter(a => (!section || a.categories?.slug === section) &&
    (!query || (a.headline + ' ' + a.subheadline + ' ' + a.body).toLowerCase().includes(query.toLowerCase())));
  $('main').innerHTML = items.length ? list(items)
    : query ? 'No stories match your search.' : 'No stories have been published here yet.';
}).catch(() => $('main').textContent = 'The news could not load. Check your connection and refresh.');
