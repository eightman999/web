// DOMが読み込まれたら実行
document.addEventListener('DOMContentLoaded', () => {

    // APIエンドポイントの定義
    const API_BASE_URL = 'https://bakasekai.net/api';
    const JINJYA_LIST_API_URL = `${API_BASE_URL}/jinjya/list`;
    const DRAW_API_URL = `${API_BASE_URL}/draw`;
    const SUBMIT_API_URL = `${API_BASE_URL}/submit`;

    let jinjyaList = []; // 神社リストをキャッシュする変数

    // --- おみくじを引く機能の要素 ---
    const drawJinjyaSelect = document.getElementById('draw-jinjya-select');
    const omikujiButton = document.getElementById('omikuji-button');
    const omikujiResult = document.getElementById('omikuji-result');
    const omikujiStatus = document.getElementById('omikuji-status');
    const resultJinjyaName = document.getElementById('result-jinjya-name');
    const fortuneElement = document.getElementById('omikuji-fortune');
    const messageElement = document.getElementById('omikuji-message');
    const tagsContainer = document.getElementById('omikuji-tags-container');

    // --- おみくじを奉納する機能の要素 ---
    const submitForm = document.getElementById('submit-form');
    const submitJinjyaSelect = document.getElementById('submit-jinjya-select');
    const tagsInputContainer = document.getElementById('tags-input-container');
    const submitButton = document.getElementById('submit-button');
    const submitStatus = document.getElementById('submit-status');

    const drawControls = document.getElementById('draw-controls');
    const jinjyaStatus = document.getElementById('jinjya-status');
    const retryButton = document.getElementById('retry-jinjya');
    const tagsFieldset = document.getElementById('tags-fieldset');
    const fortuneInput = document.getElementById('fortune-input');
    const messageInput = document.getElementById('message-input');

    function setStatus(element, message, error = false) {
        element.textContent = message;
        element.classList.toggle('error', error);
    }

    // 抽選は JSON、奉納とエラーはプレーンテキスト。旧形式の JSON にも対応する。
    async function readResult(response) {
        const body = (await response.text()).trim();
        return body.startsWith('{') ? JSON.parse(body) : body;
    }

    function errorMessage(response, result, fallback) {
        if (response.status === 429) return 'アクセスが集中しています。時間をおいてお試しください。';
        if (result === 'Too long input') return '各項目を200文字以内にしてください。';
        if (result === 'Inappropriate content') return '使用できない表現が含まれています。内容を確認してください。';
        if (result === 'Invalid submission') return '入力内容と奉納先の神社を確認してください。';
        if (typeof result === 'string' && result.startsWith('Invalid tag category')) {
            return 'この神社で受け付けていない項目があります。項目別の運勢を確認してください。';
        }
        return typeof result.error === 'string' && result.error ? result.error : fallback;
    }

    async function fetchJinjyaList() {
        retryButton.hidden = true;
        setStatus(jinjyaStatus, '神社一覧を読み込んでいます…');
        try {
            const response = await fetch(JINJYA_LIST_API_URL);
            if (!response.ok) throw new Error('神社一覧を取得できませんでした。');
            const data = await response.json();
            const shrines = Array.isArray(data) ? data : data?.success && data.jinjya;
            if (!Array.isArray(shrines) || !shrines.length) {
                throw new Error('神社一覧がありません。');
            }
            // select.value は API の ID が数値でも文字列になる。
            jinjyaList = shrines.map(item => ({ ...item, id: String(item.id) }));
            for (const shrine of jinjyaList) {
                const option = new Option(`${shrine.name} (${shrine.id})`, shrine.id);
                drawJinjyaSelect.add(option.cloneNode(true));
                submitJinjyaSelect.add(option);
            }
            if (todaysResult) showJinjyaName(todaysResult);
            drawJinjyaSelect.disabled = omikujiButton.disabled;
            submitJinjyaSelect.disabled = false;
            submitButton.disabled = false;
            setStatus(jinjyaStatus, '');
        } catch {
            setStatus(jinjyaStatus, '神社一覧を読み込めないため、神社の指定と奉納はできません。', true);
            retryButton.hidden = false;
        }
    }

    function today() {
        const date = new Date();
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    function getTodaysOmikuji() {
        try {
            const saved = JSON.parse(localStorage.getItem('omikujiResult'));
            return saved?.date === today() && saved.result?.fortune ? saved.result : null;
        } catch {
            return null;
        }
    }

    function showJinjyaName(data) {
        const shrine = jinjyaList.find(item => item.id === String(data.jinjya));
        const name = shrine ? shrine.name : data.jinjya;
        resultJinjyaName.textContent = name == null ? '' : `【${name}】`;
    }

    function displayOmikuji(data) {
        showJinjyaName(data);
        fortuneElement.textContent = data.fortune;
        messageElement.textContent = data.message || '記載なし';
        tagsContainer.replaceChildren();
        const entries = [...Object.entries(data.tags || {}), ...Object.entries(data.extra || {})];
        for (const [name, value] of entries) {
            const row = document.createElement('div');
            row.className = 'omikuji-category';
            const label = document.createElement('strong');
            label.textContent = name;
            row.append(label, '　', String(value));
            tagsContainer.append(row);
        }
        drawControls.hidden = true;
        omikujiResult.hidden = false;
    }

    function restoreResult() {
        todaysResult = getTodaysOmikuji();
        if (!todaysResult) return false;
        displayOmikuji(todaysResult);
        setStatus(omikujiStatus, '今日のおみくじはすでに引いています。');
        return true;
    }

    async function drawOmikuji() {
        omikujiButton.disabled = true;
        drawJinjyaSelect.disabled = true;
        if (restoreResult()) return; // 別タブで引いた場合も同じ結果を表示する。
        setStatus(omikujiStatus, '運勢を占っています…');
        const url = new URL(DRAW_API_URL);
        // 「すべての神社から」は従来どおり各神社を同じ確率で選ぶ。
        const shrineId = drawJinjyaSelect.value || jinjyaList[Math.floor(Math.random() * jinjyaList.length)]?.id;
        if (shrineId) url.searchParams.set('jinjya', shrineId);
        try {
            const response = await fetch(url, { cache: 'no-store' });
            const result = await readResult(response);
            if (response.status === 404 && result === 'まだ誰も奉納していません🙏') {
                setStatus(omikujiStatus, result);
                return;
            }
            const data = result.omikuji || result;
            if (!response.ok || result.success === false || result.error || !data.fortune) {
                const reason = (!response.ok || result.success === false) && typeof result.message === 'string'
                    ? result.message.trim() : '';
                setStatus(omikujiStatus, errorMessage(response, result, reason || 'おみくじを引けませんでした。'), true);
                return;
            }
            todaysResult = data;
            displayOmikuji(data);
            setStatus(omikujiStatus, `今日の運勢は「${data.fortune}」です。`);
            try {
                localStorage.setItem('omikujiResult', JSON.stringify({ date: today(), result: data }));
            } catch {
                setStatus(omikujiStatus, 'このブラウザでは結果を保存できません。ページを閉じると結果が消えます。');
            }
        } catch {
            setStatus(omikujiStatus, 'おみくじを読み込めませんでした。時間をおいてもう一度お試しください。', true);
        } finally {
            omikujiButton.disabled = !!todaysResult;
            drawJinjyaSelect.disabled = !!todaysResult || !jinjyaList.length;
        }
    }

    function readTags() {
        // API から取得した項目名をフォームのプロパティ名として使わない。
        return new Map(Array.from(tagsInputContainer.querySelectorAll('input'),
            input => [input.dataset.tag, input.value]));
    }

    function updateSubmitFormTags() {
        const selected = jinjyaList.find(item => item.id === submitJinjyaSelect.value);
        const previous = readTags();
        tagsInputContainer.replaceChildren();
        tagsFieldset.hidden = !selected;
        if (!selected) return;

        const tags = selected.tags && Object.keys(selected.tags).length ? selected.tags : {
            '恋愛': '恋愛運について',
            '仕事': '仕事運について',
            '健康': '健康運について',
            '金運': '金運について',
            '学業': '学業運について'
        };
        for (const [name, description] of Object.entries(tags)) {
            const group = document.createElement('div');
            group.className = 'form-group';
            const label = document.createElement('label');
            const input = document.createElement('input');
            label.textContent = name;
            input.type = 'text';
            input.maxLength = messageInput.maxLength;
            input.id = `tag-input-${tagsInputContainer.childElementCount}`;
            label.htmlFor = input.id;
            input.dataset.tag = name;
            input.placeholder = description;
            input.value = previous.get(name) || '';
            group.append(label, input);
            tagsInputContainer.append(group);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (submitButton.disabled) return;
        for (const field of [fortuneInput, messageInput]) {
            if (!field.value.trim()) {
                setStatus(submitStatus, '運勢とメッセージは空白だけでは奉納できません。', true);
                field.focus();
                return;
            }
        }
        const tagValues = [...readTags()].filter(([, value]) => value.trim());
        if (tagValues.some(([name]) => name.length > messageInput.maxLength)) {
            setStatus(submitStatus, '200文字を超える項目名があります。その項目を空欄にしてください。', true);
            return;
        }
        const payload = {
            jinjya: submitJinjyaSelect.value,
            fortune: fortuneInput.value,
            message: messageInput.value,
            tags: Object.fromEntries(tagValues)
        };
        setStatus(submitStatus, '奉納しています…');
        for (const field of submitForm.elements) field.disabled = true;
        try {
            const response = await fetch(SUBMIT_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await readResult(response);
            const accepted = result === '奉納を受け付けました🙏' || result.success === true;
            if (!response.ok || result.error || !accepted) {
                const fallback = response.ok ? '奉納の結果を確認できませんでした。入力内容は残してあります。' : '奉納が受理されませんでした。';
                setStatus(submitStatus, errorMessage(response, result, fallback), true);
                return;
            }
            setStatus(submitStatus, typeof result === 'string' ? result : result.message || '奉納を受け付けました。');
            submitForm.reset();
            updateSubmitFormTags();
        } catch {
            setStatus(submitStatus, '奉納の結果を確認できませんでした。入力内容は残してあります。', true);
        } finally {
            for (const field of submitForm.elements) field.disabled = false;
        }
    }

    // 一覧の読み込みを待たずに保存済みの結果を復元し、二重に引くのを防ぐ。
    let todaysResult;
    omikujiButton.disabled = restoreResult();
    omikujiButton.addEventListener('click', drawOmikuji);
    retryButton.addEventListener('click', fetchJinjyaList);
    submitForm.addEventListener('submit', handleSubmit);
    submitJinjyaSelect.addEventListener('change', updateSubmitFormTags);
    fetchJinjyaList();
});
