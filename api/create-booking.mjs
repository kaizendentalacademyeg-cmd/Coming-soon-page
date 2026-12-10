import { validateBooking } from '../booking-validation.mjs';
import { createScreenshotUploadUrl, saveBooking } from './_booking-storage.mjs';

function toBookingDetails({ course, module, batch, quote, contact }, residency) {
    return {
        course_id: course.id,
        course_title: course.title,
        module_title: course.modules.length > 1 ? module.title : null,
        batch_label: batch?.label ?? null,
        residency,
        full_name: contact.fullName,
        whatsapp: contact.whatsapp,
        email: contact.email,
        currency: quote.currency,
        price: quote.price,
        down_payment: quote.downPayment,
        is_first_mile_offer: quote.isFirstMileOffer
    };
}

// The booking is already saved here, so a storage problem must not turn it into an error.
async function tryCreateUploadUrl(bookingId) {
    try {
        return await createScreenshotUploadUrl(bookingId);
    } catch (error) {
        console.error('Screenshot upload link failed', bookingId, error);
        return null;
    }
}

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const input = req.body;
    if (!input || typeof input !== 'object') return res.status(400).json({ error: 'Invalid request' });
    // Hidden field that people never see; only bots fill it.
    if (input.website) return res.status(400).json({ error: 'Invalid request' });

    const booking = validateBooking(input);
    if (!booking.isValid) return res.status(422).json({ errors: booking.errors });

    try {
        const { id } = await saveBooking(toBookingDetails(booking, input.residency));
        const uploadUrl = input.hasScreenshot === true ? await tryCreateUploadUrl(id) : null;
        return res.status(201).json({ id, uploadUrl });
    } catch (error) {
        console.error('Booking was not saved', error);
        return res.status(500).json({ error: 'Booking was not saved' });
    }
}
