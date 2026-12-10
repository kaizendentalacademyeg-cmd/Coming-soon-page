(function () {
    'use strict';

    const byId = (id) => document.getElementById(id);

    function createElement(tagName, className, text) {
        const element = document.createElement(tagName);
        element.className = className;
        element.textContent = text;
        return element;
    }

    function createLink(href, className, text) {
        const link = createElement('a', className, text);
        Object.assign(link, { href, target: '_blank', rel: 'noopener noreferrer' });
        return link;
    }

    function describeFees(booking) {
        if (booking.is_interest) return 'Interest only, booking is not open';
        const formatFee = (amount) => `${amount.toLocaleString('en-US')} ${booking.currency}`;
        return `${formatFee(booking.price)}, down payment ${formatFee(booking.down_payment)}`;
    }

    function createBookingItem(booking) {
        const item = createElement('li', 'booking-item', '');
        const course = [booking.course_title, booking.module_title, booking.batch_label].filter(Boolean).join(', ');
        const sentAt = new Date(booking.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
        const actions = createElement('div', 'booking-actions', '');
        actions.append(createLink(`https://wa.me/${booking.whatsapp}`, 'booking-action', 'WhatsApp'));
        if (booking.screenshot_url) {
            actions.append(createLink(booking.screenshot_url, 'booking-action', 'Transfer screenshot'));
        } else if (!booking.is_interest) {
            actions.append(createElement('span', 'booking-note', 'No screenshot'));
        }
        item.append(
            createElement('h2', '', booking.full_name),
            createElement('p', 'booking-course', course),
            createElement('p', 'booking-note', describeFees(booking)),
            createElement('p', 'booking-note', `+${booking.whatsapp}, ${booking.email}`),
            createElement('p', 'booking-note', sentAt),
            actions
        );
        return item;
    }

    function showView(viewId) {
        ['signInView', 'noAccessView', 'listView'].forEach((id) => {
            byId(id).hidden = id !== viewId;
        });
    }

    function showStatus(message) {
        byId('listStatus').textContent = message;
    }

    function renderBookings(bookings) {
        byId('bookingList').replaceChildren(...bookings.map(createBookingItem));
        showStatus(bookings.length === 0 ? 'No bookings yet.' : `${bookings.length} in total, newest first.`);
    }

    async function loadBookings() {
        const session = await KaizenAuth.getSession();
        if (!session?.access_token) {
            showView('signInView');
            return;
        }
        showView('listView');
        showStatus('Loading...');
        try {
            const response = await fetch('/api/list-bookings', {
                headers: { Authorization: `Bearer ${session.access_token}` }
            });
            if (response.status === 403) {
                showView('noAccessView');
                return;
            }
            if (!response.ok) throw new Error(`Bookings failed to load: ${response.status}`);
            renderBookings((await response.json()).bookings);
        } catch (error) {
            console.error(error);
            showStatus('Bookings could not be loaded. Check your connection and press Refresh.');
        }
    }

    async function signIn(event) {
        event.preventDefault();
        const { email, password } = event.target.elements;
        byId('signInButton').disabled = true;
        byId('signInError').hidden = true;
        try {
            const session = await KaizenAuth.signIn(email.value.trim(), password.value);
            if (!session.access_token) throw new Error(session.msg || 'Sign in failed');
            password.value = '';
            await loadBookings();
        } catch (error) {
            await KaizenAuth._clearSession();
            byId('signInError').textContent = `${error.message}. If you just created the account, confirm it from your email first.`;
            byId('signInError').hidden = false;
        } finally {
            byId('signInButton').disabled = false;
        }
    }

    byId('signInForm').addEventListener('submit', signIn);
    byId('googleButton').addEventListener('click', () => KaizenAuth.signInWithGoogle(window.location.href));
    byId('refreshButton').addEventListener('click', loadBookings);
    document.querySelectorAll('.sign-out').forEach((button) => {
        button.addEventListener('click', () => KaizenAuth.signOut());
    });
    loadBookings();
})();
