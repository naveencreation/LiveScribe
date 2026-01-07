// Permission page script - handles microphone permission request

const grantBtn = document.getElementById('grantBtn') as HTMLButtonElement;
const statusEl = document.getElementById('status') as HTMLDivElement;

async function requestPermission() {
    grantBtn.disabled = true;
    grantBtn.textContent = 'Requesting...';

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Stop the stream immediately - we just needed permission
        stream.getTracks().forEach(t => t.stop());

        statusEl.className = 'status success';
        statusEl.textContent = '✓ Permission granted! You can close this tab.';
        grantBtn.textContent = 'Permission Granted';

        // Notify the service worker that permission was granted
        chrome.runtime.sendMessage({ type: 'PERMISSION_GRANTED' });

        // Close this tab after a short delay
        setTimeout(() => {
            window.close();
        }, 1500);

    } catch (err) {
        console.error('Permission error:', err);
        statusEl.className = 'status error';

        if (err instanceof Error && err.name === 'NotAllowedError') {
            statusEl.textContent = '✗ Permission denied. Please click Allow when prompted.';
        } else {
            statusEl.textContent = `✗ Error: ${err instanceof Error ? err.message : String(err)}`;
        }

        grantBtn.disabled = false;
        grantBtn.textContent = 'Try Again';
    }
}

grantBtn.addEventListener('click', requestPermission);

// Check if permission is already granted
// @ts-ignore - 'microphone' is a valid PermissionName but TS may not recognize it
navigator.permissions.query({ name: 'microphone' }).then(result => {
    if (result.state === 'granted') {
        statusEl.className = 'status success';
        statusEl.textContent = '✓ Microphone permission already granted!';
        grantBtn.textContent = 'Permission Already Granted';

        // Notify and close
        chrome.runtime.sendMessage({ type: 'PERMISSION_GRANTED' });
        setTimeout(() => window.close(), 1500);
    } else if (result.state === 'denied') {
        statusEl.className = 'status error';
        statusEl.textContent = '✗ Microphone permission was previously denied. Please enable it in Chrome settings.';
        grantBtn.disabled = true;
    }
}).catch(() => {
    // Permissions API might not support 'microphone' query
    // That's okay, the button will still work
});
