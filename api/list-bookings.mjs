import { listBookings } from './_booking-storage.mjs';
import { canViewBookings } from './_staff-access.mjs';

export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    res.setHeader('Cache-Control', 'no-store');

    try {
        if (!(await canViewBookings(req.headers.authorization))) {
            return res.status(403).json({ error: 'Staff access required' });
        }
        return res.status(200).json({ bookings: await listBookings() });
    } catch (error) {
        console.error('Bookings could not be loaded', error);
        return res.status(500).json({ error: 'Bookings could not be loaded' });
    }
}
