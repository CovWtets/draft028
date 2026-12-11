// Video-Wechsler: zwei <video> übereinander, Clips laufen nacheinander und blenden ineinander über.
// data-clips: Liste "groß|klein" (klein = Handy-Datei), Kommas trennen die Clips.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
function wechsler(box, beiWechsel) {
  const clips = box.dataset.clips.split(',').map(c => {
    const [gross, klein] = c.split('|');
    return innerWidth < 900 && klein ? klein : gross;
  });
  const vids = [...box.querySelectorAll('video')];
  let nr = 0, aktiv = vids[0], vorbereitet = false, wechselt = false, gestartet = false;
  const laden = (v, i) => { v.src = clips[i]; v.load(); };
  const weiter = () => {
    const naechst = (nr + 1) % clips.length, anderes = vids.find(v => v !== aktiv);
    if (!vorbereitet) laden(anderes, naechst);
    anderes.currentTime = 0;
    anderes.play().catch(() => {});
    anderes.classList.add('on');
    aktiv.classList.remove('on');
    const altes = aktiv;
    setTimeout(() => altes.pause(), 1300);
    aktiv = anderes; nr = naechst; vorbereitet = false; wechselt = false;
    beiWechsel && beiWechsel(nr, aktiv.duration);
  };
  vids.forEach(v => {
    v.addEventListener('timeupdate', () => {
      if (v !== aktiv || !v.duration) return;
      const rest = v.duration - v.currentTime;
      if (!vorbereitet && rest < 3) { laden(vids.find(x => x !== aktiv), (nr + 1) % clips.length); vorbereitet = true; }
      if (!wechselt && rest < 1.2) { wechselt = true; weiter(); }
    });
    v.addEventListener('loadedmetadata', () => { if (v === aktiv && beiWechsel) beiWechsel(nr, v.duration); });
  });
  return {
    play() {
      if (ruhig) return;
      if (!gestartet) { laden(aktiv, 0); gestartet = true; }
      aktiv.play().catch(() => {});
    },
    pause() { vids.forEach(v => v.pause()); }
  };
}
// Nur abspielen, solange der Bereich zu sehen ist
const sichtbarSpielen = (el, player) => new IntersectionObserver(([e]) => e.isIntersecting ? player.play() : player.pause(), { threshold: .15 }).observe(el);

const heroBox = document.getElementById('heroMedia');
if (heroBox) sichtbarSpielen(heroBox, wechsler(heroBox));

const handsBox = document.getElementById('handsMedia');
if (handsBox) {
  const phasen = [...document.querySelectorAll('#handsPhases li')];
  sichtbarSpielen(handsBox, wechsler(handsBox, (i, dauer) => {
    phasen.forEach((li, k) => {
      li.classList.remove('on');
      li.classList.toggle('done', k < i);
    });
    const li = phasen[i];
    if (!li) return;
    li.style.setProperty('--dur', Math.max(1, (dauer || 10) - 1.2) + 's');
    void li.offsetWidth;
    li.classList.add('on');
  }));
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
