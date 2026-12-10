import { validateInterest } from '../interest-validation.mjs';
import { saveBooking } from './_booking-storage.mjs';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const input = req.body;
    if (!input || typeof input !== 'object') return res.status(400).json({ error: 'Invalid request' });
    // Hidden field that people never see; only bots fill it.
    if (input.website) return res.status(400).json({ error: 'Invalid request' });

    const { isValid, errors, course, batch, contact } = validateInterest(input);
    if (!isValid) return res.status(422).json({ errors });

    try {
        const { id } = await saveBooking({
            is_interest: true,
            course_id: course.id,
            course_title: course.title,
            batch_label: batch?.label ?? null,
            full_name: contact.fullName,
            whatsapp: contact.whatsapp,
            email: contact.email
        });
        return res.status(201).json({ id });
    } catch (error) {
        console.error('Interest was not saved', error);
        return res.status(500).json({ error: 'Interest was not saved' });
    }
}
