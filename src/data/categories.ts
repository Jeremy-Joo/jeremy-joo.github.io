import type { Project } from '../utils/data-utils';

export const categories = [
    { id: 'windows', text: '윈도우 프로그램', icon: 'window' },
    { id: 'python', text: '파이썬 도구', icon: 'terminal' },
    { id: 'web', text: '웹사이트', icon: 'globe' },
    { id: 'etc', text: '기타', icon: 'box' }
] as const;

export type Category = (typeof categories)[number];

const WEB = ['JavaScript', 'TypeScript', 'HTML', 'CSS', 'Astro', 'ASP.NET Core'];
const WINDOWS = ['C#', 'WPF', 'WinForms'];

// PORTFOLIO.md에 분류 칸을 따로 두지 않는다. 첫 번째 태그가 그 프로젝트의 분류를 정한다.
export function categoryOf(project: Project): Category {
    const first = project.data.tags[0] ?? '';
    const id = first === 'Python' ? 'python' : WEB.includes(first) ? 'web' : WINDOWS.includes(first) ? 'windows' : 'etc';
    return categories.find((c) => c.id === id)!;
}

// 프로젝트별 아이콘. 없으면 분류 아이콘을 쓴다. 공개한 프로젝트만 적는다.
const projectIcons: Record<string, string> = {
    'elibsearch-wpf': 'book',
    'frameoresizer-cs': 'image',
    'ocrbatch-py': 'scan',
    'tekken8-stats-wpf': 'chart'
};

export const iconOf = (project: Project) => projectIcons[project.id] ?? categoryOf(project).icon;
