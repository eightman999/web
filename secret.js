// 秘密ページのJavaScript機能

// 幽霊カウンター
let ghostCounter = Math.floor(Math.random() * 999) + 1;
document.addEventListener('DOMContentLoaded', function() {
    updateGhostCounter();
    initializeSecretFeatures();
    document.getElementById('add-message').addEventListener('click', addGhostMessage);
    for (const button of document.querySelectorAll('[aria-controls]')) {
        const answer = document.getElementById(button.getAttribute('aria-controls'));
        button.addEventListener('click', () => {
            answer.hidden = !answer.hidden;
            button.setAttribute('aria-expanded', String(!answer.hidden));
            if (answer.hidden) return;
            if (answer.id === 'final-secret') {
                playVictorySound();
                if (!matchMedia('(prefers-reduced-motion: reduce)').matches) createConfetti();
            } else {
                playMysterySound();
            }
        });
    }
});

function updateGhostCounter() {
    const counter = document.getElementById('ghost-counter');
    if (counter) {
        counter.textContent = String(ghostCounter).padStart(3, '0');
        // ランダムに変動する不気味なカウンター
        setInterval(() => {
            ghostCounter += Math.floor(Math.random() * 3) - 1; // -1, 0, 1のランダム
            if (ghostCounter < 1) ghostCounter = 1;
            if (ghostCounter > 999) ghostCounter = 999;
            counter.textContent = ghostCounter.toString().padStart(3, '0');
        }, 3000);
    }
}

// 画面内だけの書き込み。入力はすべてプレーンテキストで扱う。
function addGhostMessage() {
    const message = prompt('あなたのメッセージを残してください（50文字以内）:');
    if (!message?.trim()) return;
    const status = document.getElementById('ghost-status');
    if (Array.from(message).length > 50) {
        status.textContent = '50文字以内で入力してください。';
        return;
    }
    const entry = document.createElement('div');
    entry.className = 'whisper';
    const text = document.createElement('em');
    text.textContent = '「' + message + '」';
    const date = document.createElement('span');
    date.textContent = new Date().toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'short' });
    entry.append(text, date);
    document.getElementById('add-message').before(entry);
    status.textContent = 'この画面に表示しました。再読み込みすると消えます。';
}

// Web Audio APIを使った効果音
let mysteryAudio;
function getMysteryAudio() {
    if (!mysteryAudio) mysteryAudio = new (window.AudioContext || window.webkitAudioContext)();
    return mysteryAudio;
}

function playMysterySound() {
    try {
        const audioContext = getMysteryAudio();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(220, audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        console.log('Audio context not supported');
    }
}

function playVictorySound() {
    try {
        const audioContext = getMysteryAudio();
        
        // C - E - G - C の和音
        const frequencies = [261.63, 329.63, 392, 523.25];
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.5);
            }, index * 100);
        });
    } catch (e) {
        console.log('Audio context not supported');
    }
}

// 簡易紙吹雪効果
function createConfetti() {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.textContent = ['✨', '⭐', '🌟', '💫'][Math.floor(Math.random() * 4)];
            confetti.style.cssText = `
                position: fixed;
                top: -50px;
                left: ${Math.random() * 100}%;
                font-size: ${Math.random() * 20 + 20}px;
                animation: confettiFall 3s ease-out forwards;
                pointer-events: none;
                z-index: 1000;
            `;
            document.body.appendChild(confetti);
            
            // アニメーション終了後に削除
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }, i * 100);
    }
    
    // CSSアニメーションを追加
    if (!document.getElementById('confetti-style')) {
        const style = document.createElement('style');
        style.id = 'confetti-style';
        style.textContent = `
            @keyframes confettiFall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// 初期化とイースターエッグ
function initializeSecretFeatures() {
    // Konamiコード（↑↑↓↓←→←→BA）でスペシャル機能
    let konamiCode = [];
    const konamiSequence = [
        'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
        'KeyB', 'KeyA'
    ];
    
    document.addEventListener('keydown', function(e) {
        konamiCode.push(e.code);
        if (konamiCode.length > konamiSequence.length) {
            konamiCode.shift();
        }
        
        if (konamiCode.join(',') === konamiSequence.join(',')) {
            activateKonamiEasterEgg();
            konamiCode = [];
        }
    });
    
    // ダブルクリックでランダムな霊感メッセージ
    document.addEventListener('dblclick', function(e) {
        if (Math.random() < 0.1) { // 10%の確率
            showRandomSpiritMessage();
        }
    });
}

let revealTimer;
function activateKonamiEasterEgg() {
    alert('🎊 隠しコマンド発動！ 🎊\nあなたは真の秘密の守り人です！');
    // 元から開いていた答えは閉じず、一時表示だけ解除する。
    document.body.classList.add('reveal-all');
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => document.body.classList.remove('reveal-all'), 5000);
}

function showRandomSpiritMessage() {
    const messages = [
        "霊感が高まっています...",
        "何かが見守っています...",
        "過去の魂が囁いています...",
        "この場所には秘密があります...",
        "時空の歪みを感じます..."
    ];
    
    const message = messages[Math.floor(Math.random() * messages.length)];
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.9);
        color: #00ff00;
        padding: 20px;
        border: 2px solid #00ff00;
        text-align: center;
        z-index: 1000;
        animation: spiritFade 3s ease-out forwards;
    `;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    
    // スピリットフェードアニメーション
    const spiritStyle = document.createElement('style');
    spiritStyle.textContent = `
        @keyframes spiritFade {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
            50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -50%) scale(1.5); }
        }
    `;
    document.head.appendChild(spiritStyle);
    
    // 3秒後に削除
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}
