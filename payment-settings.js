// Paymob is not set up yet, so the whole site takes InstaPay even when Admin > Payments says Paymob.
// Set this to true once Paymob works; the admin switch then decides again.
const IS_PAYMOB_READY = false;
// Used while the InstaPay link in Admin > Payments is empty.
const DEFAULT_INSTAPAY_LINK = 'https://ipn.eg/S/kaizen_mg/instapay/3R5aPG';

function resolvePaymentSettings({ payment_method: savedMethod, instapay_link: savedLink }) {
    const link = typeof savedLink === 'string' ? savedLink.replace(/^"|"$/g, '').trim() : '';
    return {
        paymentMethod: IS_PAYMOB_READY && savedMethod === 'paymob' ? 'paymob' : 'instapay',
        instapayLink: link.startsWith('https://ipn.eg/') ? link : DEFAULT_INSTAPAY_LINK
    };
}
