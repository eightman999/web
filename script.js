// サイトBGMはクリック時にだけコンパイル・再生する。
function setupBgm() {
    const bgm = document.getElementById('bgm-toggle');
    const state = bgm.querySelector('.play-state');
    if (typeof UzumeCompiler === 'undefined') {
        state.textContent = '利用不可';
        return;
    }
    const score = `set tempo(108);
        set wave(sine);
        a = measure [nE4-1, nG4-1, nA4-1, nB4-1];
        b = measure [nA4-1, nG4-1, nE4-2];
        c = measure [nD4-1, nE4-1, nG4-1, nA4-1];
        d = measure [nE4-2, nD4-1, nC4-1];
        read(a);
        read(b);
        read(c);
        read(d);`;
    let compiler;
    let track;
    let playing = false;
    let session = 0;

    function setPlaying(active) {
        playing = active;
        bgm.setAttribute('aria-pressed', String(active));
        state.textContent = active ? 'ON' : 'OFF';
    }

    bgm.disabled = false;
    bgm.addEventListener('click', async () => {
        // 連打で停止前のループが復活しないように、再生ごとに番号を振る。
        const current = ++session;
        if (playing) {
            setPlaying(false);
            compiler.stop();
            return;
        }
        try {
            if (!compiler) {
                bgm.disabled = true;
                compiler = new UzumeCompiler();
                compiler.audioEngine.setMasterVolume(0.18);
                track = await compiler.compile(score);
                bgm.disabled = false;
            }
            setPlaying(true);
            while (current === session) await compiler.play(track);
        } catch (error) {
            if (current !== session) return;
            setPlaying(false);
            bgm.disabled = true;
            state.textContent = '利用不可';
            console.warn('BGMを再生できませんでした。', error);
        }
    });
}

setupBgm();
