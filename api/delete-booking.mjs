import { deleteBooking } from './_booking-storage.mjs';
import { resolveBookingAccess } from './_staff-access.mjs';

const BOOKING_ID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const access = await resolveBookingAccess(req.headers.authorization);
        if (!access?.canDelete) {
            return res.status(403).json({ error: 'Staff access required' });
        }
        const bookingId = req.body?.id;
        if (typeof bookingId !== 'string' || !BOOKING_ID_PATTERN.test(bookingId)) {
            return res.status(400).json({ error: 'Invalid booking' });
        }
        await deleteBooking(bookingId);
        return res.status(200).json({ id: bookingId });
    } catch (error) {
        console.error('Booking was not deleted', error);
        return res.status(500).json({ error: 'Booking was not deleted' });
    }
}
