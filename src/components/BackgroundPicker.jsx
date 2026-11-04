import React from 'react';
import { BACKGROUNDS } from '../utils/noteMeta';

/* value: { bg: 'none' | preset id | 'custom', img: 'https://…' }
   onChange receives the next { bg, img } */
const BackgroundPicker = ({ value, onChange }) => {
  const { bg = 'none', img = '' } = value || {};

  return (
    <div className="nb-bgpicker">
      <div className="nb-swatches" role="radiogroup" aria-label="Note background">
        {BACKGROUNDS.map((b) => (
          <button type="button" key={b.id}
            role="radio" aria-checked={bg === b.id} aria-label={b.label} title={b.label}
            data-tone={b.tone} className={`nb-swatch ${bg === b.id ? 'is-active' : ''}`} style={b.css ? { background: b.css } : undefined} onClick={() => onChange({ bg: b.id, img: '' })}
          > {b.id === 'none' ? <i className="fa-solid fa-ban"></i> : bg === b.id ? <i className="fa-solid fa-check"></i> : null}</button>
        ))}
        <button type="button" role="radio" aria-checked={bg === 'custom'} aria-label="Custom image" title="Your own image" 
          className={`nb-swatch nb-swatch-img ${bg === 'custom' ? 'is-active' : ''}`} onClick={() => onChange({ bg: 'custom', img })}
        ><i className="fa-solid fa-image"></i></button>
      </div>
      {bg === 'custom' && (
        <input type="url" className="form-control nb-img-input" placeholder="Paste an image link (https://…)"
          value={img} onChange={(e) => onChange({ bg: 'custom', img: e.target.value })}/>
      )}
    </div>
  );
};

export default BackgroundPicker;
