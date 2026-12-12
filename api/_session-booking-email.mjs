import { AI_AGENT_SESSION } from '../ai-agent-session.mjs';
import { escapeHtml } from './_telegram.mjs';

const SITE = 'https://www.kaizendental.academy';
const WHATSAPP_LINK = 'https://wa.me/201044490400';
// 9:00 to 11:00 PM Cairo (UTC+2 in December).
const CALENDAR_LINK = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(AI_AGENT_SESSION.title)}`
    + '&dates=20261218T190000Z/20261218T210000Z'
    + `&details=${encodeURIComponent(`Live online session with ${AI_AGENT_SESSION.speaker}. The joining link comes on WhatsApp before the session.`)}`;

const GOLD = '#e7af20';
const FONT = "font-family:'Segoe UI',Helvetica,Arial,sans-serif;";

function detailRow(label, value, isLast) {
    const border = isLast ? '' : 'border-bottom:1px solid #2f2a24;';
    return `<tr>
<td style="${FONT}padding:12px 0;${border}font-size:14px;color:#9a9086;">${label}</td>
<td align="right" style="${FONT}padding:12px 0;${border}font-size:14px;font-weight:600;color:#ffffff;">${value}</td>
</tr>`;
}

function button(href, text, isPrimary) {
    const style = isPrimary
        ? `background:${GOLD};color:#1a1612;border:1px solid ${GOLD};`
        : `background:transparent;color:${GOLD};border:1px solid ${GOLD};`;
    return `<a href="${href}" target="_blank" style="${FONT}${style}display:inline-block;margin:0 8px 10px 0;padding:13px 24px;white-space:nowrap;border-radius:999px;font-size:15px;font-weight:700;text-decoration:none;">${text}</a>`;
}

// Sent right after a booking: the seat is requested, not yet confirmed.
export function buildSessionBookingEmail(booking) {
    const firstName = escapeHtml(booking.full_name.trim().split(/\s+/)[0]);
    const s = AI_AGENT_SESSION;
    const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${s.title}</title></head>
<body style="margin:0;padding:0;background:#120f0c;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#120f0c" style="background:#120f0c;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

<tr><td align="center" style="padding:0 0 24px;">
<img src="${SITE}/logo.png" width="120" alt="Kaizen Dental Academy" style="display:block;width:120px;height:auto;border:0;">
</td></tr>

<tr><td bgcolor="#1c1814" style="background:#1c1814;border:1px solid #3a3027;border-radius:20px;padding:36px 32px;">
<p style="${FONT}margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${GOLD};">Booking received</p>
<h1 style="${FONT}margin:0 0 16px;font-size:26px;line-height:1.3;font-weight:800;color:#ffffff;">Thanks, ${firstName}!</h1>
<p style="${FONT}margin:0 0 28px;font-size:15px;line-height:1.7;color:#cfc6bc;">We got your booking and are checking your InstaPay transfer now. Once it is confirmed, we will message you on WhatsApp at <span style="color:#ffffff;font-weight:600;">+${escapeHtml(booking.whatsapp)}</span>, and the joining link will come there before the session.</p>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
<tr><td colspan="2" style="${FONT}padding:0 0 6px;font-size:18px;font-weight:800;color:#ffffff;">${s.title}</td></tr>
${detailRow('Date', s.dateLabel)}
${detailRow('Time', s.timeLabel)}
${detailRow('Length', s.duration)}
${detailRow('Where', `${s.format}, link on WhatsApp`)}
${detailRow('Speaker', s.speaker, true)}
</table>

<div>${button(CALENDAR_LINK, 'Add to calendar', true)}${button(WHATSAPP_LINK, 'Questions? WhatsApp', false)}</div>

<p dir="rtl" style="${FONT}margin:22px 0 0;padding-top:22px;border-top:1px solid #2f2a24;font-size:15px;line-height:1.8;color:#cfc6bc;text-align:right;">وصلنا حجزك، وبنراجع التحويل دلوقتي. هنأكدلك على الواتساب، ولينك السيشن هيوصلك هناك قبل الميعاد.</p>
</td></tr>

<tr><td align="center" style="${FONT}padding:24px 0 0;font-size:12px;line-height:1.7;color:#7d746b;">
Kaizen Dental Academy &middot; 4th Al Selhdar St, Heliopolis, Cairo<br>
<a href="${SITE}" target="_blank" style="color:#7d746b;">kaizendental.academy</a>
</td></tr>

</table>
</td></tr>
</table>
</body></html>`;
    return { subject: `Booking received: ${s.title}, ${s.dateLabel}`, html };
}
