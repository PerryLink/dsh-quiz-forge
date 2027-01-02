<div align="center">

# dsh-quiz-forge

**Gestor de bancos de preguntas offline, generador determinista de exámenes y diagnóstico de brechas para DeepSeek Harness: analiza bancos en Markdown, arma exámenes con puntaje exacto y mezcla de dificultad, califica pruebas objetivas por lotes y exporta examen de estudiante y clave docente por separado.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge` (ID de fila Cordis `perrylink-quiz-forge`) usa presupuestos de dificultad y programación dinámica de suma de subconjuntos para armar exámenes exactos excluyendo preguntas recientes, califica respuestas objetivas por lotes, detecta temas débiles y separa examen de alumno y clave de respuestas.

## Inicio rápido

1. Instala el plugin en tu espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. Verifica que `perrylink-quiz-forge` esté montado en tu perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. Prueba tu primer prompt:

> Importa `./exams/math-bank.md` al banco local, excluye las 5 preguntas del mes pasado, arma un examen exacto de 100 puntos (30% fácil / 50% medio / 20% difícil) y exporta el examen del alumno y la clave del docente por separado.

Para desinstalar, ejecuta `dsh plugin --profile <name> remove dsh-quiz-forge`.

## Capacidades principales

- **Análisis y deduplicación de bancos Markdown**: Extrae enunciados, opciones, claves, temas, dificultad y puntaje con deduplicación por hash.
- **Armado determinista por restricciones**: Cumple puntaje objetivo y mezcla de dificultad respetando `excludeQuestionIds`.
- **Calificación objetiva por lotes**: Normaliza orden de letras en opción múltiple (`BA` = `AB`) y calcula promedios y bandas de puntaje.
- **Diagnóstico de temas débiles y exportación separada**: Ordena temas por tasa de error y escribe archivos separados para alumno y docente.

## Comandos, herramientas e interfaz

Registra 5 herramientas principales sin Web UI independiente:

| Herramienta | Riesgo | Propósito |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1 (escritura local) | Importa y deduplica bancos locales desde Markdown o JSON estructurado |
| `quiz_assemble_paper` | R0 (solo lectura) | Arma exámenes de forma determinista por puntaje, dificultad y exclusiones |
| `quiz_grade_objective` | R0 (solo lectura) | Califica respuestas objetivas por lotes y calcula estadísticas de clase |
| `quiz_diagnose_gaps` | R0 (solo lectura) | Ordena temas y preguntas con mayor tasa de error |
| `quiz_export_docs` | R1 (escritura local) | Exporta por separado el examen imprimible del alumno y la clave docente |

## Configuración

No se requieren claves de configuración adicionales. `cordis.patch.yml` monta el plugin automáticamente:

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## Límites de seguridad y compatibilidad

- **Límite de privacidad de doble eje**: Aislamiento `Plugin Local-Only` (totalmente offline); frontera extremo a extremo `Egress: Unknown (Host-Managed)` (usa códigos anónimos en `studentId`).
- **Alcance de calificación**: Enfocado en preguntas objetivas; las respuestas abiertas quedan a revisión docente. Compatible con `dsh-officegen` y `dsh-ingest`.
- **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; cero dependencias nativas.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).
