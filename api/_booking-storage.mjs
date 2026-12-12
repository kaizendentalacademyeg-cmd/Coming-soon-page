import { randomUUID } from 'node:crypto';
import { requestSupabase } from './_supabase-request.mjs';

// Private bucket: visitors cannot list or open anything in it, only the server key can.
const BUCKET = 'course-bookings';
const DETAILS_FOLDER = 'details';
const SCREENSHOT_LINK_SECONDS = 60 * 60;
const MAX_LISTED_BOOKINGS = 300;

const detailsPath = (bookingId) => `${DETAILS_FOLDER}/${bookingId}.json`;
const screenshotPath = (bookingId) => `screenshots/${bookingId}.jpg`;

function createBucket() {
    return requestSupabase('/storage/v1/bucket', {
        method: 'POST',
        body: {
            id: BUCKET,
            name: BUCKET,
            public: false,
            file_size_limit: 5 * 1024 * 1024,
            allowed_mime_types: ['application/json', 'image/jpeg']
        }
    });
}

function uploadDetails(booking) {
    return requestSupabase(`/storage/v1/object/${BUCKET}/${detailsPath(booking.id)}`, { method: 'POST', body: booking });
}

export async function saveBooking(details) {
    const booking = { id: randomUUID(), created_at: new Date().toISOString(), ...details };
    try {
        await uploadDetails(booking);
    } catch (error) {
        if (!error.message.includes('Bucket not found')) throw error;
        await createBucket();
        await uploadDetails(booking);
    }
    return booking;
}

// The link accepts one upload to this booking's own path and cannot read anything back.
export async function createScreenshotUploadUrl(bookingId) {
    const { url } = await requestSupabase(`/storage/v1/object/upload/sign/${BUCKET}/${screenshotPath(bookingId)}`, {
        method: 'POST',
        body: {}
    });
    return `${process.env.SUPABASE_URL}/storage/v1${url}`;
}

// Pass null to list every course.
export async function listBookings(courseIds) {
    const files = await requestSupabase(`/storage/v1/object/list/${BUCKET}`, {
        method: 'POST',
        body: {
            prefix: DETAILS_FOLDER,
            limit: MAX_LISTED_BOOKINGS,
            sortBy: { column: 'created_at', order: 'desc' }
        }
    });
    const allBookings = await Promise.all(
        files.map((file) => requestSupabase(`/storage/v1/object/${BUCKET}/${DETAILS_FOLDER}/${file.name}`))
    );
    const bookings = courseIds ? allBookings.filter((booking) => courseIds.includes(booking.course_id)) : allBookings;
    const screenshotUrls = await signScreenshotUrls(bookings);
    return bookings.map((booking) => ({
        ...booking,
        screenshot_url: screenshotUrls.get(screenshotPath(booking.id)) ?? null
    }));
}

async function signScreenshotUrls(bookings) {
    if (bookings.length === 0) return new Map();
    const signedItems = await requestSupabase(`/storage/v1/object/sign/${BUCKET}`, {
        method: 'POST',
        body: { expiresIn: SCREENSHOT_LINK_SECONDS, paths: bookings.map((booking) => screenshotPath(booking.id)) }
    });
    // Bookings without a screenshot come back with no signedURL.
    return new Map(
        signedItems
            .filter((item) => item.signedURL)
            .map((item) => [item.path, `${process.env.SUPABASE_URL}/storage/v1${item.signedURL}`])
    );
}

export function readBooking(bookingId) {
    return requestSupabase(`/storage/v1/object/${BUCKET}/${detailsPath(bookingId)}`);
}

export function updateBooking(booking) {
    return requestSupabase(`/storage/v1/object/${BUCKET}/${detailsPath(booking.id)}`, {
        method: 'POST',
        body: booking,
        headers: { 'x-upsert': 'true' }
    });
}

// Returns null when the booking has no screenshot.
export async function createScreenshotLink(bookingId, seconds) {
    const [item] = await requestSupabase(`/storage/v1/object/sign/${BUCKET}`, {
        method: 'POST',
        body: { expiresIn: seconds, paths: [screenshotPath(bookingId)] }
    });
    return item?.signedURL ? `${process.env.SUPABASE_URL}/storage/v1${item.signedURL}` : null;
}

export function deleteBooking(bookingId) {
    return requestSupabase(`/storage/v1/object/${BUCKET}`, {
        method: 'DELETE',
        body: { prefixes: [detailsPath(bookingId), screenshotPath(bookingId)] }
    });
}
