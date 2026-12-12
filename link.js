(() => {
    const code = document.getElementById('banner-code');
    const button = document.getElementById('copy-banner');
    const status = document.getElementById('banner-status');

    // 公開先のサブディレクトリを保ち、ローカルのパスを配布用HTMLに含めない。
    const local = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(location.hostname);
    if (/^https?:$/.test(location.protocol) && !local) {
        const home = new URL('./', location.origin + location.pathname);
        code.value = code.value.replace('トップページのURL', () => home.href.replaceAll('&', '&amp;'));
        document.getElementById('banner-placeholder').hidden = true;
    }

    // file:// では Chrome が別ファイルへの download 指定を無視する。
    if (location.protocol === 'file:') {
        const banner = document.getElementById('banner-link');
        banner.removeAttribute('download');
        banner.target = '_blank';
        banner.rel = 'noopener';
        banner.lastElementChild.textContent = '原寸で開く（88×31）';
    }

    code.addEventListener('click', () => code.select());
    button.hidden = false;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(code.value);
            status.textContent = 'HTMLをコピーしました。';
        } catch {
            code.focus();
            code.select();
            status.textContent = '選択したHTMLを手動でコピーしてください。';
        }
    });
})();
