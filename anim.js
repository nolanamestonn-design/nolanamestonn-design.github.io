/* =========================================================================
   MOUVEMENTS DU PORTFOLIO
   - le nom monte à l'ouverture, le collage se pose et suit la souris, puis s'envole au défilement
   - titres et blocs apparaissent au défilement
   - liste des projets : l'image suit la souris, la ligne prend la couleur du projet
   - bouton aimanté, apparitions au défilement (présentation sobre, sans effets gadgets)
   Tout se calme si l'ordinateur demande moins d'animations.
   ========================================================================= */
(function () {
  const root = document.documentElement;
  const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const souris = matchMedia("(hover: hover) and (pointer: fine)").matches;
  root.classList.add("js");
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("pret")));

  /* ---------- Bandeau : contenu doublé pour une boucle sans saut ---------- */
  document.querySelectorAll(".band-track").forEach((t) => { t.innerHTML += t.innerHTML; });

  /* ---------- Apparitions au défilement ---------- */
  let io = null;
  window.observerApparition = (els) => {
    if (!("IntersectionObserver" in window) || doux) { els.forEach((e) => e.classList.add("vu")); return; }
    if (!io) io = new IntersectionObserver((en) => en.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    els.forEach((e) => io.observe(e));
  };
  window.observerApparition(document.querySelectorAll(".sec-title, .rv, .sec-note, .expo"));

  /* ---------- Accueil : le collage suit la souris et s'envole au défilement ; le nom glisse moins vite ---------- */
  const flottants = [...document.querySelectorAll(".hero [data-depth]")];
  const heroTxt = document.querySelector(".hero-txt");
  if (!doux) {
    let mx = 0, my = 0, cx = 0, cy = 0;
    if (souris) addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    (function p() {
      cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;
      const y = scrollY;
      if (y < innerHeight * 1.1) {
        flottants.forEach((el) => { const d = Number(el.dataset.depth), v = Number(el.dataset.scroll || 0); el.style.translate = `${cx * d}px ${cy * d - y * v}px`; });
        if (heroTxt) heroTxt.style.transform = `translateY(${y * 0.18}px)`;
      }
      requestAnimationFrame(p);
    })();
  }

  /* ---------- Heure d'Orléans ---------- */
  const horloge = document.getElementById("clock");
  if (horloge) {
    const maj = () => { horloge.textContent = "Orléans " + new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(new Date()); };
    maj(); setInterval(maj, 20000);
  }

  /* ---------- Cartes « derniers projets » : légère inclinaison sous la souris ---------- */
  /* ---------- La bande d'images de l'accueil penche selon la vitesse de défilement ---------- */
  const piste = document.getElementById("hero-bande");
  if (piste && !doux) {
    let dernier = scrollY, v = 0;
    addEventListener("scroll", () => { v += (scrollY - dernier) * 0.15; dernier = scrollY; }, { passive: true });
    (function b() { v *= 0.9; piste.parentNode.style.setProperty("--incl", `${Math.max(-12, Math.min(12, v)).toFixed(2)}deg`); requestAnimationFrame(b); })();
  }

  /* ---------- Bouton de l'accueil : attiré par la souris ---------- */
  const cta = document.querySelector(".hero-cta");
  if (cta && souris && !doux) {
    cta.addEventListener("pointermove", (e) => { const r = cta.getBoundingClientRect(); cta.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`; });
    cta.addEventListener("pointerleave", () => { cta.style.translate = ""; });
  }

  /* ---------- Liste : l'image du projet suit la souris ---------- */
  const apercu = document.getElementById("preview");
  const liste = document.getElementById("works");
  if (apercu && liste && souris) {
    const img = apercu.querySelector("img");
    let x = 0, y = 0, ax = 0, ay = 0, actif = false, raf = 0;
    const boucle = () => {
      ax += (x - ax) * 0.16; ay += (y - ay) * 0.16;
      const pente = Math.max(-7, Math.min(7, (x - ax) * 0.05));
      apercu.style.transform = `translate3d(${ax}px, ${ay}px, 0) rotate(${pente - 3}deg)`;
      raf = actif || Math.abs(x - ax) > 0.5 ? requestAnimationFrame(boucle) : 0;
    };
    liste.addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      const r = e.target.closest(".row");
      if (r) {
        if (img.getAttribute("src") !== r.dataset.cover) {
          img.onerror = () => { if (!img.dataset.r) { img.dataset.r = 1; img.src = img.src.replace("/img-web/", "/img/"); } };
          img.dataset.r = ""; img.src = r.dataset.cover;
        }
        apercu.dataset.c = r.dataset.c;
        if (!actif) { ax = x; ay = y; }
        actif = true; apercu.classList.add("on");
        if (!raf) raf = requestAnimationFrame(boucle);
      } else { actif = false; apercu.classList.remove("on"); }
    });
    liste.addEventListener("pointerleave", () => { actif = false; apercu.classList.remove("on"); });
  }

  /* ---------- En-tête : se cache en descendant ; clair sur l'accueil bleu ---------- */
  const top = document.querySelector(".top"), hero = document.querySelector(".hero");
  let avant = scrollY;
  const surScroll = () => {
    const y = scrollY;
    if (top) {
      top.classList.toggle("cache", y > avant && y > 160 && !root.classList.contains("lock"));
      top.classList.toggle("clair", hero && y < hero.offsetHeight - 40);
      top.classList.toggle("fond", y > 20);
    }
    root.style.setProperty("--p", (y / Math.max(1, document.body.scrollHeight - innerHeight)).toFixed(4));
    avant = y;
  };
  addEventListener("scroll", surScroll, { passive: true }); surScroll();

  /* ---------- Copier l'adresse ---------- */
  const b = document.getElementById("ct-copy"), m = document.getElementById("ct-msg");
  if (b) b.addEventListener("click", () => {
    const adr = "namestonn@gmail.com";
    const ok = () => { m.textContent = (window.texteUI ? window.texteUI("copie") : "Adresse copiée") + " !"; b.classList.add("ok"); setTimeout(() => { m.textContent = ""; b.classList.remove("ok"); }, 2000); };
    navigator.clipboard ? navigator.clipboard.writeText(adr).then(ok, () => (m.textContent = adr)) : (m.textContent = adr);
  });
})();



/* ---------- Titres caviardés : les caractères ▇ deviennent une vraie bande noire continue ---------- */
(function () {
  const caviarder = (racine) => {
    racine.querySelectorAll(".expo-titre, .f-titre, .f-mini, .f-nav b").forEach((el) => {
      if (el.querySelector(".caviar") || !/▇/.test(el.textContent)) return;
      el.innerHTML = el.innerHTML.replace(/▇+/g, (m) => `<span class="caviar" aria-label="mot caché" style="--n:${m.length}"></span>`);
    });
  };
  caviarder(document);
  new MutationObserver(() => caviarder(document)).observe(document.body, { childList: true, subtree: true, characterData: true });
})();

/* ---------- Planche d'images : lignes de deux, même hauteur, ordre respecté ---------- */
(function () {
  const ratio = (f) => { const m = f.querySelector("img, video"); if (!m) return 1;
    const w = m.naturalWidth || m.videoWidth, h = m.naturalHeight || m.videoHeight; return w && h ? w / h : 0; };
  const ranger = (g) => {
    const figs = [...g.children].filter((f) => f.classList.contains("f-fig") && !f.classList.contains("vide"));
    if (innerWidth < 600) { figs.forEach((f) => (f.style.width = "100%")); return; }
    let i = 0;
    const plein = g.previousElementSibling && g.previousElementSibling.querySelector && g.previousElementSibling.querySelector(".f-video");
    if (plein && figs[0]) { figs[0].style.width = "100%"; i = 1; }
    for (; i < figs.length; i += 2) {
      const a = figs[i], b = figs[i + 1];
      if (!b) { a.style.width = "calc(50% - 8px)"; break; }
      const ra = ratio(a) || 1, rb = ratio(b) || 1;
      a.style.width = `calc((100% - 16px) * ${ra / (ra + rb)})`;
      b.style.width = `calc((100% - 16px) * ${rb / (ra + rb)})`;
    }
  };
  const tout = () => document.querySelectorAll(".f-grille").forEach(ranger);
  document.addEventListener("load", (e) => { if (e.target.closest && e.target.closest(".f-grille")) tout(); }, true);
  document.addEventListener("loadedmetadata", (e) => { if (e.target.closest && e.target.closest(".f-grille")) tout(); }, true);
  new MutationObserver(tout).observe(document.body, { childList: true, subtree: true });
  addEventListener("resize", tout);
})();
