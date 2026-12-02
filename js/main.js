/* Seite aufbauen
   --------------
   Liest die Projekte aus js/projects.js, baut daraus die Liste, startet pro Projekt
   den Bildstapel (js/deck.js) und kümmert sich um Header, Filter und Navigation. */

(function () {
  'use strict';

  var data = window.PORTFOLIO || { projects: [], projectPagesReady: false };
  var ready = !!data.projectPagesReady;
  var root = document.documentElement;
  var head = document.querySelector('.site-head');
  var list = document.getElementById('project-list');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }


  /* Header: Platz unter der schwebenden Box passend zu ihrer echten Höhe halten */

  function setHeadHeight() { root.style.setProperty('--header-h', head.offsetHeight + 'px'); }
  setHeadHeight();
  if ('ResizeObserver' in window) { new ResizeObserver(setHeadHeight).observe(head); }
  else { window.addEventListener('resize', setHeadHeight); }


  /* Projekte aufbauen */

  function buildSlide(project, file, index, projectIndex) {
    var fig = el('figure', 'slide');
    var frame = el('div', 'frame');
    frame.appendChild(el('span', 'ph-label', 'images/' + project.slug + '/' + file));

    var img = document.createElement('img');
    img.alt = project.title + ', Bild ' + (index + 1);
    img.decoding = 'async';
    img.draggable = false;
    if (!(projectIndex === 0 && index === 0)) img.loading = 'lazy';

    function loaded() {
      if (!img.naturalWidth) return;
      frame.style.setProperty('--ar', (img.naturalWidth / img.naturalHeight).toFixed(4));
      frame.classList.add('is-loaded');
    }
    img.addEventListener('load', loaded);
    img.addEventListener('error', function () { img.remove(); });
    img.src = 'images/' + project.slug + '/' + file;
    if (img.complete) loaded();

    frame.appendChild(img);
    fig.appendChild(frame);
    return fig;
  }

  function button(label, dir, aria) {
    var b = el('button', 'btn', label);
    b.type = 'button';
    b.setAttribute('data-dir', dir);
    b.setAttribute('aria-label', aria);
    return b;
  }

  function buildProject(project, projectIndex) {
    var article = el('article', 'project');
    article.setAttribute('data-kind', project.kind);

    var stage = el('div', 'stage');
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', project.title + ', Bilder');
    var ruler = el('i', 'ruler');
    ruler.setAttribute('aria-hidden', 'true');
    stage.appendChild(ruler);
    project.images.forEach(function (file, i) {
      stage.appendChild(buildSlide(project, file, i, projectIndex));
    });
    article.appendChild(stage);

    var meta = el('div', 'meta');
    var inner = el('div', 'meta-in');
    var text = el('div', 'meta-text');
    text.appendChild(el('p', 'cat', project.category));

    var title = el('h2', 'title');
    var link = el('a', 'title-link', project.title);
    link.href = 'projekte/' + project.slug + '.html';
    link.draggable = false;
    if (!ready) link.addEventListener('click', function (e) { e.preventDefault(); });
    title.appendChild(link);
    text.appendChild(title);

    if (project.subtitle) text.appendChild(el('p', 'sub', project.subtitle));
    if (project.note) text.appendChild(el('p', 'note', project.note));
    inner.appendChild(text);

    var controls = el('div', 'controls');
    var count = el('span', 'count', '1 / ' + project.images.length);
    count.setAttribute('aria-live', 'polite');
    controls.appendChild(count);
    controls.appendChild(button('{←}', '-1', 'vorheriges Bild'));
    controls.appendChild(button('{→}', '1', 'nächstes Bild'));
    inner.appendChild(controls);

    meta.appendChild(inner);
    article.appendChild(meta);

    /* Klick auf ein Bild öffnet die Projektseite, sobald es sie gibt */
    article.addEventListener('deck-open', function () {
      if (ready) window.location.href = link.href;
    });

    return article;
  }

  var projects = data.projects.map(function (project, i) {
    var article = buildProject(project, i);
    list.appendChild(article);
    window.PortfolioDeck.create(article);
    return article;
  });

  window.addEventListener('resize', window.PortfolioDeck.relayout);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(window.PortfolioDeck.relayout); }


  /* Filter */

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter button'));
  filterButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      filterButtons.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      projects.forEach(function (p) { p.hidden = !(f === 'all' || p.getAttribute('data-kind') === f); });
      window.PortfolioDeck.relayout();
    });
  });


  /* Navigation: aktuellen Abschnitt markieren */

  var links = Array.prototype.slice.call(document.querySelectorAll('.site-head nav a'));
  var about = document.getElementById('about');
  var spyFrame = 0;
  function spy() {
    var y = window.scrollY;
    var atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
    var current = y < 40 ? 'home' : 'work';
    if (atEnd || about.getBoundingClientRect().top < window.innerHeight * 0.55) current = 'about';
    links.forEach(function (a) {
      if (a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () {
    cancelAnimationFrame(spyFrame);
    spyFrame = requestAnimationFrame(spy);
  }, { passive: true });
  spy();
})();
