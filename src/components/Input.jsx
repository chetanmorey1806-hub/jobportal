import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({ label, error, hint, options, icon: Icon, type = 'text', children, ...rest }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const aria = { id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? `${id}m` : undefined };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select {...aria} {...rest}>
          <option value="">Select</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <div className="input-box">
          {Icon && <Icon size={18} className="in-icon" aria-hidden="true" />}
          <input {...aria} type={type === 'password' && show ? 'text' : type} {...rest} />
          {type === 'password' && (
            <button type="button" className="clear" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          )}
        </div>
      )}
      {children}
      {(error || hint) && <small id={`${id}m`} className={error ? 'error' : 'hint'}>{error || hint}</small>}
    </div>
  );
}
