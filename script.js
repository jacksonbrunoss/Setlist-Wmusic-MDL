const data = JSON.parse(document.getElementById('setlist-data').textContent);
const root = document.documentElement;
const setlist = document.getElementById('setlist');
const nav = document.getElementById('sectionNav');
let fontSize = 18;
let allExpanded = true;

function slug(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function safeUrl(url) {
  try { const parsed = new URL(url); return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : ''; }
  catch { return ''; }
}
function artistFromTitle(title) {
  const parts = title.split(' - ');
  return parts.length > 1 ? parts.slice(1).join(' - ') : '';
}
function cleanTitle(title) {
  return title.split(' - ')[0].trim();
}
function renderSong(song, index, kind) {
  const card = document.createElement('article');
  card.className = 'song-card';
  const title = cleanTitle(song.title);
  const artist = artistFromTitle(song.title);
  const music = safeUrl(song.music);
  const chords = safeUrl(song.chords);
  const top = document.createElement('div');
  top.className = 'song-top';
  const titleRow = document.createElement('div');
  titleRow.className = 'song-title-row';
  const heading = document.createElement('div');
  const h3 = document.createElement('h3');
  h3.className = 'song-title';
  h3.textContent = `${String(index + 1).padStart(2, '0')}. ${title}`;
  heading.appendChild(h3);
  if (artist) {
    const p = document.createElement('p');
    p.className = 'song-artist';
    p.textContent = artist;
    heading.appendChild(p);
  }
  const key = document.createElement('span');
  key.className = 'key-pill';
  key.textContent = `Tom ${song.key}`;
  titleRow.append(heading, key);
  top.appendChild(titleRow);
  const actions = document.createElement('div');
  actions.className = 'song-actions';
  if (chords) {
    const a = document.createElement('a'); a.href = chords; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = '♫ Abrir cifra'; actions.appendChild(a);
  }
  if (music) {
    const a = document.createElement('a'); a.href = music; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = '▶ Ouvir no YouTube'; actions.appendChild(a);
  }
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'toggle-lyrics'; toggle.textContent = 'Ocultar letra';
  actions.appendChild(toggle);
  top.appendChild(actions);
  const lyricsWrap = document.createElement('div');
  lyricsWrap.className = 'lyrics-wrap';
  const lyrics = document.createElement('p');
  lyrics.className = 'lyrics';
  lyrics.textContent = song.lyrics;
  lyricsWrap.appendChild(lyrics);
  toggle.addEventListener('click', () => {
    const hidden = lyricsWrap.hidden;
    lyricsWrap.hidden = !hidden;
    toggle.textContent = hidden ? 'Ocultar letra' : 'Mostrar letra';
  });
  card.append(top, lyricsWrap);
  if (title.toLowerCase() === 'diante de ti') {
    const note = document.createElement('p'); note.className = 'song-note';
    note.textContent = 'Observação: o arquivo informa “Diante de Ti - MORADA” no título, mas identifica Quatro Por Um no corpo da letra. Confira a referência antes do ensaio.';
    card.appendChild(note);
  }
  if (kind === 'medley') {
    const note = document.createElement('p'); note.className = 'song-note';
    note.textContent = 'Links de cifra e vídeo não foram informados no arquivo. Tom indicado: Am.';
    card.appendChild(note);
  }
  return card;
}
data.forEach((group, groupIndex) => {
  const id = group.kind === 'main' && groupIndex === 0 ? 'mdl1' :
    group.kind === 'communion' ? 'communion' :
    group.kind === 'main' && groupIndex === 3 ? 'mdl2' :
    group.kind === 'medley' ? 'medley' : slug(group.title);
  const section = document.createElement('section');
  section.className = 'set-section'; section.id = id;
  const heading = document.createElement('div'); heading.className = 'section-heading';
  const h2 = document.createElement('h2'); h2.textContent = group.title;
  const time = document.createElement('span'); time.className = 'section-time'; time.textContent = group.time;
  heading.append(h2, time); section.appendChild(heading);
  group.songs.forEach((song, i) => section.appendChild(renderSong(song, i, group.kind)));
  setlist.appendChild(section);
  if (['main','communion','medley'].includes(group.kind)) {
    const link = document.createElement('a'); link.href = `#${id}`;
    link.textContent = group.kind === 'main' ? (groupIndex === 0 ? 'MDL 1' : 'MDL 2') : group.kind === 'communion' ? 'Comunhão' : 'Medley';
    nav.appendChild(link);
  }
});

function updateFont() {
  root.style.setProperty('--lyrics-size', `${fontSize}px`);
  document.getElementById('fontSizeLabel').textContent = `${fontSize} px`;
}
document.getElementById('fontUp').addEventListener('click', () => { fontSize = Math.min(30, fontSize + 1); updateFont(); });
document.getElementById('fontDown').addEventListener('click', () => { fontSize = Math.max(14, fontSize - 1); updateFont(); });
document.getElementById('themeToggle').addEventListener('click', () => {
  const dark = root.getAttribute('data-theme') !== 'dark';
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#111513' : '#f5f4f0';
});
document.getElementById('expandAll').addEventListener('click', (event) => {
  allExpanded = !allExpanded;
  document.querySelectorAll('.lyrics-wrap').forEach(el => el.hidden = !allExpanded);
  document.querySelectorAll('.toggle-lyrics').forEach(el => el.textContent = allExpanded ? 'Ocultar letra' : 'Mostrar letra');
  event.currentTarget.textContent = allExpanded ? 'Recolher letras' : 'Expandir tudo';
});
document.getElementById('printPage').addEventListener('click', () => window.print());
