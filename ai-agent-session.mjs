import { validateContact } from './booking-validation.mjs';

// Dr. Mohamed Shehata's own online session. It is paid to his InstaPay, not the academy's,
// and the page is not linked from the main site.
export const AI_AGENT_SESSION = {
    id: 'ai-agent',
    title: 'Build Your Own AI Agent',
    speaker: 'Dr. Mohamed Shehata',
    dateLabel: 'Friday 18 December 2026',
    timeLabel: '9:00 PM Cairo time',
    duration: '2 hours',
    format: 'Online',
    price: 500,
    currency: 'EGP',
    instapayLink: 'https://ipn.eg/S/drmohamedshehataqnb/instapay/3ciUDq'
};

export function formatSessionFee() {
    return `${AI_AGENT_SESSION.price.toLocaleString('en-US')} ${AI_AGENT_SESSION.currency}`;
}

// A seat is only requested after paying, so the transfer screenshot is required.
export function validateSessionBooking(input, hasScreenshot) {
    const errors = {};
    const contact = validateContact(input, errors);
    if (!hasScreenshot) errors.screenshot = 'Please add the screenshot of your InstaPay transfer.';
    return { errors, isValid: Object.keys(errors).length === 0, contact };
}
