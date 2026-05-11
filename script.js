const s = new Speedtest(); // Инициализация библиотеки

const startBtn = document.getElementById('start-btn');
const dlView = document.getElementById('download');
const ulView = document.getElementById('upload');
const pingView = document.getElementById('ping');
const jitterView = document.getElementById('jitter');
const lossView = document.getElementById('loss');
const mainSpeed = document.getElementById('current-speed');

startBtn.onclick = function() {
    startBtn.disabled = true;
    startBtn.innerText = "ТЕСТИРУЮ...";
    
    s.onupdate = function(data) {
        // Обновление текущих показателей
        dlView.textContent = data.testState === 1 ? data.dlStatus : data.dlStatus || "--";
        ulView.textContent = data.testState === 3 ? data.ulStatus : data.ulStatus || "--";
        pingView.textContent = data.pingStatus || "--";
        jitterView.textContent = data.jitterStatus || "--";
        
        // Отображение на главном спидометре
        if (data.testState === 1) mainSpeed.textContent = data.dlStatus;
        if (data.testState === 3) mainSpeed.textContent = data.ulStatus;
    };

    s.onend = function(aborted) {
        startBtn.disabled = false;
        startBtn.innerText = "СТАРТ";
        if (aborted) alert("Тест был прерван");
    };

    s.start();
};
