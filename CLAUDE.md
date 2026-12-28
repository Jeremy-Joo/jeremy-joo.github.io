# jeremy-joo.github.io — 개인 홈페이지 (Astro + Dante)

**공개용 저장소다.** 비공개 저장소 이름, PC 경로, 작업 메모를 커밋하지 말 것.

- `main`에 push하면 GitHub Actions가 https://jeremy-joo.github.io/ 에 배포한다.
- `src/content/projects/`(공개)와 `drafts/`(미리보기)는 `scripts/collect.mjs`가 만든다. 직접 고치지 말고 각 저장소의 `PORTFOLIO.md`를 고친다.
- `PORTFOLIO.md`를 쓰거나 고치기 전에 `docs/writing-guide.md`를 읽는다. 수집할 때 "글투 확인"이 나오면 해당 부분을 다시 본다.
- `publish: true`는 사용자가 내용을 확인하고 승인했을 때만 넣는다.
- `drafts/`와 `scripts/collect.local.json`은 git에서 제외되어 있다. 이 상태를 유지할 것.
- 저장소 이미지는 그 저장소의 `portfolio/` 폴더에 두고 `![설명](portfolio/파일.png)`로 쓴다.
