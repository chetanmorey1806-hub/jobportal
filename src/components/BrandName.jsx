import { APP_NAME } from '../config';

// "JobNexa24" with the number in a lighter blue, as in the logo artwork.
export default function BrandName() {
  const [, word, num] = APP_NAME.match(/^(.*?)(\d*)$/);
  return <span className="brand-name">{word}{num && <span className="brand-num">{num}</span>}</span>;
}
