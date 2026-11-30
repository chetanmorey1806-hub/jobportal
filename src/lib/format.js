export const rupees = (n) => '₹' + n.toLocaleString('en-IN');
export const salary = (j) => `${rupees(j.salaryMin)} – ${rupees(j.salaryMax)} a month`;
export const experience = (j) => (j.minExp === 0 ? 'Fresher' : `${j.minExp}+ year${j.minExp > 1 ? 's' : ''} experience`);
export const place = (j) => (j.mode === 'Remote' ? 'Remote' : j.mode === 'Hybrid' ? `Hybrid in ${j.city}` : j.city);
