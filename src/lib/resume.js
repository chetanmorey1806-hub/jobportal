import { MAX_RESUME_KB } from '../config';

export function readResume(file) {
  if (!/\.(pdf|docx?)$/i.test(file.name)) return Promise.reject(new Error('Upload a PDF, DOC or DOCX file.'));
  if (file.size > MAX_RESUME_KB * 1024) return Promise.reject(new Error(`Resume must be smaller than ${MAX_RESUME_KB} KB.`));
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name, data: r.result });
    r.onerror = () => reject(new Error('Could not read this file.'));
    r.readAsDataURL(file);
  });
}
