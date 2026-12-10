// Courses whose booking is not open yet. Their ids are printed in QR codes as /book?c=<id>,
// and vercel.json sends those addresses to the interest page.
// When one opens, move it to booking-catalog.mjs and take its id out of that redirect.
const INTEREST_COURSES = [
    {
        id: 'veneers',
        title: 'Direct Composite Veneers',
        doctor: 'Dr. Mohamed Hadida',
        duration: '3 days',
        batches: [
            { id: '2027-04-15', label: '15 - 17 April 2027' },
            { id: '2027-07-22', label: '22 - 24 July 2027' }
        ]
    },
    {
        id: 'ctrlp',
        title: 'CTRL-P',
        doctor: 'Dr. Mahmoud & Dr. Moheb Nady',
        duration: '2 days',
        batches: [{ id: '2027-06-04', label: '4 - 5 June 2027' }]
    },
    {
        id: 'biobasing',
        title: 'BioBasing',
        subtitle: 'Biomimetic Stabilization of Badly Destructed Teeth',
        doctor: 'Dr. Mahmoud & Dr. Moheb Nady',
        duration: '2 days',
        batches: [{ id: '2027-06-11', label: '11 - 12 June 2027' }]
    },
    {
        id: 'ksc',
        title: 'Kaizen Study Club',
        doctor: 'Faculty of KDA',
        duration: 'Online Program',
        batches: []
    }
];

export function findInterestCourse(courseId) {
    return INTEREST_COURSES.find((course) => course.id === courseId);
}
