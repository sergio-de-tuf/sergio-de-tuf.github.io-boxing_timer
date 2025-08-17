document.addEventListener('DOMContentLoaded', function () {
    // Часы реального времени
    function updateClock() {
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const seconds = now.getSeconds().toString().padStart(2, '0');
        document.getElementById('time').textContent = `${hours}:${minutes}:${seconds}`;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Элементы таймера
    const timerDisplay = document.getElementById('timer');
    const startButton = document.getElementById('startButton');
    const pauseButton = document.getElementById('pauseButton');
    const resetButton = document.getElementById('resetButton');
    const settingsButton = document.getElementById('settings');
    const roundTitle = document.querySelector('.round-timer__title_number');
    const roundEndSound = document.getElementById('startSound');
    const countdownSound = document.getElementById('countdownSound');

    // Настройки по умолчанию
    let roundTime = 2 * 60; // 2 минуты
    let breakTime = 1 * 60; // 1 минута
    const MAX_ROUNDS = 20;
    const WARNING_TIME = 10;

    // Состояние таймера
    let timeLeft = roundTime;
    let isRunning = false;
    let isPaused = false;
    let isBreak = false;
    let currentRound = 0;
    let timerId = null;
    let isFirstStart = true;

    // Форматирование времени
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    }

    // Обновление дисплея
    function updateDisplay() {
        const displayTime = Math.max(0, timeLeft);
        timerDisplay.textContent = formatTime(displayTime);
        timerDisplay.style.color = displayTime <= WARNING_TIME && displayTime > 0 ? 'red' : 'white';

        if (timeLeft === WARNING_TIME) {
            countdownSound.currentTime = 0;
            countdownSound.play();
        }
    }

    // Логика таймера
    function startTimer() {
        if (isRunning && !isPaused) return;

        if (!isPaused) {
            if (currentRound >= MAX_ROUNDS) {
                resetTimer();
                roundTitle.textContent = "Training completed";
                return;
            }

            if (!isBreak) {
                currentRound++;
                roundTitle.textContent = `Round ${currentRound}`;
                timeLeft = roundTime;

                // Звук только при старте первого раунда
                if (isFirstStart) {
                    roundEndSound.currentTime = 0;
                    roundEndSound.play();
                    isFirstStart = false;
                }
            } else {
                roundTitle.textContent = 'Break';
                timeLeft = breakTime;
            }
        }

        isRunning = true;
        isPaused = false;
        pauseButton.textContent = 'PAUSE';
        clearInterval(timerId);

        timerId = setInterval(() => {
            timeLeft--;
            updateDisplay();

            if (timeLeft <= 0) {
                clearInterval(timerId);
                timeLeft = 0;
                updateDisplay();

                // Звук при завершении и раунда, и перерыва
                roundEndSound.currentTime = 0;
                roundEndSound.play();

                isBreak = !isBreak;
                isRunning = false;

                setTimeout(() => {
                    if (!isBreak && currentRound >= MAX_ROUNDS) {
                        resetTimer();
                        roundTitle.textContent = "Training completed";
                    } else {
                        startTimer();
                    }
                }, 1000);
            }
        }, 1000);
    }

    function pauseTimer() {
        if (isRunning && !isPaused) {
            clearInterval(timerId);
            isPaused = true;
            pauseButton.textContent = 'CONTINUE';
        } else if (isPaused) {
            startTimer();
        }
    }

    function resetTimer() {
        clearInterval(timerId);
        isRunning = false;
        isPaused = false;
        isBreak = false;
        currentRound = 0;
        timeLeft = roundTime;
        isFirstStart = true;
        pauseButton.textContent = 'PAUSE';
        roundTitle.textContent = 'Round';
        updateDisplay();
    }

    // Модальное окно настроек
    function showSettingsModal() {
        if (document.getElementById('modalOverlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'modalOverlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
            background: linear-gradient(180deg, rgba(8,0,23) 0%, rgba(98,28,158) 100%);
            padding: 20px;
            border-radius: 10px;
            border: 2px solid #b62c61;
            width: 250px;
            color: white;
            position: relative;
        `;

        modal.innerHTML = `
            <button class="close-btn" style="
                position: absolute;
                top: 5px;
                right: 5px;
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
            ">×</button>
            <h3 style="margin-top: 0; text-align: center;">Timer Settings</h3>
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px;">Round Time (MM:SS)</label>
                <input type="text" id="roundTimeInput" value="${formatTime(roundTime)}" 
                       style="width: 100%; padding: 8px; border-radius: 5px; border: none;">
            </div>
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px;">Break Time (MM:SS)</label>
                <input type="text" id="breakTimeInput" value="${formatTime(breakTime)}" 
                       style="width: 100%; padding: 8px; border-radius: 5px; border: none;">
            </div>
            <button id="saveSettings" class="button" 
                    style="width: 100%; padding: 10px; background: #b62c61;">SAVE</button>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        function closeModal() {
            document.body.removeChild(overlay);
        }

        modal.querySelector('.close-btn').addEventListener('click', closeModal);

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) {
                closeModal();
            }
        });

        document.getElementById('saveSettings').addEventListener('click', function () {
            const roundValue = document.getElementById('roundTimeInput').value;
            const breakValue = document.getElementById('breakTimeInput').value;

            const timeRegex = /^[0-5]?\d:[0-5]\d$/;

            if (timeRegex.test(roundValue) && timeRegex.test(breakValue)) {
                const [roundMins, roundSecs] = roundValue.split(':').map(Number);
                const [breakMins, breakSecs] = breakValue.split(':').map(Number);

                roundTime = roundMins * 60 + roundSecs;
                breakTime = breakMins * 60 + breakSecs;

                resetTimer();
                closeModal();
            } else {
                alert('Please enter time in MM:SS format (e.g. 02:30)');
            }
        });
    }

    // Назначение обработчиков
    startButton.addEventListener('click', startTimer);
    pauseButton.addEventListener('click', pauseTimer);
    resetButton.addEventListener('click', resetTimer);
    settingsButton.addEventListener('click', showSettingsModal);

    // Инициализация
    updateDisplay();
});