const byId = (id) => document.getElementById(id);

const formatMoney = (amount, currency) => `${amount.toLocaleString('en-US')} ${currency}`;

function showAmount(amount, currency) {
    const unit = document.createElement('span');
    unit.textContent = currency;
    byId('summaryAmount').replaceChildren(`${amount.toLocaleString('en-US')} `, unit);
}

export function renderFeeSummary({ course, module, batch, quote }) {
    const hasQuote = Boolean(quote);
    byId('summaryEmpty').hidden = hasQuote;
    byId('summaryFees').hidden = !hasQuote;
    if (!hasQuote) return;

    const moduleTitle = course.modules.length > 1 ? module.title : null;
    const dates = course.batches.length > 0 ? batch?.label : 'dates arranged with you';
    byId('summaryCourse').textContent = course.title;
    byId('summaryDetail').textContent = [moduleTitle, module.duration, dates].filter(Boolean).join(', ');

    showAmount(quote.price, quote.currency);
    byId('summaryOffer').hidden = !quote.isFirstMileOffer;
    byId('summaryRegular').hidden = !quote.isFirstMileOffer;
    byId('summaryRegularAmount').textContent = formatMoney(quote.regularPrice, quote.currency);
    byId('summaryDownPayment').textContent = formatMoney(quote.downPayment, quote.currency);
    byId('summaryRemaining').textContent = formatMoney(quote.price - quote.downPayment, quote.currency);
}
