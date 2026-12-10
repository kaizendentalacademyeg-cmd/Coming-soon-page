(function () {
    'use strict';

    const COLUMN_COUNT = 7;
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

    function createDeleteButton(booking) {
        const button = document.createElement('button');
        Object.assign(button, { type: 'button', className: 'btn btn-secondary btn-sm', textContent: 'Delete' });
        button.addEventListener('click', () => confirmAndDelete(booking));
        return button;
    }

    async function confirmAndDelete(booking) {
        if (!window.confirm(`Delete the booking of ${booking.full_name} and its screenshot? This cannot be undone.`)) return;
        try {
            await requestAsStaff('/api/delete-booking', { method: 'POST', body: JSON.stringify({ id: booking.id }) });
            await loadBookings();
        } catch (error) {
            console.error(error);
            window.alert('The booking was not deleted. Please try again.');
        }
    }

    function describeFees(booking) {
        if (booking.is_interest) return ['Interest'];
        const formatFee = (amount) => `${amount.toLocaleString('en-US')} ${booking.currency}`;
        return [formatFee(booking.price), `Down payment ${formatFee(booking.down_payment)}`];
    }

    function createBookingRow(booking) {
        const row = document.createElement('tr');
        row.append(
            createCell(booking.full_name, booking.email),
            createCell(createLink(`https://wa.me/${booking.whatsapp}`, `+${booking.whatsapp}`)),
            createCell(booking.course_title, booking.module_title, booking.batch_label),
            createCell(...describeFees(booking)),
            createCell(booking.screenshot_url ? createLink(booking.screenshot_url, 'Open') : 'None'),
            createCell(new Date(booking.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })),
            createCell(createDeleteButton(booking))
        );
        return row;
    }

    async function requestAsStaff(path, options = {}) {
        const session = await KaizenAuth.getSession();
        const response = await fetch(path, {
            ...options,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token ?? ''}` }
        });
        if (!response.ok) throw new Error(`${path} failed: ${response.status}`);
        return response.json();
    }

    async function loadBookings() {
        showTableMessage('Loading...');
        try {
            const { bookings } = await requestAsStaff('/api/list-bookings');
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
