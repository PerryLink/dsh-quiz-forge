<div align="center">

# dsh-quiz-forge

**Offline-Fragenbank-Manager, deterministischer Klausuren-Generator und Lernlücken-Diagnostiker für DeepSeek Harness: parst Markdown-Fragenbanken, stellt punktgenaue Klausuren nach Schwierigkeitsmix zusammen, wertet objektive Tests stapelweise aus und exportiert Prüfungsbogen und Lösungsschlüssel getrennt.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge` (Cordis-Zeilen-ID `perrylink-quiz-forge`) nutzt Schwierigkeitsbudgets und Subset-Sum-Dynamische-Programmierung für punktgenaue Klausuren unter Ausschluss kürzlich geprüfter Fragen, wertet objektive Antworten stapelweise aus, identifiziert Schwachstellen und exportiert Schüler- und Lösungsbogen getrennt.

## Schnellstart

1. Plugin im DSH-Workspace installieren:

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. Prüfen, ob `perrylink-quiz-forge` im Profil eingebunden ist:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. Erster Test-Prompt:

> Importiere `./exams/math-bank.md` in die lokale Fragenbank, schließe die 5 Fragen vom letzten Monat aus, stelle eine exakte 100-Punkte-Klausur (30% leicht / 50% mittel / 20% schwer) zusammen und exportiere Schülerbogen und Lösungsschlüssel getrennt.

Deinstallation: `dsh plugin --profile <name> remove dsh-quiz-forge`.

## Kernfunktionen

- **Markdown-Fragenbank-Parsing & Deduplizierung**: Extrahiert Fragen, Optionen, Lösungen, Themen, Schwierigkeit und Punkte per Hash-Deduplizierung.
- **Deterministische Zusammenstellung**: Trifft Zielpunktzahl und Schwierigkeitsverteilung unter Beachtung von `excludeQuestionIds`.
- **Stapelauswertung objektiver Fragen**: Normalisiert Mehrfachauswahl-Reihenfolge (`BA` = `AB`) und berechnet Durchschnitte und Notenbänder.
- **Schwachstellendiagnose & getrennter Export**: Sortiert Themen nach Fehlerquote und schreibt getrennte Dateien für Lernende und Lehrende.

## Befehle, Tools und UI

Registriert 5 Kern-Tools ohne eigene Web-UI:

| Tool | Risiko | Zweck |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1 (lokales Schreiben) | Importiert und dedupliziert lokale Fragenbanken aus Markdown oder JSON |
| `quiz_assemble_paper` | R0 (schreibgeschützt) | Stellt Klausuren deterministisch nach Punkten, Schwierigkeit und Ausschlüssen zusammen |
| `quiz_grade_objective` | R0 (schreibgeschützt) | Wertet objektive Antworten stapelweise aus und erstellt Klassenstatistiken |
| `quiz_diagnose_gaps` | R0 (schreibgeschützt) | Sortiert Themen und Fragen nach Fehlerquote |
| `quiz_export_docs` | R1 (lokales Schreiben) | Exportiert druckfertigen Schülerbogen und Lösungsschlüssel getrennt |

## Konfiguration

Keine zusätzlichen Konfigurationsschlüssel erforderlich. Die Einbindung erfolgt automatisch über `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## Sicherheitsgrenzen und Kompatibilität

- **Zwei-Achsen-Datenschutzgrenze**: Ausführungsisolation `Plugin Local-Only` (komplett offline); Ende-zu-Ende-Grenze `Egress: Unknown (Host-Managed)` (anonymisierte `studentId` empfohlen).
- **Bewertungsgrenze**: Für objektive Fragetypen gedacht; Freitextantworten bleiben bei den Lehrenden. Kombinierbar mit `dsh-officegen` und `dsh-ingest`.
- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; keine nativen Abhängigkeiten.

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
