// 소개 글에 몰려 있는 AI 글투를 찾아 알려준다. 막지는 않는다. 기준은 docs/writing-guide.md
// 단독 실행: node scripts/style.mjs 파일.md ...
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// [이름, 정규식, 이 횟수부터 알림]
const RULES = [
    ['굵은 머리말로 시작하는 문단·목록', /^(?:[-*]\s+|\d+\.\s+)?\*\*[^*\n]+\*\*/gm, 2],
    ['상투구', /혁신적|획기적|결론적으로|시사하는 바|주목할 만|살펴보겠습니다|알아보겠습니다|다양한 기능|손쉽게|한층 더|극대화/g, 1],
    ['이중 피동', /되어[지진집]|보여[지진집]/g, 1],
    ['번역투', /[을를] 통[해한하]|에 있어서?|에 의[해한]|가지고 있/g, 3],
    ['"A가 아니라 B" 공식', /(?:이|가) 아니라|뿐(?:만)? 아니라|를 넘어|을 넘어/g, 2],
    ['결산 공식', /(?:핵심|관건|중요한 것|필요한 것)[은는]|[는한] 이유(?:다|입니다)|[는다]는 (?:점|것|뜻)입니다/g, 2],
    ['연결어미 뒤 쉼표', /[가-힣](?:고|며|지만|면서|므로|해서|하여|어서|아서),/g, 6],
    ['줄표', /—/g, 1],
    ['이모지', /\p{Extended_Pictographic}/gu, 1],
    ['돌려쓰는 소제목', /^#+\s*(?:주요 기능|할 수 있는 일|만들면서 신경 쓴 점|기술 스택|마치며|결론|향후 계획)\s*$/gm, 1]
];

export function styleNotes(markdown) {
    const text = markdown
        .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`[^`\n]*`/g, '');
    return RULES.map(([name, re, min]) => [name, text.match(re) ?? [], min])
        .filter(([, hits, min]) => hits.length >= min)
        .map(([name, hits]) => `${name} ${hits.length}회 (${[...new Set(hits)].slice(0, 3).join(' / ')})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    for (const file of process.argv.slice(2)) {
        const notes = styleNotes(fs.readFileSync(file, 'utf8'));
        console.log(`${file}: ${notes.length ? '' : '걸린 것 없음'}`);
        for (const n of notes) console.log(`  - ${n}`);
    }
}
