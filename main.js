// Hands-on: drei Fotos (Plan, Build, Finish) wechseln mit Überblendung, die Phasen-Leiste läuft mit.
// Läuft nur, solange der Bereich zu sehen ist.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const handsBox = document.getElementById('handsMedia');
if (handsBox) {
  const bilder = [...handsBox.querySelectorAll('.hv')];
  const phasen = [...document.querySelectorAll('#handsPhases li')];
  const DAUER = 6;
  let nr = 0, takt = null;
  const zeigen = i => {
    bilder.forEach((b, k) => b.classList.toggle('on', k === i));
    phasen.forEach((li, k) => { li.classList.remove('on'); li.classList.toggle('done', k < i); });
    const li = phasen[i];
    li.style.setProperty('--dur', DAUER + 's');
    void li.offsetWidth;
    li.classList.add('on');
  };
  const start = () => { if (ruhig || takt) return; zeigen(nr); takt = setInterval(() => { nr = (nr + 1) % bilder.length; zeigen(nr); }, DAUER * 1000); };
  const stopp = () => { clearInterval(takt); takt = null; };
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stopp(), { threshold: .15 }).observe(handsBox);
}

// Navigation: sitzt unter der Demo-Leiste, rutscht beim Scrollen mit; ab dem Scrollen weiß
const nav = document.getElementById('nav');
const demo = document.querySelector('.demo');
const navPruefen = () => {
  const h = demo ? demo.offsetHeight : 0;
  document.documentElement.style.setProperty('--demo-h', h + 'px');
  nav.style.top = Math.max(0, h - scrollY) + 'px';
  nav.classList.toggle('scrolled', scrollY > h + 40);
};
addEventListener('scroll', navPruefen, { passive: true });
addEventListener('resize', navPruefen);
navPruefen();

// Mobilmenü
const burger = document.getElementById('burger'), menu = document.getElementById('menu');
const menuSetzen = offen => {
  menu.classList.toggle('open', offen);
  nav.classList.toggle('menu-open', offen);
  burger.setAttribute('aria-expanded', offen);
  burger.setAttribute('aria-label', offen ? 'Close menu' : 'Open menu');
  const [a, b] = burger.children;
  a.style.transform = offen ? 'translateY(3.75px) rotate(45deg)' : '';
  b.style.transform = offen ? 'translateY(-3.75px) rotate(-45deg)' : '';
  document.body.style.overflow = offen ? 'hidden' : '';
};
burger.addEventListener('click', () => menuSetzen(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menuSetzen(false)));

// Leistungen wählen im Formular gleich die passende Leistung vor
document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => {
  const box = document.querySelector(`#form input[value="${a.dataset.service}"]`);
  if (box) box.checked = true;
}));

// Leistungen: Bild rechts wechselt beim Überfahren
const svcBilder = document.querySelectorAll('.svc-pic img');
const svcZeilen = document.querySelectorAll('.svc-row');
svcZeilen.forEach(r => {
  const zeigen = () => {
    svcZeilen.forEach(x => x.classList.toggle('on', x === r));
    svcBilder.forEach(b => b.classList.toggle('on', b.dataset.i === r.dataset.i));
  };
  r.addEventListener('mouseenter', zeigen);
  r.addEventListener('focus', zeigen);
});

// Einblenden beim Scrollen
document.querySelectorAll('.stats div, .masonry figure, .why-list li, .nos li, .rb-row figure').forEach(el => el.classList.add('reveal'));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .1 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
