import React, { useContext, useState } from 'react';
import noteContext from '../context/notes/noteContext';
import { useNoteMeta, resolveBackground, tagAccent, formatDate, wordCount } from '../utils/noteMeta';

const NoteItem = (props) => {
    const context = useContext(noteContext);
    const { deleteNote } = context;
    const { note, updateNote } = props;
    const { getMeta, setMeta, removeMeta } = useNoteMeta();
    const [confirming, setConfirming] = useState(false);

    const meta = getMeta(note._id);
    const { css, tone } = resolveBackground(meta);
    const date = formatDate(note.date);
    const words = wordCount(note.description);

    const handleDelete = () => {
        deleteNote(note._id);
        removeMeta(note._id);
        props.showAlert("Note deleted successfully", "success");
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(`${note.title}\n\n${note.description}`);
            props.showAlert("Copied to clipboard", "success");
        } catch (e) {
            props.showAlert("Couldn't copy this note", "danger");
        }
    };

    const handlePin = () => setMeta(note._id, { pinned: !meta.pinned });

    return (
        <div className="nb-cell">
            <article
                className={`nb-card tone-${tone} ${css ? 'has-bg' : ''} ${meta.pinned ? 'is-pinned' : ''}`}
                style={{ ...(css ? { background: css } : {}), '--accent': tagAccent(note.tag) }}
            >
                <header className="nb-card-head">
                    <div className="nb-card-meta">
                        {note.tag && (
                            <span className="nb-tag"><i className="fa-solid fa-tag"></i>{note.tag}</span>
                        )}
                        {meta.pinned && <span className="nb-pin-flag" title="Pinned"><i className="fa-solid fa-thumbtack"></i></span>}
                    </div>
                    <div className="nb-actions">
                        <button type="button" className={`nb-icon ${meta.pinned ? 'is-on' : ''}`} onClick={handlePin} title={meta.pinned ? 'Unpin' : 'Pin to top'} aria-label="Pin note">
                            <i className="fa-solid fa-thumbtack"></i>
                        </button>
                        <button type="button" className="nb-icon" onClick={handleCopy} title="Copy" aria-label="Copy note">
                            <i className="fa-solid fa-copy"></i>
                        </button>
                        <button type="button" className="nb-icon nb-icon-edit" onClick={() => { updateNote(note); }} title="Edit" aria-label="Edit note">
                            <i className="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button type="button" className="nb-icon nb-icon-del" onClick={() => setConfirming(true)} title="Delete" aria-label="Delete note">
                            <i className="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </header>

                <h5 className="nb-title">{note.title}</h5>
                <p className="nb-desc">{note.description}</p>

                <footer className="nb-card-foot">
                    <span>{date ? <><i className="fa-solid fa-clock"></i> {date}</> : ''}</span>
                    <span>{words} {words === 1 ? 'word' : 'words'}</span>
                </footer>

                {confirming && (
                    <div className="nb-confirm" role="alertdialog" aria-label="Confirm delete">
                        <i className="fa-solid fa-triangle-exclamation"></i>
                        <p>Delete this note?</p>
                        <div className="nb-confirm-actions">
                            <button type="button" className="nb-btn-sm" onClick={() => setConfirming(false)}>Cancel</button>
                            <button type="button" className="nb-btn-sm is-danger" onClick={handleDelete}>Delete</button>
                        </div>
                    </div>
                )}
            </article>
        </div>
    );
};

export default NoteItem;
