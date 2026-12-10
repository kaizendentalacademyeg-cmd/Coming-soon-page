// Shared by the booking page and the API, so the price a visitor sees is the price that gets saved.

// The price list gives no end date for this offer. Set to false to go back to the regular fees.
const IS_FIRST_MILE_OFFER_OPEN = true;

const DOWN_PAYMENT_SHARE = 0.5;

export const BOOKABLE_COURSES = [
    {
        id: 'resto',
        title: 'RESTOGame Posterior Composite',
        doctor: 'Dr. Moheb Nady',
        photo: 'assets/images/book/moheb.webp',
        duration: '3 days',
        batches: [
            { id: '2026-12-24', label: '24 - 26 December 2026' },
            { id: '2027-04-01', label: '1 - 3 April 2027' }
        ],
        modules: [
            {
                id: 'full-course',
                title: 'Full course',
                duration: '3 days',
                fees: {
                    egyptian: { currency: 'EGP', regular: 10000, firstMile: 8000 },
                    nonEgyptian: { currency: 'USD', regular: 500, firstMile: 400 }
                }
            }
        ]
    },
    {
        id: 'moheb',
        title: 'One to One with Dr. Moheb Nady',
        doctor: 'Dr. Moheb Nady',
        photo: 'assets/images/book/moheb.webp',
        duration: '2\u00a0or\u00a03\u00a0days',
        batches: [],
        modules: [
            {
                id: 'direct',
                title: 'Direct Module',
                duration: '2 days',
                fees: {
                    egyptian: { currency: 'EGP', regular: 30000, firstMile: 25000 },
                    nonEgyptian: { currency: 'USD', regular: 1000, firstMile: 800 }
                }
            },
            {
                id: 'printing',
                title: 'Printing Module',
                duration: '2 days',
                fees: {
                    egyptian: { currency: 'EGP', regular: 30000, firstMile: 25000 },
                    nonEgyptian: { currency: 'USD', regular: 1000, firstMile: 800 }
                }
            },
            {
                id: 'combo',
                title: 'Combo (Direct + Printing)',
                duration: '3 days',
                fees: {
                    egyptian: { currency: 'EGP', regular: 50000, firstMile: 40000 },
                    nonEgyptian: { currency: 'USD', regular: 1600, firstMile: 1400 }
                }
            }
        ]
    },
    {
        id: 'hadida',
        title: 'One to One Direct Composite Veneers',
        doctor: 'Dr. Mohamed Hadida',
        photo: 'assets/images/book/hadida.webp',
        duration: '2\u00a0to\u00a03\u00a0days',
        batches: [],
        modules: [
            {
                id: 'full-course',
                title: 'Full course',
                duration: '2\u00a0to\u00a03\u00a0days',
                fees: {
                    egyptian: { currency: 'EGP', regular: 40000, firstMile: 33000 },
                    nonEgyptian: { currency: 'USD', regular: 1200, firstMile: 1000 }
                }
            }
        ]
    }
];

export function findCourse(courseId) {
    return BOOKABLE_COURSES.find((course) => course.id === courseId);
}

export function findModule(course, moduleId) {
    return course.modules.find((module) => module.id === moduleId);
}

export function listOpenBatches(course, now = new Date()) {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(now);
    return course.batches.filter((batch) => batch.id > today);
}

export function quoteFees(module, residency) {
    const fee = Object.hasOwn(module.fees, residency) ? module.fees[residency] : null;
    if (!fee) return null;
    const price = IS_FIRST_MILE_OFFER_OPEN ? fee.firstMile : fee.regular;
    return {
        currency: fee.currency,
        regularPrice: fee.regular,
        price,
        downPayment: price * DOWN_PAYMENT_SHARE,
        isFirstMileOffer: IS_FIRST_MILE_OFFER_OPEN
    };
}
