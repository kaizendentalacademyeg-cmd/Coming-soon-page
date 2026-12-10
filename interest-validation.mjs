import { listOpenBatches } from './booking-catalog.mjs';
import { validateContact } from './booking-validation.mjs';
import { findInterestCourse } from './interest-catalog.mjs';

export function validateInterest(input) {
    const errors = {};
    const contact = validateContact(input, errors);
    const course = findInterestCourse(input.courseId);
    if (!course) errors.courseId = 'Please choose a course.';

    const openBatches = course ? listOpenBatches(course) : [];
    const batch = openBatches.find((openBatch) => openBatch.id === input.batchId);
    if (openBatches.length > 0 && !batch) errors.batchId = 'Please choose a date.';
    return { errors, isValid: Object.keys(errors).length === 0, course, batch, contact };
}
