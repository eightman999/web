// Uzume Player と旧デモの共通操作。譜面 examples は各ページで定義する。
(() => {
    const editor = document.getElementById('uzume-editor');
    const compileBtn = document.getElementById('compile-btn');
    const playBtn = document.getElementById('play-btn');
    const stopBtn = document.getElementById('stop-btn');
    const midiBtn = document.getElementById('download-midi-btn');
    const mp3Btn = document.getElementById('download-mp3-btn');
    const output = document.getElementById('output');
    const status = document.getElementById('status-message');
    const volume = document.getElementById('volume');
    const volumeValue = document.getElementById('volume-value');
    const trackInfo = document.getElementById('track-info');
    const trackList = document.getElementById('track-list');
    const compiler = new UzumeCompiler();
    let result = null;
    let revision = 0;

    function showStatus(message, state = 'info') {
        status.textContent = message;
        status.dataset.state = state;
    }

    function updateVolume() {
        volumeValue.textContent = volume.value + '%';
        compiler.audioEngine.setMasterVolume(volume.valueAsNumber / 100);
    }
    updateVolume();
    volume.addEventListener('input', updateVolume);

    function stopPlayback() {
        // 停止した曲の onended が新しい譜面や再生状態を上書きしないようにする。
        revision++;
        compiler.stop();
        playBtn.disabled = !result;
        stopBtn.disabled = true;
    }

    function invalidate() {
        result = null;
        stopPlayback();
        compileBtn.disabled = false;
        midiBtn.disabled = true;
        mp3Btn.disabled = true;
        trackInfo.hidden = true;
        trackList.replaceChildren();
        output.textContent = 'コンパイルすると、曲の長さやトラックの情報が表示されます。';
    }

    function loadExample(button) {
        editor.value = examples[button.dataset.example];
        editor.scrollTop = 0;
        invalidate();
        showStatus('「' + button.textContent + '」を読み込みました。');
    }

    editor.addEventListener('input', () => {
        invalidate();
        showStatus('譜面を変更しました。もう一度コンパイルしてください。');
    });
    document.querySelectorAll('.example-btn').forEach(button => {
        button.addEventListener('click', () => {
            loadExample(button);
            compileBtn.focus({ preventScroll: true });
            editor.scrollIntoView({ block: 'center' });
        });
        button.disabled = false;
    });

    function describe(buffer) {
        const seconds = (buffer.length / compiler.audioEngine.sampleRate).toFixed(2);
        return `${seconds}秒（${buffer.length} サンプル）`;
    }

    compileBtn.addEventListener('click', async () => {
        invalidate();
        // 隠れ家の合言葉は通常の譜面とは分けて扱い、再生と保存には同じ音符を渡す。
        const input = editor.value.trim();
        const source = input === '†secret†' ? `set tempo(108);
            set wave(triangle);
            stars = measure [nE5-0.5, nG5-0.5, nB5-1, nA5-1, nE5-1];
            night = measure [nD5-0.5, nG5-0.5, nE5-1, nC5-2];
            read(stars);
            read(night);` : input;
        if (!source) {
            showStatus('譜面を入力するか、サンプルを選んでください。', 'error');
            return;
        }
        const current = revision;
        compileBtn.disabled = true;
        showStatus('コンパイル中…');
        try {
            const audio = await compiler.compile(source);
            if (current !== revision) return;
            const { tempo, wave, volume } = compiler.settings;
            const single = audio instanceof Float32Array;
            const tracks = single ? [['メイン', audio]] : Object.entries(audio);
            if (!tracks.length || tracks.some(([, buffer]) => !buffer.length)) {
                throw new Error('音の長さがないトラックがあります。小節名と read() の指定を確認してください。');
            }
            const lines = [`テンポ　${tempo} BPM`, `波形　　${wave}`, `音量　　${volume}`];
            if (single) {
                lines.push(`長さ　　${describe(audio)}`);
            } else {
                lines.push('波形と音量は各トラックの指定が優先されます。');
                for (const [name, buffer] of tracks) {
                    const item = document.createElement('li');
                    item.textContent = `${name}　${describe(buffer)}`;
                    trackList.appendChild(item);
                }
                trackInfo.hidden = false;
            }
            output.textContent = lines.join('\n');
            result = { source, audio };
            playBtn.disabled = false;
            midiBtn.disabled = false;
            mp3Btn.disabled = false;
            showStatus('コンパイル成功。再生・保存できます。', 'success');
        } catch (error) {
            if (current !== revision) return;
            output.textContent = error.message;
            showStatus('コンパイル失敗　' + error.message, 'error');
        } finally {
            if (current === revision) compileBtn.disabled = false;
        }
    });

    playBtn.addEventListener('click', async () => {
        const current = ++revision;
        playBtn.disabled = true;
        stopBtn.disabled = false;
        showStatus('再生中…');
        try {
            const context = compiler.audioEngine.audioContext;
            if (context?.state === 'suspended') await context.resume();
            if (current !== revision) return;
            await compiler.play(result.audio);
            if (current === revision) showStatus('最後まで再生しました。', 'success');
        } catch (error) {
            if (current !== revision) return;
            compiler.stop();
            showStatus('再生エラー　' + error.message, 'error');
        } finally {
            if (current === revision) {
                playBtn.disabled = false;
                stopBtn.disabled = true;
            }
        }
    });

    stopBtn.addEventListener('click', () => {
        stopPlayback();
        showStatus('再生を停止しました。');
    });

    function download(format, extension, createBlob) {
        try {
            const blob = createBlob();
            const now = new Date();
            const pad = value => String(value).padStart(2, '0');
            const date = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
            const time = pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `uzume-${date}-${time}.${extension}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            showStatus(format + 'を書き出しました。', 'success');
        } catch (error) {
            showStatus(format + 'の書き出しに失敗しました。' + error.message, 'error');
        }
    }

    midiBtn.addEventListener('click', () => {
        download('MIDI', 'mid', () => new Blob([compiler.buildMidiFile(result.source)], { type: 'audio/midi' }));
    });
    mp3Btn.addEventListener('click', () => {
        download('MP3', 'mp3', () => compiler.audioDataToMp3Blob(result.audio));
    });

    loadExample(document.querySelector('[data-example="simple"]'));
    editor.readOnly = false;
    volume.disabled = false;
})();
