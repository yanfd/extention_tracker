chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "CAPTURE_SCREENSHOT") {
        chrome.tabs.captureVisibleTab(
            sender.tab?.windowId || chrome.windows.WINDOW_ID_CURRENT,
            { format: "png" },
            (dataUrl) => {
                if (chrome.runtime.lastError) {
                    console.error("Screenshot error:", chrome.runtime.lastError);
                    sendResponse({ error: chrome.runtime.lastError.message });
                } else {
                    sendResponse({ dataUrl });
                }
            }
        );
        return true; // Indicates async response
    }
});

console.log("Background service worker initialized");
