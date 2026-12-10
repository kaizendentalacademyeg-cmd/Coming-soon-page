import { BOOKABLE_COURSES, findCourse, findModule, listOpenBatches, quoteFees } from './booking-catalog.mjs';
import { validateBooking } from './booking-validation.mjs';
import { renderFeeSummary } from './book-fee-summary.mjs';
import { loadInstapayLink, renderInstapay } from './book-instapay.mjs';
import { getScreenshot, setUpScreenshotField } from './book-screenshot-field.mjs';
import { uploadScreenshot } from './transfer-screenshot.mjs';

const ACADEMY_WHATSAPP = '201044490400';
const INPUT_NAMES = ['courseId', 'moduleId', 'batchId', 'residency', 'fullName', 'whatsapp', 'email', 'website'];

const byId = (id) => document.getElementById(id);
const form = byId('bookingForm');
const submitButton = byId('submitButton');

function createTextSpan(className, text) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    return span;
}

function createChoice(name, value, title, note) {
    const label = document.createElement('label');
    label.className = 'choice';
    const radio = document.createElement('input');
    Object.assign(radio, { type: 'radio', name, value });
    label.append(radio, createTextSpan('choice-title', title));
    if (note) label.append(createTextSpan('choice-note', note));
    return label;
}

function createCourseChoice(course) {
    const label = createChoice('courseId', course.id, course.title, `${course.doctor}, ${course.duration}`);
    label.classList.add('course-choice');
    const photo = document.createElement('img');
    Object.assign(photo, { src: course.photo, alt: '', width: 520, height: 330 });
    label.querySelector('input').after(photo);
    return label;
}

function renderCourseSteps(course) {
    byId('moduleOptions').replaceChildren(
        ...course.modules.map((module) => createChoice('moduleId', module.id, module.title, module.duration))
    );
    byId('moduleStep').hidden = course.modules.length === 1;
    if (course.modules.length === 1) form.elements.moduleId.checked = true;

    const batches = listOpenBatches(course);
    byId('batchOptions').replaceChildren(...batches.map((batch) => createChoice('batchId', batch.id, batch.label)));
    byId('batchStep').hidden = course.batches.length === 0;
    if (batches.length === 1) form.elements.batchId.checked = true;
}

function readForm() {
    return Object.fromEntries(INPUT_NAMES.map((name) => [name, form.elements[name]?.value ?? '']));
}

function renderSelection() {
    const { courseId, moduleId, batchId, residency } = readForm();
    const course = findCourse(courseId);
    const module = course && findModule(course, moduleId);
    const batch = course?.batches.find((courseBatch) => courseBatch.id === batchId);
    renderFeeSummary({ course, module, batch, quote: module && quoteFees(module, residency) });
    renderInstapay(residency);
}

function showFieldError(fieldName, message) {
    const field = form.querySelector(`[data-field="${fieldName}"]`);
    const errorText = field.querySelector('.field-error');
    errorText.textContent = message;
    errorText.hidden = !message;
    field.classList.toggle('has-error', Boolean(message));
}

function showErrors(errors) {
    form.querySelectorAll('[data-field]').forEach(({ dataset }) => {
        if (dataset.field !== 'screenshot') showFieldError(dataset.field, errors[dataset.field] ?? '');
    });
    const firstInvalidField = form.querySelector('[data-field].has-error:not([data-field="screenshot"])');
    firstInvalidField?.querySelector('input')?.focus({ preventScroll: true });
    firstInvalidField?.scrollIntoView({ block: 'center' });
}

function showFormError(message) {
    byId('formError').textContent = message;
    byId('formError').hidden = !message;
}

function setSending(isSending) {
    submitButton.disabled = isSending;
    submitButton.textContent = isSending ? 'Sending...' : 'Send my booking';
}

async function saveBooking(input, hasScreenshot) {
    const response = await fetch('/api/create-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, hasScreenshot })
    });
    if (!response.ok) throw new Error(`Booking failed: ${response.status}`);
    return response.json();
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

function describeScreenshotResult(screenshot, isUploaded) {
    if (!screenshot) return 'We will contact you on WhatsApp with the payment details to reserve your seat.';
    if (isUploaded) return 'Your transfer screenshot is with us. We will check it and confirm your seat on WhatsApp.';
    return 'Your details are saved, but the screenshot did not upload. Please send it to us on WhatsApp.';
}

function showDone({ course, module, contact }, screenshot, isUploaded) {
    const title = course.modules.length > 1 ? `${course.title}, ${module.title}` : course.title;
    byId('doneSummary').textContent = `${contact.fullName}, you asked to book ${title}.`;
    byId('doneScreenshot').textContent = describeScreenshotResult(screenshot, isUploaded);
    const message = encodeURIComponent(`Hello, I just booked ${title} on the website.`);
    byId('doneWhatsapp').href = `https://wa.me/${ACADEMY_WHATSAPP}?text=${message}`;
    form.hidden = true;
    document.querySelector('.booking-header').hidden = true;
    byId('bookingDone').hidden = false;
    byId('bookingDone').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
}

async function submitBooking(event) {
    event.preventDefault();
    showFormError('');
    const input = readForm();
    const booking = validateBooking(input);
    showErrors(booking.errors);
    if (!booking.isValid) return;

    setSending(true);
    try {
        const screenshot = await getScreenshot();
        const { uploadUrl } = await saveBooking(input, Boolean(screenshot));
        const isUploaded = Boolean(screenshot) && (await tryUploadScreenshot(uploadUrl, screenshot));
        window.fbq?.('track', 'Lead', { content_name: booking.course.title });
        showDone(booking, screenshot, isUploaded);
    } catch (error) {
        console.error(error);
        showFormError('Your booking was not sent. Check your connection and try again, or message us on WhatsApp.');
    } finally {
        setSending(false);
    }
}

function handleChange({ target }) {
    if (target.name === 'courseId') renderCourseSteps(findCourse(target.value));
    const field = target.closest('[data-field]');
    if (field && field.dataset.field !== 'screenshot') showFieldError(field.dataset.field, '');
    renderSelection();
}

function preselectCourse() {
    const course = findCourse(new URLSearchParams(window.location.search).get('c'));
    if (!course) return;
    form.querySelector(`[name="courseId"][value="${course.id}"]`).checked = true;
    renderCourseSteps(course);
}

byId('courseOptions').append(...BOOKABLE_COURSES.map(createCourseChoice));
preselectCourse();
renderSelection();
setUpScreenshotField((message) => showFieldError('screenshot', message));
form.addEventListener('change', handleChange);
form.addEventListener('submit', submitBooking);
loadInstapayLink().then(renderSelection).catch(console.error);
