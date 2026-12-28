// 각 저장소의 PORTFOLIO.md만 읽어 홈페이지 글로 옮긴다. 다른 문서는 읽지 않는다.
//   (기본)      작업 폴더의 파일 전부      -> src/content/drafts/    (git 제외, 미리보기 전용)
//   --publish   원격 기본 브랜치에 올라간 것 중 publish: true -> src/content/projects/ (공개)
// 검사에 걸리면 옮기지 않고 종료 코드 1을 돌려준다. 이미 공개된 글은 이전 내용을 유지한다.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';
import { styleNotes } from './style.mjs';

const home = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publishMode = process.argv.includes('--publish');
const kind = publishMode ? 'projects' : 'drafts';
const configPath = process.env.COLLECT_CONFIG ?? path.join(home, 'scripts/collect.local.json');
const outRoot = process.env.COLLECT_OUT ?? path.join(home, 'src/content');

if (!fs.existsSync(configPath)) {
    console.error(`설정 파일이 없어 중단합니다: ${configPath}\nscripts/collect.example.json을 복사해 만드세요.`);
    process.exit(2);
}
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
if (!Array.isArray(config.roots) || !config.roots.length || !Array.isArray(config.deny) || !config.deny.length) {
    console.error('설정에 roots와 deny가 모두 있어야 합니다.');
    process.exit(2);
}

const toRegex = (p) => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
const deny = config.deny.map(toRegex);
const isDenied = (name) => deny.some((r) => r.test(name));

const RULES = [
    ['이메일', /[\w.+-]+@[\w-]+\.[\w.-]+/],
    ['PC 경로', /(?:^|[^A-Za-z])[A-Za-z]:[\\/](?!\/)|\\\\[\w.-]+\\|\/(?:Users|home)\/\w+/m],
    ['개인 키', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ['토큰', /\b(?:gh[pousr]_\w{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,}|sk-[\w-]{20,}|xox[abprs]-[\w-]{10,}|eyJ[\w-]{10,}\.[\w-]{10,}\.)/],
    ['비밀번호·키 값', /(?:password|passwd|secret|token|api[_-]?key|비밀번호|암호)["'`]?\s*[:=]\s*["'`]?\S{4,}/i],
    ['내부 IP', /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
    ['전화번호', /\b01[016789][-. ]?\d{3,4}[-. ]?\d{4}\b/],
    ['주민등록번호', /\b\d{6}-[1-4]\d{6}\b/],
    ['HTML 태그', /<\/?[a-z][^>]*>/i]
];

const FIELDS = ['title', 'summary', 'tags', 'startDate', 'updatedDate', 'featured', 'publish', 'links'];

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });

// 읽을 곳. read(경로)는 내용을, 없으면 null을 돌려준다. 원격 정보가 없으면 null.
function openSource(dir) {
    if (!publishMode) {
        const base = fs.realpathSync(dir) + path.sep;
        return (rel) => {
            const file = path.join(dir, rel);
            if (!fs.existsSync(file) || !fs.realpathSync(file).startsWith(base)) return null;
            return fs.readFileSync(file);
        };
    }
    for (const ref of ['origin/HEAD', 'origin/main', 'origin/master']) {
        try {
            const commit = git(dir, 'rev-parse', '--verify', '--quiet', `refs/remotes/${ref}^{commit}`).toString().trim();
            return (rel) => {
                // 심볼릭 링크(120000)는 읽지 않는다
                const entry = git(dir, 'ls-tree', commit, '--', rel).toString();
                return /^100\d{3} blob /.test(entry) ? git(dir, 'cat-file', 'blob', `${commit}:${rel}`) : null;
            };
        } catch {}
    }
    return null;
}

function check(raw, read) {
    const problems = [];
    const m = raw.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!m) return { problems: ['맨 위에 --- 로 감싼 설정이 없음'] };
    let data;
    try {
        data = parse(m[1]);
    } catch (e) {
        return { problems: [`설정을 읽을 수 없음: ${e.message.split('\n')[0]}`] };
    }
    if (!data || typeof data !== 'object') return { problems: ['설정이 비어 있음'] };
    const body = m[2].trim();

    for (const k of Object.keys(data)) if (!FIELDS.includes(k)) problems.push(`모르는 항목: ${k}`);
    for (const k of ['title', 'summary']) if (typeof data[k] !== 'string' || !data[k].trim()) problems.push(`${k} 없음`);
    if (!data.updatedDate || isNaN(new Date(data.updatedDate))) problems.push('updatedDate가 날짜가 아님');
    if (data.startDate && isNaN(new Date(data.startDate))) problems.push('startDate가 날짜가 아님');
    if (typeof data.publish !== 'boolean') problems.push('publish는 true 또는 false여야 함');
    if (data.tags && (!Array.isArray(data.tags) || data.tags.some((t) => typeof t !== 'string'))) problems.push('tags는 글자 목록이어야 함');
    if (data.links && !Array.isArray(data.links)) problems.push('links는 목록이어야 함');
    else for (const l of data.links ?? []) if (!l?.text || !/^https:\/\//.test(l?.href ?? '')) problems.push('links에는 text와 https 주소가 필요함');
    if (!body) problems.push('본문이 비어 있음');

    for (const [name, re] of RULES) if (re.test(raw)) problems.push(`${name}(으)로 보이는 내용이 있음`);

    // 이미지는 저장소의 portfolio/ 폴더 안에 있는 것만 허용
    const images = [];
    for (const [, src] of body.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) {
        const rel = src.replace(/^\.\//, '');
        const ok = /^portfolio\/[\w./-]+\.(png|jpe?g|webp|gif)$/i.test(rel) && !rel.split('/').includes('..');
        const bytes = ok ? read(rel) : null;
        if (bytes) images.push({ src, bytes });
        else problems.push(`쓸 수 없는 이미지: ${src}`);
    }
    if (/^\s*\[[^\]]+\]:\s/m.test(body)) problems.push('참조형 링크는 쓸 수 없음 (검사 불가)');
    return { data, body, images, problems };
}

function remove(id) {
    const md = path.join(outRoot, kind, `${id}.md`);
    const had = fs.existsSync(md);
    fs.rmSync(md, { force: true });
    fs.rmSync(path.join(outRoot, kind, id), { recursive: true, force: true });
    return had;
}

function write(id, { data, body, images }) {
    remove(id);
    const dir = path.join(outRoot, kind);
    fs.mkdirSync(dir, { recursive: true });
    for (const { src, bytes } of images) {
        const rel = src.replace(/^(\.\/)?portfolio\//, '');
        const to = path.join(dir, id, rel);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.writeFileSync(to, bytes);
        body = body.replaceAll(`(${src}`, `(./${id}/${rel}`);
    }
    const { publish, ...front } = data;
    fs.writeFileSync(path.join(dir, `${id}.md`), `---\n${stringify(front)}---\n\n${body}\n`);
}

const repos = new Map();
for (const entry of config.roots) {
    const root = path.resolve(path.dirname(configPath), entry);
    if (!fs.existsSync(root)) continue;
    for (const d of fs.readdirSync(root, { withFileTypes: true })) {
        const dir = path.join(root, d.name);
        if (d.isDirectory() && fs.existsSync(path.join(dir, '.git'))) repos.set(d.name, dir);
    }
}

// 같은 원격 저장소를 다른 이름으로 한 번 더 받아 둔 폴더는 건너뛴다. 저장소 이름과 같은 폴더가 원본이다.
const originOf = (dir) => {
    try {
        return git(dir, 'remote', 'get-url', 'origin').toString().trim().replace(/\/$|\.git$/g, '').toLowerCase();
    } catch {
        return '';
    }
};
const origins = new Map([...repos].map(([name, dir]) => [name, originOf(dir)]));
const isCopy = (name) => {
    const url = origins.get(name);
    return !!url && [...origins].some(([n, u]) => n !== name && u === url && u.endsWith(`/${n.toLowerCase()}`));
};

const result = { written: [], removed: [], denied: [], copies: [], blocked: [], style: [] };
const ids = new Set();
for (const [name, dir] of repos) {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const drop = () => remove(id) && result.removed.push(name);
    if (isDenied(name)) {
        if (fs.existsSync(path.join(dir, 'PORTFOLIO.md'))) result.denied.push(name);
        drop();
        continue;
    }
    if (isCopy(name)) {
        if (fs.existsSync(path.join(dir, 'PORTFOLIO.md'))) result.copies.push(name);
        drop();
        continue;
    }
    const read = openSource(dir);
    if (!read) continue; // 원격 상태를 모르면 공개된 글을 건드리지 않는다
    const raw = read('PORTFOLIO.md')?.toString('utf8');
    if (raw === undefined) {
        drop();
        continue;
    }
    const item = check(raw, read);
    if (publishMode && item.data?.publish === false) {
        drop(); // 비공개로 되돌린 글은 다른 검사 결과와 상관없이 내린다
        continue;
    }
    for (const n of styleNotes(raw)) result.style.push(`${name}: ${n}`);
    if (item.problems.length) {
        result.blocked.push(`${name}: ${item.problems.join(', ')}`);
        continue;
    }
    write(id, item);
    ids.add(id);
    result.written.push(name);
}
const draftDir = path.join(outRoot, 'drafts');
if (!publishMode && fs.existsSync(draftDir)) {
    for (const f of fs.readdirSync(draftDir)) if (!ids.has(f.replace(/\.md$/, ''))) fs.rmSync(path.join(draftDir, f), { recursive: true, force: true });
}

const line = (label, list) => list.length && console.log(`${label}: ${list.join(', ')}`);
console.log(`저장소 ${repos.size}개 확인`);
line(publishMode ? '공개' : '미리보기', result.written);
line('내림', result.removed);
line('제외 목록이라 건너뜀', result.denied);
line('같은 저장소의 복사본이라 건너뜀', result.copies);
for (const n of result.style) console.log(`글투 확인 - ${n}`);
for (const b of result.blocked) console.error(`막음 - ${b}`);
process.exit(result.blocked.length ? 1 : 0);
