<div align="center">

# dsh-quiz-forge

**DeepSeek Harness용 오프라인 문제 은행 관리, 결정론적 제약 출제 및 학업 취약점 진단 플러그인: Markdown 문제 은행 파싱, 정확한 총점·난이도 비율·기출 제외 출제, 객관식 일괄 채점, 취약 단원 진단, 학생용/정답해설용 분리 내보내기를 지원합니다.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-quiz-forge`(Cordis 행 ID `perrylink-quiz-forge`)는 난이도 예산 배분과 부분합 동적 계획법으로 목표 총점과 난이도 비율을 정확히 맞춘 시험지를 구성하고, 객관식 일괄 채점·취약 지식포인트 진단·학생용/교사용 분리 내보내기를 오프라인으로 수행합니다.

## 빠른 시작

1. DSH 워크스페이스에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-quiz-forge
```

2. 프로필에 `perrylink-quiz-forge`가 마운트되었는지 확인합니다:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-quiz-forge'
```

3. 설치 후 첫 프롬프트 예시:

> `./exams/math-bank.md`를 로컬 문제 은행으로 가져오고 지난 시험 5문제를 제외한 뒤, 쉬움 30%·보통 50%·어려움 20% 비율로 정확히 100점짜리 중간고사 시험지를 구성해 학생용과 교사용 정답지를 분리 내보내기 해 주세요.

제거는 `dsh plugin --profile <name> remove dsh-quiz-forge`로 실행합니다.

## 핵심 기능

- **Markdown 문제 은행 파싱 및 중복 제거**: 문항, 보기, 정답, 단원, 난이도, 배점을 추출하고 해시로 중복 제거합니다.
- **결정론적 제약 출제**: 난이도 배분 + 부분합 DP로 목표 총점을 맞추며 `excludeQuestionIds` 제외를 지원합니다.
- **객관식 일괄 채점**: 복수 선택 순서(`BA`와 `AB`)를 정규화하고 개인 점수·반 평균·점수대 분포를 계산합니다.
- **취약점 진단 및 분리 내보내기**: 오답률 순으로 취약 단원을 정렬하고 정답 없는 학생용 시험지와 교사용 해설지를 별도 파일로 출력합니다.

## 명령어, 도구 및 UI

별도 Web UI 없이 5개의 핵심 도구를 등록합니다:

| 도구 이름 | 위험도 | 용도 |
| :--- | :--- | :--- |
| `quiz_import_bank` | R1 (로컬 쓰기) | Markdown 또는 구조화 배열에서 로컬 문제 은행 가져오기 및 중복 제거 |
| `quiz_assemble_paper` | R0 (읽기 전용) | 목표 총점, 난이도 비율, 제외 문항 ID 기준으로 결정론적 시험지 구성 |
| `quiz_grade_objective` | R0 (읽기 전용) | 객관식 답안 일괄 채점 및 반 평균/점수 분포 집계 |
| `quiz_diagnose_gaps` | R0 (읽기 전용) | 단원별·문항별 오답률 정렬로 취약 영역 진단 |
| `quiz_export_docs` | R1 (로컬 쓰기) | 인쇄용 학생 시험지와 독립 교사용 정답 해설지 분리 내보내기 |

## 설정

별도의 설정 키가 필요하지 않으며 `cordis.patch.yml`을 통해 자동 마운트됩니다:

```yaml
- insert:
    - id: perrylink-quiz-forge
      name: 'dsh-quiz-forge'
```

## 보안 경계 및 호환성

- **이중 축 프라이버시 경계**: 실행 격리는 `Plugin Local-Only`(완전 오프라인)이며 종단 간 데이터 경계는 `Egress: Unknown (Host-Managed)`입니다(`studentId`에는 익명 학번 사용 권장).
- **채점 범위**: 단일/복수 선택 및 진위형 객관식 전용이며 서술형은 교사가 검토합니다. `dsh-officegen`, `dsh-ingest`와 연동 가능합니다.
- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, 네이티브 의존성 없음.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
