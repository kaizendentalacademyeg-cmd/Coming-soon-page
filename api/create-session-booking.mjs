import { AI_AGENT_SESSION, validateSessionBooking } from '../ai-agent-session.mjs';
import { createScreenshotUploadUrl, saveBooking } from './_booking-storage.mjs';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const input = req.body;
    if (!input || typeof input !== 'object') return res.status(400).json({ error: 'Invalid request' });
    // Hidden field that people never see; only bots fill it.
    if (input.website) return res.status(400).json({ error: 'Invalid request' });

    const { isValid, errors, contact } = validateSessionBooking(input, input.hasScreenshot === true);
    if (!isValid) return res.status(422).json({ errors });

    let bookingId;
    try {
        ({ id: bookingId } = await saveBooking({
            course_id: AI_AGENT_SESSION.id,
            course_title: AI_AGENT_SESSION.title,
            batch_label: `${AI_AGENT_SESSION.dateLabel}, ${AI_AGENT_SESSION.timeLabel}`,
            full_name: contact.fullName,
            whatsapp: contact.whatsapp,
            email: contact.email,
            currency: AI_AGENT_SESSION.currency,
            price: AI_AGENT_SESSION.price,
            down_payment: AI_AGENT_SESSION.price
        }));
    } catch (error) {
        console.error('Session booking was not saved', error);
        return res.status(500).json({ error: 'Booking was not saved' });
    }

    // The booking is saved by now, so a storage problem must not turn it into an error.
    try {
        return res.status(201).json({ id: bookingId, uploadUrl: await createScreenshotUploadUrl(bookingId) });
    } catch (error) {
        console.error('Screenshot upload link failed', bookingId, error);
        return res.status(201).json({ id: bookingId, uploadUrl: null });
    }
}
