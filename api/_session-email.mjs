// The email leaves through Dr. Shehata's own Google Apps Script web app.
// SESSION_EMAIL_URL and SESSION_EMAIL_SECRET are set in Vercel, never in this public repository.
export function isSessionEmailConfigured() {
    return Boolean(process.env.SESSION_EMAIL_URL && process.env.SESSION_EMAIL_SECRET);
}

export async function sendSessionEmail({ to, subject, html }) {
    const response = await fetch(process.env.SESSION_EMAIL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ secret: process.env.SESSION_EMAIL_SECRET, to, subject, html }),
        redirect: 'follow'
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(`Session email failed: ${response.status} ${result.error ?? ''}`);
}
