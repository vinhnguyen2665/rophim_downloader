let loggingEnabled = false;
let logs = [];

// Lắng nghe thay đổi từ popup (bật/tắt logging)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "toggleLogging") {
        loggingEnabled = message.enabled;
        if (!loggingEnabled) {
            logs = []; // clear log khi tắt
        }
        sendResponse({ status: loggingEnabled });
    }

    if (message.action === "getLogs") {
        sendResponse({ logs, status: loggingEnabled });
    }
});

// Ghi lại request
chrome.webRequest.onBeforeRequest.addListener(
    (details) => {
        if (!loggingEnabled) return;

        logs.push({
            type: "request",
            url: details.url,
            method: details.method,
            time: new Date().toLocaleTimeString()
        });

        if (logs.length > 200) logs.shift(); // giữ tối đa 200 log
    },
    { urls: ["<all_urls>"] },
    ["requestBody"]
);

// Ghi lại response
chrome.webRequest.onCompleted.addListener(
    (details) => {
        if (!loggingEnabled) return;
        console.log(details)
        logs.push({
            type: "response",
            url: details.url,
            status: details.statusCode,
            ip: details.ip || "-",
            time: new Date().toLocaleTimeString()
        });

        if (logs.length > 200) logs.shift();
    },
    { urls: ["<all_urls>"] }
);
