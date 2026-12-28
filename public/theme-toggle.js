// 어두운 화면이 기본이고, 방문자가 바꾼 값은 브라우저에 저장한다.
(function () {
    function apply() {
        let theme = null;
        try {
            theme = localStorage.getItem('theme');
        } catch {}
        document.documentElement.classList.toggle('dark', theme !== 'light');
    }

    apply();
    document.addEventListener('astro:after-swap', apply);
    document.addEventListener('astro:page-load', () => {
        const button = document.getElementById('theme-toggle');
        if (!button) return;
        button.onclick = () => {
            const dark = document.documentElement.classList.toggle('dark');
            try {
                localStorage.setItem('theme', dark ? 'dark' : 'light');
            } catch {}
        };
    });
})();
