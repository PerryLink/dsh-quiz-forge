<div align="center">

# dsh-quiz-forge

**Gerenciador offline de banco de questões, montador determinista de provas e diagnóstico de lacunas para DeepSeek Harness: analisa bancos em Markdown, monta provas com pontuação exata e proporção de dificuldade, corrige objetivas em lote e exporta prova do aluno e gabarito separados.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge` (ID Cordis `perrylink-quiz-forge`) utiliza orçamento de dificuldade e programação dinâmica de soma de subconjuntos para montar provas com pontuação exata excluindo questões recentes, corrige questões objetivas em lote, diagnostica tópicos fracos e separa prova do aluno e gabarito do professor.

## Início rápido

1. Instale o plugin no seu workspace DSH:

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. Verifique se `perrylink-quiz-forge` está montado no perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. Experimente o primeiro comando:

> Importe `./exams/math-bank.md` para o banco local, exclua as 5 questões do mês passado, monte uma prova exata de 100 pontos (30% fácil / 50% médio / 20% difícil) e exporte separadamente a prova do aluno e o gabarito do professor.

Para desinstalar, execute `dsh plugin --profile <name> remove dsh-quiz-forge`.

## Recursos principais

- **Análise e deduplicação de bancos Markdown**: Extrai enunciados, alternativas, gabaritos, tópicos, dificuldade e pontos com deduplicação por hash.
- **Montagem determinista por restrições**: Atinge a pontuação exata e proporção de dificuldade respeitando `excludeQuestionIds`.
- **Correção objetiva em lote**: Normaliza ordem de letras em múltipla escolha (`BA` = `AB`) e calcula médias e faixas de nota.
- **Diagnóstico de lacunas e exportação separada**: Classifica tópicos por taxa de erro e grava arquivos separados para aluno e professor.

## Comandos, ferramentas e interface

Registra 5 ferramentas principais sem Web UI própria:

| Ferramenta | Risco | Finalidade |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1 (escrita local) | Importa e deduplica bancos locais de Markdown ou JSON estruturado |
| `quiz_assemble_paper` | R0 (somente leitura) | Monta provas deterministicamente por pontuação, dificuldade e exclusões |
| `quiz_grade_objective` | R0 (somente leitura) | Corrige respostas objetivas em lote e calcula estatísticas da turma |
| `quiz_diagnose_gaps` | R0 (somente leitura) | Classifica tópicos e questões por taxa de erro |
| `quiz_export_docs` | R1 (escrita local) | Exporta prova imprimível do aluno e gabarito comentado separadamente |

## Configuração

Nenhuma chave adicional é necessária. A montagem é feita automaticamente via `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## Limites de segurança e compatibilidade

- **Fronteira de privacidade em dois eixos**: Isolamento `Plugin Local-Only` (totalmente offline); fronteira ponta a ponta `Egress: Unknown (Host-Managed)` (use códigos anônimos em `studentId`).
- **Escopo de correção**: Focado em questões objetivas; questões discursivas permanecem sob revisão docente. Integra-se a `dsh-officegen` e `dsh-ingest`.
- **Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; zero dependências nativas.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Distribuído sob a licença [Apache-2.0](LICENSE).
