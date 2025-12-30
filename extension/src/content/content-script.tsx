import { createRoot } from 'react-dom/client';
import React from 'react';
import { Modal } from './Modal';
import styles from '../index.css?inline';

let lastKeyTime = 0;
const DOUBLE_PRESS_DELAY = 500; // ms

document.addEventListener("keydown", (event) => {
    // Ignore if user is typing in an input field
    const target = event.target as HTMLElement;
    if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
    ) {
        return;
    }

    if (event.key.toLowerCase() === "b") {
        const currentTime = Date.now();
        if (currentTime - lastKeyTime < DOUBLE_PRESS_DELAY) {
            // Double press detected
            triggerCapture();
            lastKeyTime = 0; // Reset
        } else {
            lastKeyTime = currentTime;
        }
    } else {
        lastKeyTime = 0; // Reset on other keys
    }
});

function triggerCapture() {
    console.log("'bb' trigger detected. Requesting screenshot...");

    if (typeof chrome === "undefined" || !chrome.runtime || !chrome.runtime.sendMessage) {
        alert("Extension context invalidated. Please refresh the page.");
        return;
    }

    try {
        chrome.runtime.sendMessage({ action: "CAPTURE_SCREENSHOT" }, (response) => {
            if (chrome.runtime.lastError) {
                console.error("Runtime error:", chrome.runtime.lastError);
                return;
            }
            if (response?.dataUrl) {
                console.log("Screenshot captured!");
                mountModal(response.dataUrl);
            } else {
                console.error("Screenshot failed:", response?.error);
            }
        });
    } catch (e) {
        console.error("Context invalidated or other error:", e);
        alert("Please refresh the page to reconnect the extension.");
    }
}

function mountModal(screenshotUrl: string) {
    const hostId = "extension-tracker-host";
    let host = document.getElementById(hostId);

    if (host) {
        // Already mounted, maybe remove? Or update?
        // For now, remove old one to remount
        host.remove();
    }

    host = document.createElement("div");
    host.id = hostId;
    host.style.position = "fixed";
    host.style.top = "0";
    host.style.left = "0";
    host.style.zIndex = "2147483647"; // Max z-index
    host.style.pointerEvents = "none"; // Let clicks pass through context wrapper if mostly transparent

    // Important: pointer-events: none on the host wrapper, but auto on the modal content 
    // allows interaction with underlying page if we wanted, but our modal covers screen.
    // Actually, we want to block interaction with page while modal is open, so pointer-events: auto on host might be better if it covers screen (which it does via fixed inset-0).
    host.style.pointerEvents = "auto";

    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: "open" });

    // Inject Styles
    const styleTag = document.createElement("style");
    styleTag.textContent = styles;
    shadow.appendChild(styleTag);

    // Mount React
    const rootElement = document.createElement("div");
    shadow.appendChild(rootElement);

    const root = createRoot(rootElement);

    const handleClose = () => {
        root.unmount();
        host?.remove();
    };

    const handleSubmit = async (data: { title: string; description: string; project: string }) => {
        console.log("Submitting Issue:", data);
        try {
            const response = await fetch("http://localhost:8000/issues", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...data,
                    screenshot: screenshotUrl,
                }),
            });

            const result = await response.json();
            console.log("Submission result:", result);

            if (response.ok) {
                alert("Issue submitted successfully!");
                handleClose();
            } else {
                alert("Failed to submit issue: " + result.detail);
            }
        } catch (error) {
            console.error("Network error:", error);
            alert("Network error. Is the backend running?");
        }
    };

    root.render(
        <React.StrictMode>
            <Modal
                screenshotUrl={screenshotUrl}
                onClose={handleClose}
                onSubmit={handleSubmit}
            />
        </React.StrictMode>
    );
}

