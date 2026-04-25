const app = {
    currentPage: 'home',

    functionRoutes: {
        map: { folder: 'function-map', file: 'map' },
        filter: { folder: 'function-filter', file: 'filter' },
        reduce: { folder: 'function-reduce', file: 'reduce' },
        forEach: { folder: 'function-foreach', file: 'foreach' },
        find: { folder: 'function-find', file: 'find' },
        setTimeout: { folder: 'Function-setTimeout', file: 'setTimeout' },
        setInterval: { folder: 'Function-setInterval', file: 'setInterval' },
        clearInterval: { folder: 'Function-Clear interval', file: 'clearInterval' },
        arrowFunctions: { folder: 'Function-Arrow', file: 'Arrow' },
        templateLiterals: { folder: 'Function-Template literals', file: 'templateLiterals' },
        destructuring: { folder: 'Function-Destructuring', file: 'destructuring' },
        spreadOperator: { folder: 'Function-Spread operator', file: 'spreadOperator' },
        restOperator: { folder: 'Function-Rest operator', file: 'restOperator' }
    },

    getRouteInfo(functionName) {
        return this.functionRoutes[functionName] || null;
    },

    router: {
        navigate(page, pushState = true) {
            if (!page) page = 'home';

            if (page === 'home') {
                app.currentPage = 'home';
                app.clearFunctionAssets();
                window.loadHero();
            } else if (page.startsWith('function/')) {
                const functionName = page.split('/')[1];
                const routeInfo = app.getRouteInfo(functionName);

                if (routeInfo) {
                    app.currentPage = 'function';
                    app.loadFunctionPage(functionName);
                } else {
                    app.currentPage = 'home';
                    app.clearFunctionAssets();
                    window.loadHero();
                }
            }

            if (pushState) {
                window.history.pushState({ page }, '', `#${page}`);
            }
        }
    },

    clearFunctionAssets() {
        const cssLink = document.getElementById('function-style');
        const scriptTag = document.getElementById('function-script');

        if (cssLink) cssLink.remove();
        if (scriptTag) scriptTag.remove();

        if (window.runFunctionPage) {
            window.runFunctionPage = null;
        }
    },

    async loadFunctionPage(functionName) {
        const routeInfo = this.getRouteInfo(functionName);
        if (!routeInfo) {
            throw new Error(`No route configured for function: ${functionName}`);
        }

        const htmlPath = `${routeInfo.folder}/${routeInfo.file}.html`;
        const cssPath = `${routeInfo.folder}/${routeInfo.file}.css`;
        const jsPath = `${routeInfo.folder}/${routeInfo.file}.js`;

        try {
            const response = await fetch(htmlPath);
            if (!response.ok) throw new Error('Page not found');
            const html = await response.text();
            document.getElementById('main-mount').innerHTML = html;

            app.clearFunctionAssets();

            const cssLink = document.createElement('link');
            cssLink.id = 'function-style';
            cssLink.rel = 'stylesheet';
            cssLink.href = cssPath;
            document.head.appendChild(cssLink);

            const scriptTag = document.createElement('script');
            scriptTag.id = 'function-script';
            scriptTag.src = jsPath;
            scriptTag.onload = () => {
                if (typeof window.runFunctionPage === 'function') {
                    window.runFunctionPage();
                }
            };
            document.body.appendChild(scriptTag);
        } catch (error) {
            document.getElementById('main-mount').innerHTML = '<div class="error-screen"><p>Function page not found.</p></div>';
            console.error(error);
        }
    },

    init() {
        const initialPage = window.location.hash.slice(1) || 'home';
        this.router.navigate(initialPage, false);

        window.addEventListener('popstate', (e) => {
            const page = e.state?.page || 'home';
            this.router.navigate(page, false);
        });
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
} else {
    app.init();
}
