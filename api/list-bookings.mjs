import { listBookings } from './_booking-storage.mjs';
import { resolveBookingAccess } from './_staff-access.mjs';

export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    res.setHeader('Cache-Control', 'no-store');

    try {
        const access = await resolveBookingAccess(req.headers.authorization);
        if (!access) return res.status(403).json({ error: 'Staff access required' });
        return res.status(200).json({ bookings: await listBookings(access.courseIds) });
    } catch (error) {
        console.error('Bookings could not be loaded', error);
        return res.status(500).json({ error: 'Bookings could not be loaded' });
    }
}
