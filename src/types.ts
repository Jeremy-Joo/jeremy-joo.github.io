export type Link = {
    text: string;
    href: string;
};

export type SiteConfig = {
    website: string;
    title: string;
    subtitle: string;
    author: string;
    description: string;
    socialLinks: Link[];
};
