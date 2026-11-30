// This script toggles the theme between light and dark modes and stores the preference in localStorage
(() => {
    const root = document.documentElement;
    const colourScheme = window.matchMedia('(prefers-color-scheme: dark)');

    const trustedOrigins = new Set([
        'https://uwcs.co.uk',
        'https://draft.uwcs.co.uk'
    ]);

    const isValidTheme = theme => theme === 'light' || theme === 'dark';

    const getStoredTheme = () => {
        try {
            const theme = localStorage.getItem('theme');
            return isValidTheme(theme) ? theme : null;
        } catch {
            return null;
        }
    };

    const setStoredTheme = theme => {
        try {
            localStorage.setItem('theme', theme);
        } catch {
            // localstorage potentially unavail
        }
    };

    let preferredTheme = getStoredTheme();
    let inheritedTheme = null;

    const getPreferredTheme = () =>
        inheritedTheme ??
        preferredTheme ??
        (colourScheme.matches ? 'dark' : 'light');

    const setTheme = theme => {
        root.setAttribute('data-bs-theme', theme);
    };

    const toggleTheme = () => {
        if (inheritedTheme !== null) return;

        preferredTheme = root.dataset.bsTheme === 'dark' ? 'light' : 'dark';

        setStoredTheme(preferredTheme);
        setTheme(preferredTheme);
    };

    // only accept overrides from trusted parents
    window.addEventListener('message', event => {
        if (window.parent === window) return;
        if (event.source !== window.parent) return;
        if (!trustedOrigins.has(event.origin)) return;
        if (event.data?.type !== 'setTheme') return;
        if (!isValidTheme(event.data.theme)) return;

        inheritedTheme = event.data.theme;
        setTheme(inheritedTheme);
    });

    setTheme(getPreferredTheme());

    const init = () => {
        document.getElementById('theme-toggle') ?.addEventListener('click', toggleTheme);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    colourScheme.addEventListener('change', () => {
        setTheme(getPreferredTheme());
    });
})();
