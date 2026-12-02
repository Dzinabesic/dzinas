/* Bildstapel eines Projekts
   -------------------------
   Alle Bilder liegen im linken Slot übereinander. Wischen, Ziehen, Pfeiltasten oder
   die Buttons schieben das oberste Bild nach rechts weg und geben das nächste frei.
   Nach dem letzten Bild klappt das Buch zu: alle Bilder gleiten zurück in den Stapel,
   und es beginnt von vorn.

   Die Position p zählt in Seiten und läuft stufenlos:
     0 ... n-1   Bild k liegt oben, die Bilder davor sind nach rechts weggeschoben
     n ... n+1   Buch klappt zu, die Bilder gleiten zurück (n+1 sieht aus wie 0)
   Der Zustand n (alles weggeschoben) ist nur eine Durchgangsstation, kein Ruhepunkt.

   Bewegung: Während der Finger oder das Trackpad die Bilder führt, folgen sie 1:1.
   Nach dem Loslassen übernimmt eine kritisch gedämpfte Feder mit dem Schwung der Geste.
   Dadurch gibt es kein Nachlaufen, keinen Ruck und kein Nachschwingen. */

(function () {
  'use strict';

  /* Einstellungen */
  var STIFFNESS = 170;                        /* Feder: größer = schneller */
  var DAMPING = 2 * Math.sqrt(STIFFNESS);     /* kritisch gedämpft */
  var GAIN = 1.0;                             /* Wischweg pro Bild = Bildbreite / GAIN */
  var RESIST = 0.15;                          /* Widerstand hinter dem ersten Bild einer Geste */
  var MOMENTUM = 0.15;                        /* Sekunden Schwung, die beim Loslassen mitzählen */
  var WHEEL_IDLE = 100;                       /* ms ohne Wheel-Ereignis = Geste beendet */
  var STACK_STEP = 0;                         /* px Kante pro Seite im Stapel, 0 = unsichtbar, 4 = Buchblock */
  var STACK_MAX = 3;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var decks = [];
  var raf = 0;
  var lastT = 0;

  function mod(a, m) { return ((a % m) + m) % m; }
  function sign(x) { return x < 0 ? -1 : 1; }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function resist(off) {
    var a = Math.abs(off);
    return a <= 1 ? off : sign(off) * (1 + (a - 1) * RESIST);
  }

  /* gemeinsame Animationsschleife, läuft nur solange sich etwas bewegt */
  function frame(t) {
    var dt = Math.min(64, t - lastT);
    lastT = t;
    var busy = false;
    for (var i = 0; i < decks.length; i++) {
      if (decks[i].step(dt)) busy = true;
    }
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    if (raf) return;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function make(project) {
    var stage = project.querySelector('.stage');
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
    var ruler = stage.querySelector('.ruler');
    var count = project.querySelector('.count');
    var prev = project.querySelector('[data-dir="-1"]');
    var next = project.querySelector('[data-dir="1"]');
    var n = slides.length;
    var period = n + 1;

    var S = 600;              /* px pro Seite: Bildbreite plus Abstand */
    var view = 1200;          /* Breite der Bühne */
    var p = 0;                /* Position in Seiten */
    var v = 0;                /* Geschwindigkeit in Seiten pro Sekunde */
    var target = 0;           /* Ziel der Feder */
    var mode = 'spring';      /* 'spring' = Feder führt, 'direct' = Finger führt */
    var gesture = null;
    var label = '1 / ' + n;
    var lastDragEnd = 0;
    var lastDragMoved = false;

    slides.forEach(function (s, j) { s.style.zIndex = String(n - j + 1); });

    function measure() {
      var w = ruler.getBoundingClientRect().width;
      if (w > 0) S = w;
      if (stage.clientWidth > 0) view = stage.clientWidth;
    }

    function render() {
      var q = mod(p, period);
      var closing = q > n;
      var c = closing ? q - n : 0;
      var top = Math.ceil(q - 0.0001);
      for (var j = 0; j < n; j++) {
        var x;
        var o = 1;
        var shown = true;
        if (!closing) {
          x = q > j ? (q - j) * S : Math.min(j - q, STACK_MAX) * STACK_STEP;
          shown = j <= top;                       /* tiefer liegende Bilder bleiben unsichtbar */
        } else {
          var from = Math.min((n - j) * S, view);
          var to = Math.min(j, STACK_MAX) * STACK_STEP;
          x = from + (to - from) * smooth(c);
          if (j > 0) o = 1 - smooth((c - 0.55) / 0.45);   /* alle außer dem ersten blenden am Ende aus */
          shown = o > 0.002;
        }
        var st = slides[j].style;
        st.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        st.visibility = shown ? 'visible' : 'hidden';
        st.opacity = o < 1 ? o.toFixed(3) : '';
      }
      var idx = mod(Math.round(q), period);
      if (idx < n) {                              /* im Zuklappen bleibt der Zähler stehen */
        var l = (idx + 1) + ' / ' + n;
        if (l !== label) { label = l; count.textContent = l; }
      }
    }

    /* Zahlen klein halten, die Darstellung wiederholt sich ohnehin */
    function norm() {
      var k = Math.floor(p / period) * period;
      if (k) { p -= k; target -= k; }
    }

    /* Feder: ein Schritt pro Frame, in kleinen Teilschritten für Stabilität */
    function step(dt) {
      if (mode !== 'spring') return false;
      var h = Math.min(dt, 64) / 1000;
      var m = Math.max(1, Math.ceil(h / 0.008));
      var d = h / m;
      for (var i = 0; i < m; i++) {
        v += (-STIFFNESS * (p - target) - DAMPING * v) * d;
        p += v * d;
      }
      if (Math.abs(p - target) < 0.0004 && Math.abs(v) < 0.003) {
        p = target;
        v = 0;
        norm();
        render();
        return false;
      }
      render();
      return true;
    }

    function commit() {
      if (reduce.matches) { p = target; v = 0; render(); norm(); }
      else { wake(); }
    }

    /* der Zustand n ist kein Ruhepunkt, die Bewegung läuft durch ihn hindurch */
    function allowed(t, dir) {
      return mod(t, period) === n ? t + dir : t;
    }

    function go(dir) {
      gesture = null;
      mode = 'spring';
      target = allowed(Math.round(target) + dir, dir);
      commit();
    }

    /* Nach einer Geste: Ziel aus Position, Schwung und Richtung bestimmen */
    function settle(base, vel) {
      var off = p - base;
      var t = Math.round(p + vel * MOMENTUM);
      var dir = Math.abs(off) > 0.12 ? sign(off) : (Math.abs(vel) > 0.8 ? sign(vel) : 0);
      if (dir && t === base) t = base + dir;
      t = Math.max(base - 1, Math.min(base + 1, t));
      target = allowed(t, t >= base ? 1 : -1);
      v = vel;
      mode = 'spring';
      commit();
    }

    function begin(kind) {
      mode = 'direct';
      v = 0;
      gesture = { kind: kind, base: Math.round(target), p0: p, raw: 0, v: 0, t: performance.now(), lastP: p };
    }

    /* Geschwindigkeit der Geste mitschreiben */
    function sample(g) {
      var now = performance.now();
      var dt = now - g.t;
      if (dt >= 4) {
        g.v = g.v * 0.5 + ((p - g.lastP) / dt * 1000) * 0.5;
        g.t = now;
        g.lastP = p;
      }
    }

    /* Buttons und Tastatur */
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    /* Trackpad und Mausrad: nur überwiegend waagerechte Gesten werden übernommen,
       senkrechtes Scrollen geht immer an die Seite. Wischen nach rechts schiebt die Bilder nach rechts. */
    var lock = null;
    var idleTimer = 0;
    function wheelEnd() {
      if (gesture && gesture.kind === 'wheel') {
        var g = gesture;
        gesture = null;
        settle(g.base, performance.now() - g.t > 90 ? 0 : g.v);
      }
      lock = null;
    }
    stage.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;
      var unit = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? 400 : 1);
      var dx = e.deltaX * unit;
      var dy = e.deltaY * unit;
      if (lock === null) {
        if (!dx && !dy) return;
        lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (lock === 'x') begin('wheel');
      }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(wheelEnd, WHEEL_IDLE);
      if (lock !== 'x' || !gesture) return;
      e.preventDefault();
      gesture.raw += (-dx * GAIN) / S;
      p = gesture.p0 + resist(gesture.raw);
      target = p;
      sample(gesture);
      render();
    }, { passive: false });

    /* Maus und Touch: Stapel ziehen */
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      begin('drag');
      gesture.x = e.clientX;
      gesture.moved = false;
      stage.classList.add('dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ohne Capture weiter */ }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!gesture || gesture.kind !== 'drag') return;
      var dx = e.clientX - gesture.x;
      if (Math.abs(dx) > 5) gesture.moved = true;
      p = gesture.p0 + resist(dx / S);
      target = p;
      sample(gesture);
      render();
    });
    function dragEnd() {
      if (!gesture || gesture.kind !== 'drag') return;
      var g = gesture;
      gesture = null;
      stage.classList.remove('dragging');
      lastDragMoved = g.moved;
      lastDragEnd = performance.now();
      settle(g.base, performance.now() - g.t > 90 ? 0 : g.v);
    }
    stage.addEventListener('pointerup', dragEnd);
    stage.addEventListener('pointercancel', dragEnd);

    /* Klick auf ein Bild (kein Ziehen) meldet dem Projekt "deck-open" */
    stage.addEventListener('click', function (e) {
      if (lastDragMoved && performance.now() - lastDragEnd < 400) return;
      var hit = document.elementsFromPoint(e.clientX, e.clientY).some(function (el) {
        return el.classList && el.classList.contains('frame') && stage.contains(el);
      });
      if (hit) project.dispatchEvent(new CustomEvent('deck-open', { bubbles: true }));
    });

    measure();
    render();

    return {
      step: step,
      relayout: function () { measure(); render(); }
    };
  }

  window.PortfolioDeck = {
    create: function (project) {
      var d = make(project);
      decks.push(d);
      return d;
    },
    relayout: function () {
      decks.forEach(function (d) { d.relayout(); });
    }
  };
})();
