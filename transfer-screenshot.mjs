const LONGEST_SIDE = 1800;
const JPEG_QUALITY = 0.85;

// Re-encoding keeps uploads small on mobile data and drops the photo's location metadata.
export async function convertToJpeg(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
    if (!jpeg) throw new Error('The image could not be converted');
    return jpeg;
}

export async function uploadScreenshot(uploadUrl, jpeg) {
    const response = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'image/jpeg' },
        body: jpeg
    });
    if (!response.ok) throw new Error(`Screenshot upload failed: ${response.status}`);
}
