import React, { useContext, useState } from 'react'
import NoteContext from '../context/notes/noteContext';
import BackgroundPicker from './BackgroundPicker';
import { resolveBackground, tagAccent, wordCount, queuePendingMeta } from '../utils/noteMeta';

const SUGGESTED_TAGS = ['Personal', 'Work', 'Ideas', 'Study', 'To-do', 'Important'];
const EMPTY_NOTE = { title: "", description: "", tag: "" };
const EMPTY_DESIGN = { bg: 'none', img: '', pinned: false };

const AddNote = (props) => {
  const context = useContext(NoteContext);
  const { addNote } = context
  const [note, setNote] = useState(EMPTY_NOTE)
  const [design, setDesign] = useState(EMPTY_DESIGN)
  const [open, setOpen] = useState(true)

  const handleClick = (e) => {
    e.preventDefault();
    if (design.bg !== 'none' || design.pinned) {
      queuePendingMeta(
        { title: note.title, description: note.description },
        { bg: design.bg, img: design.bg === 'custom' ? design.img : '', pinned: design.pinned }
      );
    }
    addNote(note.title, note.description, note.tag);
    setNote(EMPTY_NOTE);
    setDesign(EMPTY_DESIGN);
    props.showAlert("Note added successfully", "success");
  }
  const onchange = (e) => {
    setNote({ ...note, [e.target.name]: e.target.value });
  }

  const { css, tone } = resolveBackground(design);
  const words = wordCount(note.description);

  return (
    <section className="nb-compose">
      <div className="nb-compose-head">
        <div>
          <h2>Add Note</h2>
          <p>Capture a quick thought and give it a look of its own.</p>
        </div>
        <button type="button" className="nb-ghost-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
          <i className={`fa-solid ${open ? 'fa-chevron-up' : 'fa-plus'}`}></i> {open ? 'Collapse' : 'New note'}
        </button>
      </div>

      {open && (
        <div className="nb-compose-body">
          <form className="nb-compose-form">
            <div className="mb-3">
              <label htmlFor="title" className="form-label">Title <span className={`nb-count ${note.title.length >= 5 ? 'is-ok' : ''}`}>{note.title.length}/80 · min 5</span></label>
              <input type="text" className="form-control" id="title" value={note.title} name='title' placeholder="e.g. Weekly planning" onChange={onchange} minLength={5} maxLength={80} required />
            </div>

            <div className="mb-3">
              <label htmlFor="description" className="form-label">Description <span className={`nb-count ${note.description.length >= 5 ? 'is-ok' : ''}`}>{note.description.length}/600 · min 5</span></label>
              <textarea className="form-control" id="description" rows="4" value={note.description} name='description' placeholder="Write the details here…" onChange={onchange} minLength={5} maxLength={600} required />
            </div>

            <div className="mb-3">
              <label htmlFor="tag" className="form-label">Tag</label>
              <input type="text" className="form-control" id="tag" value={note.tag} name='tag' placeholder="Choose below or type your own" onChange={onchange} maxLength={24} />
              <div className="nb-chips nb-chips-inline">
                {SUGGESTED_TAGS.map((t) => (
                  <button type="button" key={t} className={`nb-chip ${note.tag === t ? 'is-active' : ''}`} onClick={() => setNote({ ...note, tag: note.tag === t ? '' : t })}>{t}</button>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Background</label>
              <BackgroundPicker value={design} onChange={(next) => setDesign({ ...design, ...next })} />
            </div>

            <div className="nb-compose-foot">
              <label className="nb-switch">
                <input type="checkbox" checked={design.pinned} onChange={(e) => setDesign({ ...design, pinned: e.target.checked })} />
                <span className="nb-switch-track"></span>
                Pin to top
              </label>
              <button type="submit" disabled={note.title.length < 5 || note.description.length < 5} className="btn btn-primary" onClick={handleClick}>
                <i className="fa-solid fa-plus"></i> Add Note
              </button>
            </div>
          </form>

          <aside className="nb-compose-preview" aria-label="Live preview">
            <span className="nb-preview-label"><i className="fa-solid fa-eye"></i> Live preview</span>
            <article
              className={`nb-card nb-preview tone-${tone} ${css ? 'has-bg' : ''}`}
              style={{ ...(css ? { background: css } : {}), '--accent': tagAccent(note.tag) }}
            >
              <header className="nb-card-head">
                <div className="nb-card-meta">
                  <span className="nb-tag"><i className="fa-solid fa-tag"></i>{note.tag || 'No tag'}</span>
                  {design.pinned && <span className="nb-pin-flag"><i className="fa-solid fa-thumbtack"></i></span>}
                </div>
              </header>
              <h5 className="nb-title">{note.title || 'Your title appears here'}</h5>
              <p className="nb-desc">{note.description || 'Start typing and watch your note take shape…'}</p>
              <footer className="nb-card-foot">
                <span><i className="fa-solid fa-clock"></i> Just now</span>
                <span>{words} {words === 1 ? 'word' : 'words'}</span>
              </footer>
            </article>
          </aside>
        </div>
      )}
    </section>
  )
}

export default AddNote
