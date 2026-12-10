import { createHash } from 'node:crypto';

// Instructors who follow their own courses on /bookings without any admin access.
// This repository is public, so emails are kept as SHA-256 of the lowercase address.
const BOOKING_VIEWERS = [
    {
        // Dr. Moheb Nady, who also follows Dr. Hadida's courses
        emailHash: '22677e8382c00b8b4be061a796d438098ce038b8e508170b4ae947aa96f1ddc3',
        courseIds: ['resto', 'moheb', 'hadida', 'veneers', 'ctrlp', 'biobasing']
    }
];

export function findViewerCourseIds(user) {
    // Without this check anyone could sign up with an instructor's address and read the bookings.
    if (!user.email || !user.email_confirmed_at) return null;
    const emailHash = createHash('sha256').update(user.email.toLowerCase()).digest('hex');
    return BOOKING_VIEWERS.find((viewer) => viewer.emailHash === emailHash)?.courseIds ?? null;
}
