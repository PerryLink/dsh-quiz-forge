<div align="center">

# dsh-quiz-forge

**Gestionnaire hors ligne de banque de questions, assembleur déterministe d'examens et diagnostic des lacunes pour DeepSeek Harness : analyse les banques Markdown, assemble des sujets au barème exact avec répartition de difficulté, corrige les QCM par lots et exporte sujet étudiant et corrigé séparément.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge` (ID Cordis `perrylink-quiz-forge`) utilise un budget de difficulté et une programmation dynamique de somme de sous-ensembles pour assembler des examens au total exact en excluant les questions récentes, corrige les questions objectives par lots, diagnostique les notions faibles et sépare sujet et corrigé.

## Démarrage rapide

1. Installez le plugin dans votre espace de travail DSH :

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. Vérifiez que `perrylink-quiz-forge` est monté dans votre profil :

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. Premier essai :

> Importe `./exams/math-bank.md` dans la banque locale, exclus les 5 questions du mois dernier, assemble un examen exact sur 100 points (30% facile / 50% moyen / 20% difficile) et exporte séparément le sujet étudiant et le corrigé enseignant.

Pour désinstaller : `dsh plugin --profile <name> remove dsh-quiz-forge`.

## Capacités clés

- **Analyse et déduplication de banques Markdown** : Extrait énoncés, options, réponses, thèmes, difficulté et barème avec déduplication par hash.
- **Assemblage déterministe sous contraintes** : Respecte le barème cible, la difficulté et `excludeQuestionIds`.
- **Correction objective par lots** : Normalise l'ordre des lettres en choix multiples (`BA` = `AB`) et calcule moyennes et tranches de notes.
- **Diagnostic et export séparé** : Classe les notions par taux d'erreur et écrit sujet étudiant et corrigé dans deux fichiers distincts.

## Commandes, outils et interface

Enregistre 5 outils principaux sans interface Web dédiée :

| Outil | Risque | Rôle |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1 (écriture locale) | Importe et déduplique les banques locales depuis Markdown ou JSON |
| `quiz_assemble_paper` | R0 (lecture seule) | Assemble de façon déterministe un examen par barème, difficulté et exclusions |
| `quiz_grade_objective` | R0 (lecture seule) | Corrige par lots les réponses objectives et calcule les statistiques |
| `quiz_diagnose_gaps` | R0 (lecture seule) | Classe notions et questions par taux d'erreur |
| `quiz_export_docs` | R1 (écriture locale) | Exporte séparément le sujet étudiant imprimable et le corrigé enseignant |

## Configuration

Aucune clé de configuration supplémentaire n'est requise. Le montage est géré automatiquement par `cordis.patch.yml` :

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## Limites de sécurité et compatibilité

- **Double axe de confidentialité** : Isolation `Plugin Local-Only` (entièrement hors ligne) ; frontière de bout en bout `Egress: Unknown (Host-Managed)` (utilisez des identifiants anonymes pour `studentId`).
- **Portée de correction** : Dédié aux questions objectives ; les questions ouvertes restent corrigées par l'enseignant. Compatible avec `dsh-officegen` et `dsh-ingest`.
- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` ; Node.js `^24.22.3 || >=26.13.1` ; zéro dépendance native.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
