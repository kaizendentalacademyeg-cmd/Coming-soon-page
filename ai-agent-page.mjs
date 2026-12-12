import { AI_AGENT_SESSION, formatSessionFee, validateSessionBooking } from './ai-agent-session.mjs';
import { createFormErrors } from './book-form-errors.mjs';
import { getScreenshot, setUpScreenshotField } from './book-screenshot-field.mjs';
import { uploadScreenshot } from './transfer-screenshot.mjs';

const ACADEMY_WHATSAPP = '201044490400';
const INPUT_NAMES = ['fullName', 'whatsapp', 'email', 'website'];

const byId = (id) => document.getElementById(id);
const form = byId('sessionForm');
const submitButton = byId('submitButton');
const { showFieldError, showErrors } = createFormErrors(form);

function renderSession() {
    byId('sessionFee').textContent = formatSessionFee();
    byId('payFee').textContent = formatSessionFee();
    byId('instapayLink').href = AI_AGENT_SESSION.instapayLink;
}

function readForm() {
    return Object.fromEntries(INPUT_NAMES.map((name) => [name, form.elements[name]?.value ?? '']));
}

function setSending(isSending) {
    submitButton.disabled = isSending;
    submitButton.textContent = isSending ? 'Sending...' : 'Book my seat';
}

async function saveSessionBooking(input) {
    const response = await fetch('/api/create-session-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, hasScreenshot: true })
    });
    if (!response.ok) throw new Error(`Session booking failed: ${response.status}`);
    return response.json();
}

// The booking is already saved, so a failed report must not reach the visitor.
function reportBooking(bookingId) {
    fetch('/api/notify-session-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: bookingId }),
        keepalive: true
    }).catch(console.error);
}

async function tryUploadScreenshot(uploadUrl, screenshot) {
    if (!uploadUrl) return false;
    try {
        await uploadScreenshot(uploadUrl, screenshot);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

function showDone(contact, isUploaded) {
    byId('doneSummary').textContent = `${contact.fullName}, your seat request for ${AI_AGENT_SESSION.title} is with us.`;
    byId('doneScreenshot').textContent = isUploaded
        ? 'We will check your transfer and confirm your seat on WhatsApp.'
        : 'Your details are saved, but the screenshot did not upload. Please send it to us on WhatsApp.';
    const message = encodeURIComponent(`Hello, I just booked ${AI_AGENT_SESSION.title} on the website.`);
    byId('doneWhatsapp').href = `https://wa.me/${ACADEMY_WHATSAPP}?text=${message}`;
    form.hidden = true;
    document.querySelector('.booking-header').hidden = true;
    byId('bookingDone').hidden = false;
    byId('bookingDone').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
}

async function submitSessionBooking(event) {
    event.preventDefault();
    byId('formError').hidden = true;
    const input = readForm();
    const screenshot = await getScreenshot();
    const booking = validateSessionBooking(input, Boolean(screenshot));
    showErrors(booking.errors);
    showFieldError('screenshot', booking.errors.screenshot ?? '');
    if (!booking.isValid) return;

    setSending(true);
    try {
        const { id, uploadUrl } = await saveSessionBooking(input);
        const isUploaded = await tryUploadScreenshot(uploadUrl, screenshot);
        reportBooking(id);
        window.fbq?.('track', 'Lead', { content_name: AI_AGENT_SESSION.title });
        showDone(booking.contact, isUploaded);
    } catch (error) {
        console.error(error);
        byId('formError').hidden = false;
    } finally {
        setSending(false);
    }
}

renderSession();
setUpScreenshotField((message) => showFieldError('screenshot', message));
byId('screenshotInput').addEventListener('change', () => showFieldError('screenshot', ''));
form.addEventListener('submit', submitSessionBooking);
