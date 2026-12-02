/* Inhalte des Portfolios
   ----------------------
   Hier pflegst du Titel, Kategorien und Bilder. Die Seite baut sich daraus selbst auf.

   Bilder liegen in images/<slug>/ und werden in der Reihenfolge gezeigt, in der sie
   unten bei "images" stehen. Fehlt eine Datei, zeigt die Seite einen dunklen Platzhalter
   mit dem erwarteten Dateipfad. Das Format jedes Bildes erkennt die Seite selbst.

   kind steuert den Filter: 'editorial' oder 'ki'. */

window.PORTFOLIO = {

  /* Auf true setzen, sobald es die Projektseiten projekte/<slug>.html gibt.
     Bis dahin sind Titel und Bilder anklickbar, es passiert aber nichts. */
  projectPagesReady: false,

  projects: [
    {
      slug: 'innen-aussen',
      kind: 'editorial',
      category: 'Editorial Design',
      title: 'Innen*Aussen',
      subtitle: 'Bachelor (2024)',
      note: 'senatspreis der hochschule niederrhein',
      images: ['01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.jpg']
    },
    {
      slug: 'marina-abramovic',
      kind: 'editorial',
      category: 'Editorial Design',
      title: 'Marina Abramovic',
      subtitle: 'Kunstkatalog über ihre schmerzhaftesten Arbeiten',
      note: '{format / papier / bindung}',
      images: ['01.jpg', '02.jpg', '03.jpg', '04.jpg']
    },
    {
      slug: 'system-unbiased',
      kind: 'ki',
      category: 'KI Coding / UX Design',
      title: 'System Unbiased',
      subtitle: '',
      note: '{tool / was das system gemacht hat / was ich entschieden habe}',
      images: ['01.jpg', '02.jpg', '03.jpg', '04.jpg']
    },
    {
      slug: 'liebesleid-video',
      kind: 'ki',
      category: 'Künstliche Intelligenz / Motion',
      title: 'Liebesleid Video',
      subtitle: '',
      note: '{tool / was das system gemacht hat / was ich entschieden habe}',
      images: ['01.jpg', '02.jpg', '03.jpg']
    },
    {
      slug: 'sternbilder',
      kind: 'editorial',
      category: 'Informationsdesign / Editorial',
      title: 'Sternbilder',
      subtitle: '',
      note: '{format / papier / bindung}',
      images: ['01.jpg', '02.jpg', '03.jpg', '04.jpg']
    },
    {
      slug: 'jacquemus',
      kind: 'ki',
      category: 'Künstliche Intelligenz / Branding',
      title: 'Jacquemus',
      subtitle: 'Modemarke im Metaverse',
      note: '{tool / was das system gemacht hat / was ich entschieden habe}',
      images: ['01.jpg', '02.jpg', '03.jpg', '04.jpg']
    }
  ]
};
