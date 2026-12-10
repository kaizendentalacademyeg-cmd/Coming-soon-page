export function createFormErrors(form) {
    function showFieldError(fieldName, message) {
        const field = form.querySelector(`[data-field="${fieldName}"]`);
        const errorText = field.querySelector('.field-error');
        errorText.textContent = message;
        errorText.hidden = !message;
        field.classList.toggle('has-error', Boolean(message));
    }

    // The screenshot field reports its own problems and never blocks sending.
    function showErrors(errors) {
        form.querySelectorAll('[data-field]').forEach(({ dataset }) => {
            if (dataset.field !== 'screenshot') showFieldError(dataset.field, errors[dataset.field] ?? '');
        });
        const firstInvalidField = form.querySelector('[data-field].has-error:not([data-field="screenshot"])');
        firstInvalidField?.querySelector('input')?.focus({ preventScroll: true });
        firstInvalidField?.scrollIntoView({ block: 'center' });
    }

    // Cleared while typing, not on blur: a blur caused by tapping the send button would
    // remove the message, move the button and lose the tap.
    form.addEventListener('input', ({ target }) => {
        const field = target.closest('[data-field]');
        if (field && field.dataset.field !== 'screenshot') showFieldError(field.dataset.field, '');
    });

    return { showFieldError, showErrors };
}
