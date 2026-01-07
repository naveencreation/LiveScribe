import './modulepreload-polyfill-DTsWB9Rp.js';

const grantBtn = document.getElementById("grantBtn");
const statusEl = document.getElementById("status");
async function requestPermission() {
  grantBtn.disabled = true;
  grantBtn.textContent = "Requesting...";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    statusEl.className = "status success";
    statusEl.textContent = "✓ Permission granted! You can close this tab.";
    grantBtn.textContent = "Permission Granted";
    chrome.runtime.sendMessage({ type: "PERMISSION_GRANTED" });
    setTimeout(() => {
      window.close();
    }, 1500);
  } catch (err) {
    console.error("Permission error:", err);
    statusEl.className = "status error";
    if (err instanceof Error && err.name === "NotAllowedError") {
      statusEl.textContent = "✗ Permission denied. Please click Allow when prompted.";
    } else {
      statusEl.textContent = `✗ Error: ${err instanceof Error ? err.message : String(err)}`;
    }
    grantBtn.disabled = false;
    grantBtn.textContent = "Try Again";
  }
}
grantBtn.addEventListener("click", requestPermission);
navigator.permissions.query({ name: "microphone" }).then((result) => {
  if (result.state === "granted") {
    statusEl.className = "status success";
    statusEl.textContent = "✓ Microphone permission already granted!";
    grantBtn.textContent = "Permission Already Granted";
    chrome.runtime.sendMessage({ type: "PERMISSION_GRANTED" });
    setTimeout(() => window.close(), 1500);
  } else if (result.state === "denied") {
    statusEl.className = "status error";
    statusEl.textContent = "✗ Microphone permission was previously denied. Please enable it in Chrome settings.";
    grantBtn.disabled = true;
  }
}).catch(() => {
});
