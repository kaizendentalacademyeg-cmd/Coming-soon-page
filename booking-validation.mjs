import { findCourse, findModule, listOpenBatches, quoteFees } from './booking-catalog.mjs';

const RESIDENCIES = ['egyptian', 'nonEgyptian'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EGYPTIAN_MOBILE_PATTERN = /^01[0125]\d{8}$/;
const INTERNATIONAL_NUMBER_PATTERN = /^[1-9]\d{7,14}$/;

const readText = (value) => (typeof value === 'string' ? value.trim() : '');

// Phones with an Arabic keyboard type ٠-٩, which \d does not match.
function convertArabicDigits(text) {
    return text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

// Returns the number the way wa.me expects it (country code, digits only), or null.
export function normalizeWhatsappNumber(input) {
    const digits = convertArabicDigits(readText(input)).replace(/[\s().-]/g, '').replace(/^(\+|00)/, '');
    if (EGYPTIAN_MOBILE_PATTERN.test(digits)) return `2${digits}`;
    return INTERNATIONAL_NUMBER_PATTERN.test(digits) ? digits : null;
}

function validateSelection(input, errors) {
    if (!RESIDENCIES.includes(input.residency)) errors.residency = 'Please choose Egyptian or Non-Egyptian.';
    const course = findCourse(input.courseId);
    if (!course) {
        errors.courseId = 'Please choose a course.';
        return {};
    }
    const module = findModule(course, input.moduleId);
    if (!module) errors.moduleId = 'Please choose a module.';

    const batch = listOpenBatches(course).find((openBatch) => openBatch.id === input.batchId);
    if (course.batches.length > 0 && !batch) errors.batchId = 'Please choose a date.';

    const quote = module ? quoteFees(module, input.residency) : null;
    return { course, module, batch, quote };
}

export function validateContact(input, errors) {
    const fullName = readText(input.fullName);
    const email = readText(input.email).toLowerCase();
    const whatsapp = normalizeWhatsappNumber(input.whatsapp);

    if (fullName.length < 3 || fullName.length > 120) errors.fullName = 'Please write your full name.';
    if (!whatsapp) errors.whatsapp = 'Please check your WhatsApp number.';
    if (!EMAIL_PATTERN.test(email) || email.length > 200) errors.email = 'Please check your email address.';
    return { fullName, email, whatsapp };
}

export function validateBooking(input) {
    const errors = {};
    const selection = validateSelection(input, errors);
    const contact = validateContact(input, errors);
    return { errors, isValid: Object.keys(errors).length === 0, ...selection, contact };
}
