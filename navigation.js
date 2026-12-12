function setupNavigation() {
    // モバイルではメニューを閉じて本文を先に見せる。
    const menu = document.getElementById('menu');
    const narrowScreen = window.matchMedia('(max-width: 740px)');
    function fitMenu() {
        menu.open = !narrowScreen.matches;
    }
    fitMenu();
    narrowScreen.addEventListener('change', fitMenu);

    // 閉じたウィンドウにも、ページ内リンクや下層ページから直接移動できるようにする。
    function openSection(hash) {
        if (!hash) return;
        const target = document.getElementById(hash.slice(1));
        const section = target && target.closest('details');
        if (section) section.open = true;
    }
    openSection(location.hash);
    window.addEventListener('hashchange', () => openSection(location.hash));
    menu.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        openSection(link.hash);
        if (narrowScreen.matches) menu.open = false;
    });
}

setupNavigation();
