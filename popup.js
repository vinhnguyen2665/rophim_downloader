const toggleBtn = document.getElementById("toggleBtn");
const statusDiv = document.getElementById("status");
const logContainer = document.getElementById("logContainer");
const subtitleContainer = document.getElementById("subtitleContainer");
// Regex: bắt các file phụ đề phổ biến
const subtitleRegex = /https?:\/\/[^\s"']+\.(vtt|srt|ass|ttml|dfxp|xml)(\?[^\s"']*)?/i;
// Regex: bắt cả các link có chứa "subtitle" hoặc "caption"
const subtitleKeywordRegex = /https?:\/\/[^\s"']*(subtitle|caption)[^\s"']*/i;

let loggingEnabled = false;

function updateLogs() {
    chrome.runtime.sendMessage({ action: "getLogs" }, (response) => {
        if (!response) return;

        logContainer.innerHTML = "";
        response.logs.slice().reverse().forEach((log) => {
            const reqUrl = log.url;
            const subtitleRegexTest = subtitleRegex.test(reqUrl);
            const subtitleKeywordRegexTest = subtitleKeywordRegex.test(reqUrl);
            const div = document.createElement("div");
            div.className = `log-entry ${log.type}`;
            if (log.type === "request") {
                div.textContent = `[${log.time}] REQUEST: ${log.method} ${log.url}`;
            } else {
                div.textContent = `[${log.time}] RESPONSE: ${log.status} ${log.url} (IP: ${log.ip})`;
            }
            logContainer.appendChild(div);
            if (subtitleRegexTest || subtitleKeywordRegexTest) {
                const subtitleDiv = document.createElement("div");
                const subtitleA = document.createElement("a");
                subtitleA.href = `${log.url}`;
                subtitleA.innerHTML = `${log.url}`;

                if (log.size) subtitleDiv.appendChild(document.createElement('span').innerHTML(log.size))
                subtitleDiv.appendChild(subtitleA);
                subtitleContainer.appendChild(subtitleDiv);
            }
        });

        loggingEnabled = response.status;
        statusDiv.textContent = "Status: " + (loggingEnabled ? "ON" : "OFF");
        toggleBtn.textContent = loggingEnabled ? "Stop Logging" : "Start Logging";
    });
}

toggleBtn.addEventListener("click", () => {
    chrome.runtime.sendMessage(
        { action: "toggleLogging", enabled: !loggingEnabled },
        (response) => {
            loggingEnabled = response.status;
            updateLogs();
        }
    );
});

// Cập nhật log mỗi 2s
setInterval(updateLogs, 2000);

// Load initial
updateLogs();
