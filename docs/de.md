# Tonies (Toniebox)

Liest die Daten deiner Tonieboxen und Creative-Tonies aus der Tonies-Cloud: Akkustand jeder Toniebox sowie Anzahl der Kapitel und verbleibende Aufnahmezeit jedes Creative-Tonies.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **Tonies (Toniebox)** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffne den Tab **Konfiguration** und fülle aus:

- **E-Mail** und **Passwort** deines Tonies-Kontos (mytonies);
- **Aktualisierungsintervall**: wie oft die Cloud gelesen wird (mindestens 60 s, Standard 300 s);
- **Schwelle für niedrigen Akku**: Wert, unter dem der Auslöser „Toniebox-Akku schwach“ feuert.

Speichere und nutze dann **Verbindung testen**: Die Integration meldet, wie viele Tonieboxen und Creative-Tonies sie gefunden hat. Die Integration spricht nur mit der Tonies-Cloud (keine lokale Verbindung). Das Passwort wird als Geheimnis gespeichert und nie protokolliert.

## Verwendung

Jede Toniebox wird zu einem Gerät mit dem Messwert **Akku**. Jeder Creative-Tonie wird zu einem Gerät mit **Kapitel** und **Verbleibende Zeit**. Alles ist schreibgeschützt. Füge sie über die Geräteseite von Gladys deinen Dashboards hinzu.

Grenzen: Wiedergabestatus und Lautstärke stellt die hier genutzte Tonies-Cloud-API nicht bereit; der Akku hängt von dem ab, was die Cloud für deine Box meldet.

## Szenen und Dashboards

- **Auslöser**: _Toniebox-Akku schwach_ (feuert einmal beim Unterschreiten der Schwelle, Variable `battery`) und _Inhalt eines Creative-Tonies geändert_ (Variablen `chapters` und `previous_chapters`).
- **Aktion**: _Tonies aktualisieren_ liest die Cloud sofort und gibt die Anzahl gefundener Tonieboxen und Creative-Tonies zurück.
- **Widget**: _Tonies_ zeigt die Akkus (live), die Kapitel und die freie Zeit jedes Creative-Tonies sowie eine Aktualisieren-Schaltfläche.

## Hilfe

Fragen oder Probleme? Frag im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tonies-toniebox/issues). Entferne dein Passwort aus jedem Log, das du teilst.
