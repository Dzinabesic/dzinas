# Portfolio Džina Bešić

Statische Website aus HTML, CSS und JavaScript. Es gibt keinen Build-Schritt und nichts zu installieren.
Zum Ansehen reicht ein Doppelklick auf `index.html`.

## Ordner

```
index.html            Grundgerüst der Seite
css/style.css         komplette Gestaltung: Farben, Schrift, Abstände, Hover
js/projects.js        Inhalte: Titel, Kategorien, Bilder. Hier pflegst du alles
js/deck.js            Bewegung der Bildstapel: Blättern, Zuklappen
js/main.js            baut die Seite aus projects.js auf, Filter, Navigation
images/<projekt>/     Bilder je Projekt
```

## Bilder einfügen

1. Bilder exportieren: längere Kante etwa 2000 px, JPEG, möglichst unter 500 KB pro Bild.
2. Benennen wie in `js/projects.js` angegeben, also `01.jpg`, `02.jpg` und so weiter.
   Die Endung bleibt klein geschrieben, GitHub unterscheidet Groß und Kleinschreibung.
3. In den passenden Ordner legen, zum Beispiel `images/marina-abramovic/01.jpg`.

Das Format jedes Bildes erkennt die Seite selbst. Fehlt eine Datei, zeigt die Seite einen
dunklen Platzhalter mit dem erwarteten Dateipfad. Mehr oder weniger Bilder:
in `js/projects.js` bei `images` die Dateinamen ergänzen oder streichen.

## Projekte ändern oder ergänzen

In `js/projects.js` steht jedes Projekt als Block mit `slug`, `kind`, `category`, `title`,
`subtitle`, `note` und `images`. Neues Projekt: einen Block kopieren, Werte ändern und den
Ordner `images/<slug>/` anlegen. `kind` ist `'editorial'` oder `'ki'` und steuert den Filter.
Die Texte in `{geschweiften Klammern}` sind Platzhalter zum Ausfüllen oder Löschen.

## Projektseiten

Titel und Bilder jedes Projekts sind schon als Link auf `projekte/<slug>.html` angelegt.
Solange es diese Seiten nicht gibt, steht in `js/projects.js` `projectPagesReady: false`,
und ein Klick tut nichts. Sobald die Seiten existieren, auf `true` setzen.

## Bewegung anpassen

Oben in `js/deck.js` stehen die Einstellungen für das Blättern: Geschwindigkeit der Feder,
Wischweg pro Bild und ob am Stapel eine Kante sichtbar sein soll (`STACK_STEP`).

## Veröffentlichen mit GitHub Pages

1. Auf github.com ein neues Repository anlegen, öffentlich, zum Beispiel `portfolio`.
2. Den Inhalt dieses Ordners hochladen: im Repository auf "uploading an existing file"
   klicken, alle Dateien und Ordner hineinziehen (`index.html` muss ganz oben liegen) und
   mit "Commit changes" bestätigen.
3. Unter Settings, Pages als Quelle "Deploy from a branch" wählen, Branch `main`, Ordner `/ (root)`.
4. Nach etwa einer Minute ist die Seite unter `https://<benutzername>.github.io/portfolio/` erreichbar.

Bilder später ergänzen: im Repository in `images/<projekt>/` öffnen, "Add file", "Upload files".
Die Seite aktualisiert sich nach jedem Commit automatisch.
