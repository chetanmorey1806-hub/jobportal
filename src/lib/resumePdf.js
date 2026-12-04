import { jsPDF } from 'jspdf';

// Builds the resume as a real-text A4 PDF (job sites and ATS software can read every word)
// and downloads it straight away, without the browser's print window.
// Same order and look as the on-screen preview in pages/ResumeBuilder.jsx.

const lines = (s = '') => s.split('\n').map((x) => x.trim()).filter(Boolean);
const list = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean);
const filled = (row) => Object.values(row).some((v) => String(v).trim());

// jsPDF's built-in fonts only cover Latin-1; swap the few common characters outside it.
const clean = (s = '') => String(s)
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/•/g, '-').replace(/₹/g, 'Rs. ')
  .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');

export function resumePdf(cv) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 46; // page margin
  const inner = W - M * 2;
  const BLUE = [29, 58, 138];
  let y = M;

  const room = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
  const font = (size, style = 'normal', color = [17, 17, 17]) => { doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color); };
  const para = (text, size = 10.5, indent = 0) => {
    font(size);
    for (const row of doc.splitTextToSize(clean(text), inner - indent)) { room(size * 1.45); doc.text(row, M + indent, y); y += size * 1.45; }
  };
  const bullets = (items) => items.forEach((item) => {
    font(10.5);
    doc.splitTextToSize(clean(item), inner - 14).forEach((row, i) => {
      room(15);
      if (i === 0) doc.text('•', M + 3, y);
      doc.text(row, M + 14, y);
      y += 15;
    });
  });
  const heading = (text) => {
    room(34);
    y += 10;
    font(10, 'bold', BLUE);
    doc.text(text.toUpperCase(), M, y, { charSpace: 0.8 });
    y += 5;
    doc.setDrawColor(204); doc.setLineWidth(0.6); doc.line(M, y, W - M, y);
    y += 14;
  };
  // Bold title on the left, date on the right.
  const titleRow = (left, right) => {
    room(16);
    font(11, 'bold');
    const rightW = right ? doc.getTextWidth(clean(right)) + 12 : 0;
    const rows = doc.splitTextToSize(clean(left), inner - rightW);
    if (right) { font(10.5, 'normal', [51, 51, 51]); doc.text(clean(right), W - M, y, { align: 'right' }); font(11, 'bold'); }
    rows.forEach((row) => { room(16); doc.text(row, M, y); y += 15; });
  };

  // Header
  font(22, 'bold');
  doc.text(clean(cv.name.trim() || 'Your Name'), M, y + 8);
  y += 28;
  if (cv.headline.trim()) { font(12, 'normal', [51, 51, 51]); doc.text(clean(cv.headline), M, y); y += 17; }
  const contact = [cv.phone, cv.email, cv.city, ...list(cv.links)].filter((x) => x.trim());
  if (contact.length) para(contact.join('  |  '), 10);
  y += 2;
  doc.setDrawColor(17); doc.setLineWidth(1.4); doc.line(M, y, W - M, y);
  y += 6;

  if (cv.objective.trim()) { heading('Career Objective'); para(cv.objective); }

  const education = cv.education.filter(filled);
  if (education.length) {
    heading('Education');
    education.forEach((r, i) => {
      if (i) y += 4;
      titleRow(r.degree, r.year);
      const sub = [r.college, r.score].filter(Boolean).join(', ');
      if (sub) para(sub);
    });
  }

  if (list(cv.skills).length) { heading('Skills'); para(list(cv.skills).join(', ')); }

  const experience = cv.experience.filter(filled);
  if (experience.length) {
    heading('Experience and Internships');
    experience.forEach((r, i) => {
      if (i) y += 4;
      titleRow([r.role, r.company].filter(Boolean).join(', '), r.period);
      bullets(lines(r.detail));
    });
  }

  const projects = cv.projects.filter(filled);
  if (projects.length) {
    heading('Projects');
    projects.forEach((r, i) => {
      if (i) y += 4;
      if (r.title.trim()) titleRow(r.title);
      bullets(lines(r.detail));
    });
  }

  if (lines(cv.certifications).length) { heading('Certifications'); bullets(lines(cv.certifications)); }
  if (cv.languages.trim()) { heading('Languages'); para(cv.languages); }

  const file = `${(cv.name.trim() || 'My').replace(/[^\w ]+/g, '').replace(/\s+/g, '_')}_Resume.pdf`;
  doc.setProperties({ title: `${cv.name.trim() || 'My'} Resume`, creator: 'JobNexa24' });
  doc.save(file);
  return file;
}
