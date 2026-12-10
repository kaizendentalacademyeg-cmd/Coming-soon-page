import { convertToJpeg } from './transfer-screenshot.mjs';

const input = document.getElementById('screenshotInput');
const preview = document.getElementById('screenshotPreview');
const label = document.getElementById('screenshotLabel');
const removeButton = document.getElementById('screenshotRemove');

let pendingJpeg = null;

function showPreview(jpeg) {
    URL.revokeObjectURL(preview.src);
    preview.hidden = !jpeg;
    removeButton.hidden = !jpeg;
    label.textContent = jpeg ? 'Change the screenshot' : 'Add the screenshot';
    if (jpeg) preview.src = URL.createObjectURL(jpeg);
    else preview.removeAttribute('src');
}

function clearScreenshot() {
    input.value = '';
    pendingJpeg = null;
    showPreview(null);
}

// Resolves to null when no screenshot was added or the image could not be read.
export async function getScreenshot() {
    return pendingJpeg;
}

export function setUpScreenshotField(showError) {
    async function prepareScreenshot(file) {
        try {
            return await convertToJpeg(file);
        } catch {
            showError('We could not open this image. Try another one, or send it to us on WhatsApp.');
            return null;
        }
    }

    input.addEventListener('change', async () => {
        const [file] = input.files;
        if (!file) return;
        showError('');
        const conversion = prepareScreenshot(file);
        pendingJpeg = conversion;
        const jpeg = await conversion;
        const isStillSelected = pendingJpeg === conversion;
        if (!isStillSelected) return;
        if (jpeg) showPreview(jpeg);
        else clearScreenshot();
    });
    removeButton.addEventListener('click', clearScreenshot);
}
