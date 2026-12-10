import { requestSupabase } from './_supabase-request.mjs';

const SCREENSHOT_BUCKET = 'transfer-screenshots';
const SCREENSHOT_LINK_SECONDS = 60 * 60;
const MAX_LISTED_BOOKINGS = 500;

const screenshotPath = (bookingId) => `${bookingId}.jpg`;

export async function insertBooking(booking) {
    const [savedBooking] = await requestSupabase('/rest/v1/course_bookings', {
        method: 'POST',
        body: booking,
        headers: { Prefer: 'return=representation' }
    });
    return savedBooking;
}

// The link accepts one upload to this booking's own path and cannot read anything back.
export async function createScreenshotUploadUrl(bookingId) {
    const { url } = await requestSupabase(
        `/storage/v1/object/upload/sign/${SCREENSHOT_BUCKET}/${screenshotPath(bookingId)}`,
        { method: 'POST', body: {} }
    );
    return `${process.env.SUPABASE_URL}/storage/v1${url}`;
}

export async function listBookings() {
    const bookings = await requestSupabase(
        `/rest/v1/course_bookings?select=*&order=created_at.desc&limit=${MAX_LISTED_BOOKINGS}`
    );
    const screenshotUrls = await signScreenshotUrls(bookings);
    return bookings.map((booking) => ({
        ...booking,
        screenshot_url: screenshotUrls.get(screenshotPath(booking.id)) ?? null
    }));
}

async function signScreenshotUrls(bookings) {
    if (bookings.length === 0) return new Map();
    const signedItems = await requestSupabase(`/storage/v1/object/sign/${SCREENSHOT_BUCKET}`, {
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
