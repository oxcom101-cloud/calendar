# TODO 앱 (간단한 HTML/CSS/JS)

브라우저로 열어 바로 사용할 수 있는 간단한 TODO 앱입니다.

- 위치: `react-app/memo-app` 폴더
- 사용법: 파일을 브라우저로 열면 됩니다 (`index.html`).

Windows PowerShell에서 바로 열기:

```powershell
start .\react-app\memo-app\index.html
```

기능:
- 할 일 추가 / 완료(체크) / 삭제
- 전체 삭제 (Clear All)
- 로컬 스토리지에 자동 저장
- 입력창에서 Enter로 추가

캘린더(2026):
- `calendar.html`에서 2025/2026 연도 선택이 가능한 월별 캘린더를 확인할 수 있습니다.
- 상단의 연도 드롭다운에서 2025 또는 2026으로 전환하여 해당 연도의 캘린더 및 공휴일을 확인할 수 있습니다.
- 날짜 클릭 → 오른쪽(모바일에서는 하단) 패널에서 일정 추가(시작일/종료일 선택 → 기간 일정 추가 가능) / 삭제 가능


배포 (Vercel)

- 자동 배포(추천): GitHub 레포를 Vercel과 연결하면 `main` 브랜치에 push될 때 자동으로 배포됩니다.
- GitHub Actions를 통해 자동 배포하려면 아래 Secrets를 설정하세요 (Vercel 계정에서 발급):
  - `VERCEL_TOKEN`
  - `VERCEL_ORG_ID`
  - `VERCEL_PROJECT_ID`

설정 방법 (간단):
1. Vercel에 로그인 → New Project → GitHub 리포 연결 → 레포 선택 → Project Settings에서 Root Directory를 `react-app/memo-app`로 지정합니다.
2. 또는, 위에 추가된 `.github/workflows/vercel-deploy.yml`를 사용하려면 레포에 세 가지 Secrets를 추가하고 `main` 브랜치에 push하세요. Action이 실행되어 프로덕션으로 배포됩니다.

접속 URL 예시: `https://<your-vercel-project>.vercel.app` (Vercel 프로젝트 생성 후 제공되는 URL)

임시 배포 URL (플레이스홀더): `https://your-project-temp.vercel.app`
> 실제 배포가 완료되면 위 값을 실제 제공 URL로 교체하세요.

공휴일 정보 출처:
- 공휴일(설날·부처님오신날·추석 등) 날짜는 Wikipedia 및 Timeanddate의 한국 공휴일 페이지를 참조하여 2021–2026년 정보를 기본으로 제공합니다.
- 원하시면 공식 정부 공휴일 공고(행정안전부 등)와 교차검증하여 정확한 날짜로 동기화해 드립니다.

- 일정은 로컬스토리지에 저장됩니다. 색상을 선택하여 이벤트 색을 지정할 수 있습니다.
- 한 일정이 여러 날짜에 걸치면 각 날짜에 색상 배너 형태로 표시됩니다.

수정 사항:
- 캘린더 스크립트에서 발생하던 표시 문제(파일 내 불필요한 문자가 있어 스크립트가 중단되던 문제)를 수정했습니다. 이제 페이지를 열면 캘린더가 정상적으로 렌더링됩니다.
- 디자인: 모바일 카드 스타일(헤더/날짜/이벤트 라벨)을 이미지 예시와 유사하게 조정했습니다. 이전/다음 달 날짜가 희미하게 표시됩니다.
- 요일/공휴일 색상: 토요일은 **파란색**, 일요일은 **빨간색**으로 표기됩니다. 공휴일(대한민국 2026년 주요 공휴일)은 기본적으로 로드되어 있으며, 공휴일에 해당하면 연한 빨간색 배경과 공휴일 이름이 표시됩니다. (원하지 않으면 사이드패널에서 삭제 가능)
