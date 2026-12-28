import type { SiteConfig } from '../types';

const siteConfig: SiteConfig = {
    website: 'https://jeremy-joo.github.io',
    title: 'JINHO JOO',
    subtitle: 'C# · Python · Web',
    description: 'JINHO JOO가 만든 윈도우 프로그램과 파이썬 도구, 웹사이트',
    headerNavLinks: [
        { text: '홈', href: '/' },
        { text: '프로젝트', href: '/projects/' },
        { text: '소개', href: '/about/' }
    ],
    footerNavLinks: [],
    socialLinks: [
        { text: 'GitHub', href: 'https://github.com/Jeremy-Joo' },
        { text: '테마: Dante', href: 'https://github.com/JustGoodUI/dante-astro-theme' }
    ],
    hero: {
        title: '제레미오의 잡동사니',
        text: '윈도우 프로그램을 주로 만들고 파이썬 도구와 웹사이트도 만듭니다. 그중 공개하기로 한 것을 여기에 올립니다.',
        actions: [{ text: '프로젝트 보기', href: '/projects/' }]
    },
    projectsPerPage: 10
};

export default siteConfig;
