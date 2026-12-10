import { listOpenBatches } from './booking-catalog.mjs';
import { createFormErrors } from './book-form-errors.mjs';
import { findInterestCourse } from './interest-catalog.mjs';
import { validateInterest } from './interest-validation.mjs';

const byId = (id) => document.getElementById(id);
const form = byId('interestForm');
const submitButton = byId('submitButton');
const { showErrors } = createFormErrors(form);

function createBatchChoice(batch) {
    const label = document.createElement('label');
    label.className = 'choice';
    const radio = document.createElement('input');
    Object.assign(radio, { type: 'radio', name: 'batchId', value: batch.id });
    const title = document.createElement('span');
    title.className = 'choice-title';
    title.textContent = batch.label;
    label.append(radio, title);
    return label;
}

function renderCourse(course) {
    const batches = listOpenBatches(course);
    const onlyBatch = batches.length === 1 ? batches[0] : null;
    byId('courseTitle').textContent = course.title;
    byId('courseSubtitle').textContent = course.subtitle ?? '';
    byId('courseSubtitle').hidden = !course.subtitle;
    byId('courseDoctor').textContent = course.doctor;
    byId('courseDetail').textContent = [course.duration, onlyBatch?.label].filter(Boolean).join(', ');

    byId('batchOptions').replaceChildren(...batches.map(createBatchChoice));
    byId('batchStep').hidden = batches.length < 2;
    if (onlyBatch) form.elements.batchId.checked = true;
}

function readForm(course) {
    const readValue = (name) => form.elements[name]?.value ?? '';
    return {
        courseId: course.id,
        batchId: readValue('batchId'),
        fullName: readValue('fullName'),
        whatsapp: readValue('whatsapp'),
        email: readValue('email'),
        website: readValue('website')
    };
}

async function saveInterest(input) {
    const response = await fetch('/api/create-interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
    });
    if (!response.ok) throw new Error(`Interest failed: ${response.status}`);
}

function setSending(isSending) {
    submitButton.disabled = isSending;
    submitButton.textContent = isSending ? 'Sending...' : 'Register my interest';
}

function showDone({ course, contact }) {
    byId('doneSummary').textContent =
        `${contact.fullName}, we will contact you on WhatsApp as soon as booking opens for ${course.title}.`;
    form.hidden = true;
    document.querySelector('.booking-header').hidden = true;
    byId('interestDone').hidden = false;
    byId('interestDone').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
}

async function submitInterest(event, course) {
    event.preventDefault();
    byId('formError').hidden = true;
    const input = readForm(course);
    const interest = validateInterest(input);
    showErrors(interest.errors);
    if (!interest.isValid) return;

    setSending(true);
    try {
        await saveInterest(input);
        window.fbq?.('track', 'Lead', { content_name: course.title });
        showDone(interest);
    } catch (error) {
        console.error(error);
        byId('formError').hidden = false;
    } finally {
        setSending(false);
    }
}

function startPage(course) {
    renderCourse(course);
    form.addEventListener('submit', (event) => submitInterest(event, course));
}

const requestedCourse = findInterestCourse(new URLSearchParams(window.location.search).get('c'));
if (requestedCourse) startPage(requestedCourse);
else window.location.replace('/book');
