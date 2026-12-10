const link = document.getElementById('instapayLink');
const note = document.getElementById('paymentNote');
const defaultNote = note.textContent;

let instapayUrl = '';

// Set from Admin > Payments. Without it the page says the team will send the payment details.
export async function loadInstapayLink() {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?key=eq.instapay_link&select=value`, {
        headers: { apikey: SUPABASE_ANON_KEY }
    });
    if (!response.ok) throw new Error(`InstaPay setting failed to load: ${response.status}`);
    const [setting] = await response.json();
    const value = typeof setting?.value === 'string' ? setting.value.trim() : '';
    if (value.startsWith('https://ipn.eg/')) instapayUrl = value;
}

export function renderInstapay(residency) {
    const canPayNow = Boolean(instapayUrl) && residency === 'egyptian';
    link.hidden = !canPayNow;
    if (canPayNow) link.href = instapayUrl;
    note.textContent = canPayNow ? 'Pay the down payment with InstaPay, then add the screenshot here.' : defaultNote;
}
