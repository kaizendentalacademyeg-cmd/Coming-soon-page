import { AI_AGENT_SESSION } from '../ai-agent-session.mjs';
import { createScreenshotLink, readBooking, updateBooking } from './_booking-storage.mjs';
import { buildSessionBookingReport } from './_session-booking-report.mjs';
import { isTelegramConfigured, sendTelegramMessage } from './_telegram.mjs';

const BOOKING_ID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const SCREENSHOT_LINK_DAYS = 7;

// Called by the page after the screenshot upload, so the report can say whether it arrived.
// Each booking is reported once, whoever calls this and however often.
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const bookingId = req.body?.id;
    if (typeof bookingId !== 'string' || !BOOKING_ID_PATTERN.test(bookingId)) {
        return res.status(400).json({ error: 'Invalid booking' });
    }
    if (!isTelegramConfigured()) return res.status(200).json({ sent: false });

    try {
        const booking = await readBooking(bookingId);
        if (booking.course_id !== AI_AGENT_SESSION.id || booking.reported_at) return res.status(200).json({ sent: false });

        const screenshotLink = await createScreenshotLink(bookingId, SCREENSHOT_LINK_DAYS * 24 * 60 * 60);
        await sendTelegramMessage(buildSessionBookingReport(booking, screenshotLink, SCREENSHOT_LINK_DAYS));
        await updateBooking({ ...booking, reported_at: new Date().toISOString() });
        return res.status(200).json({ sent: true });
    } catch (error) {
        console.error('Session booking report failed', bookingId, error);
        return res.status(500).json({ error: 'Report failed' });
    }
}
