# 개인 홈페이지

개인 프로젝트를 모아 보여주는 정적 사이트입니다. Astro와 [Dante](https://github.com/JustGoodUI/dante-astro-theme) 테마(GPL-3.0)를 고쳐 만들었습니다.

```
npm install
npm run collect   # 각 저장소의 PORTFOLIO.md를 미리보기용으로 모으기
npm run dev       # 미리보기
npm run build     # 공개용 빌드 (미리보기용 글 제외)
```

처음 한 번은 `scripts/collect.example.json`을 `scripts/collect.local.json`으로 복사해 저장소 위치와 제외 목록을 적습니다.
