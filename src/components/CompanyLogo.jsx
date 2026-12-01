// Monogram tile. The colour is picked from the name, so a company always looks the same.
const TONES = ['navy', 'teal', 'plum', 'rust', 'olive', 'slate'];

export default function CompanyLogo({ name, large }) {
  const n = [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const letters = name.split(' ').slice(0, 2).map((w) => w[0]).join('');
  return <span className={`co ${TONES[n % TONES.length]} ${large ? 'lg' : ''}`} aria-hidden="true">{letters}</span>;
}
