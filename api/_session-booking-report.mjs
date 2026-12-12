import { escapeHtml } from './_telegram.mjs';

// The message Dr. Shehata gets on Telegram, so he can confirm the seat on WhatsApp.
// emailSent is null when the confirmation email is not set up yet.
export function buildSessionBookingReport(booking, screenshotLink, linkDays, emailSent) {
    const sentAt = new Date(booking.created_at).toLocaleString('en-GB', {
        timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short'
    });
    const screenshot = screenshotLink
        ? `✅ <a href="${escapeHtml(screenshotLink)}">افتح صورة التحويل</a> (اللينك شغال ${linkDays} أيام، وبعدها هتلاقيها في الأدمن)`
        : '❌ مارفعش صورة';
    return [
        `🆕 <b>حجز جديد: ${escapeHtml(booking.course_title)}</b>`,
        '',
        `👤 ${escapeHtml(booking.full_name)}`,
        `💬 واتساب: https://wa.me/${escapeHtml(booking.whatsapp)}`,
        `📧 ${escapeHtml(booking.email)}${emailSent === null ? '' : emailSent ? ' (إيميل التأكيد اتبعتله ✅)' : ' (إيميل التأكيد ماتبعتش ⚠️)'}`,
        `🧾 الصورة: ${screenshot}`,
        `🕘 ${sentAt}`
    ].join('\n');
}
