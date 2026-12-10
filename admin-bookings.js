(function () {
    'use strict';

    const COLUMN_COUNT = 6;
    const tableBody = document.getElementById('bookingsTableBody');

    function createCell(...lines) {
        const cell = document.createElement('td');
        lines.filter(Boolean).forEach((line) => {
            const row = document.createElement('div');
            row.append(line);
            cell.append(row);
        });
        return cell;
    }

    function createLink(href, text) {
        const link = document.createElement('a');
        Object.assign(link, { href, textContent: text, target: '_blank', rel: 'noopener noreferrer' });
        link.style.color = '#e7af20';
        return link;
    }

    function showTableMessage(message) {
        const cell = createCell(message);
        cell.colSpan = COLUMN_COUNT;
        const row = document.createElement('tr');
        row.append(cell);
        tableBody.replaceChildren(row);
    }

    function createBookingRow(booking) {
        const formatFee = (amount) => `${amount.toLocaleString('en-US')} ${booking.currency}`;
        const row = document.createElement('tr');
        row.append(
            createCell(booking.full_name, booking.email),
            createCell(createLink(`https://wa.me/${booking.whatsapp}`, `+${booking.whatsapp}`)),
            createCell(booking.course_title, booking.module_title, booking.batch_label),
            createCell(formatFee(booking.price), `Down payment ${formatFee(booking.down_payment)}`),
            createCell(booking.screenshot_url ? createLink(booking.screenshot_url, 'Open') : 'None'),
            createCell(new Date(booking.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }))
        );
        return row;
    }

    async function fetchBookings() {
        const session = await KaizenAuth.getSession();
        const response = await fetch('/api/list-bookings', {
            headers: { Authorization: `Bearer ${session?.access_token ?? ''}` }
        });
        if (!response.ok) throw new Error(`Bookings failed to load: ${response.status}`);
        return (await response.json()).bookings;
    }

    async function loadBookings() {
        showTableMessage('Loading...');
        try {
            const bookings = await fetchBookings();
            if (bookings.length === 0) showTableMessage('No bookings yet');
            else tableBody.replaceChildren(...bookings.map(createBookingRow));
        } catch (error) {
            console.error(error);
            showTableMessage('Bookings could not be loaded. Sign in again, then press Refresh.');
        }
    }

    document.querySelector('[data-panel="bookings"]').addEventListener('click', loadBookings);
    document.getElementById('refreshBookingsBtn').addEventListener('click', loadBookings);
})();
