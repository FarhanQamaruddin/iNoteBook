import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import NoteContext from '../context/notes/noteContext';
import NoteItem from './NoteItem';
import AddNote from './AddNote';
import BackgroundPicker from './BackgroundPicker';
import { useNavigate } from 'react-router-dom';
import { useNoteMeta, claimPending } from '../utils/noteMeta';

const VIEW_KEY = 'inotebook_view';

const Notes = (props) => {
    const context = useContext(NoteContext);
    const { notes, getNotes, editNote } = context;
    let navigate = useNavigate();
    const { meta, setMeta } = useNoteMeta();

    useEffect(() => {
        if (localStorage.getItem('token')) {
            getNotes();
        } else {
            navigate("/login");
        }
        // eslint-disable-next-line
    }, [])

    // Attach the background / pin chosen in "Add Note" to the freshly created note
    useEffect(() => { claimPending(notes); }, [notes]);

    const ref = useRef(null);
    const refClose = useRef(null);
    const searchRef = useRef(null);
    const [note, setNote] = useState({ id: "", etitle: "", edescription: "", etag: "", ebg: "none", eimg: "" });
    const [query, setQuery] = useState("");
    const [tagFilter, setTagFilter] = useState("All");
    const [sort, setSort] = useState("newest");
    const [view, setView] = useState(() => {
        try { return localStorage.getItem(VIEW_KEY) || 'grid'; } catch (e) { return 'grid'; }
    });

    const changeView = (v) => {
        setView(v);
        try { localStorage.setItem(VIEW_KEY, v); } catch (e) { /* ignore */ }
    };

    const updateNote = (currentNote) => {
        const m = meta[currentNote._id] || {};
        setNote({
            id: currentNote._id,
            etitle: currentNote.title,
            edescription: currentNote.description,
            etag: currentNote.tag,
            ebg: m.bg || 'none',
            eimg: m.img || ''
        });
        ref.current.click();
    }

    const handleClick = (e) => {
        editNote(note.id, note.etitle, note.edescription, note.etag);
        setMeta(note.id, { bg: note.ebg, img: note.ebg === 'custom' ? note.eimg : '' });
        refClose.current.click();
        props.showAlert("Note updated successfully", "success");
    }
    const onchange = (e) => {
        setNote({ ...note, [e.target.name]: e.target.value });
    }

    // Press "/" anywhere to jump to search
    useEffect(() => {
        const onKey = (e) => {
            const t = (e.target.tagName || '').toLowerCase();
            if (e.key === '/' && !['input', 'textarea', 'select'].includes(t)) {
                e.preventDefault();
                if (searchRef.current) searchRef.current.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const tags = useMemo(
        () => ['All', ...Array.from(new Set(notes.map((n) => (n.tag || '').trim()).filter(Boolean)))],
        [notes]
    );

    // If the active tag disappears (e.g. its last note was deleted), fall back to "All"
    useEffect(() => {
        if (!tags.includes(tagFilter)) setTagFilter('All');
    }, [tags, tagFilter]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = notes.filter((n) => {
            const tagOk = tagFilter === 'All' || (n.tag || '').trim() === tagFilter;
            const textOk = !q || `${n.title} ${n.description} ${n.tag || ''}`.toLowerCase().includes(q);
            return tagOk && textOk;
        });
        const key = (n) => String(n.date || n._id);
        const sorted = [...list];
        if (sort === 'az') sorted.sort((a, b) => a.title.localeCompare(b.title));
        else if (sort === 'oldest') sorted.sort((a, b) => key(a).localeCompare(key(b)));
        else sorted.sort((a, b) => key(b).localeCompare(key(a)));
        return sorted;
    }, [notes, query, tagFilter, sort]);

    const isPinned = (n) => !!(meta[n._id] && meta[n._id].pinned);
    const pinned = visible.filter(isPinned);
    const others = visible.filter((n) => !isPinned(n));
    const pinnedCount = notes.filter(isPinned).length;
    const hasFilters = query.trim() !== '' || tagFilter !== 'All';

    const renderGrid = (list) => (
        <div className={`nb-grid view-${view}`}>
            {list.map((n) => (
                <NoteItem key={n._id} note={n} updateNote={updateNote} showAlert={props.showAlert} />
            ))}
        </div>
    );

    return (
        <div className="nb-page nb-notes">
            <div className="nb-stats">
                <div className="nb-stat"><span className="nb-stat-icon"><i className="fa-solid fa-note-sticky"></i></span><div><strong>{notes.length}</strong><small>Total notes</small></div></div>
                <div className="nb-stat"><span className="nb-stat-icon is-amber"><i className="fa-solid fa-thumbtack"></i></span><div><strong>{pinnedCount}</strong><small>Pinned</small></div></div>
                <div className="nb-stat"><span className="nb-stat-icon is-green"><i className="fa-solid fa-tags"></i></span><div><strong>{tags.length - 1}</strong><small>Tags</small></div></div>
            </div>

            <AddNote showAlert={props.showAlert} />

            {/* Hidden trigger for the Bootstrap edit modal (unchanged mechanism) */}
            <button type="button" ref={ref} className="btn btn-primary d-none" data-bs-toggle="modal" data-bs-target="#exampleModal">
                Launch demo modal
            </button>
            <div className="modal fade" id="exampleModal" tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h1 className="modal-title fs-5" id="exampleModalLabel">Edit Note</h1>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <form className='my-2'>
                                <div className="mb-3">
                                    <label htmlFor="etitle" className="form-label">Title</label>
                                    <input type="text" className="form-control" value={note.etitle} id="etitle" name='etitle' minLength={5} maxLength={80} required onChange={onchange} />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="edescription" className="form-label">Description</label>
                                    <textarea className="form-control" rows="4" value={note.edescription} id="edescription" name='edescription' minLength={5} maxLength={600} required onChange={onchange} />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="etag" className="form-label">Tag</label>
                                    <input type="text" className="form-control" value={note.etag} id="etag" name='etag' maxLength={24} onChange={onchange} />
                                </div>
                                <div className="mb-2">
                                    <label className="form-label">Background</label>
                                    <BackgroundPicker value={{ bg: note.ebg, img: note.eimg }} onChange={(next) => setNote({ ...note, ebg: next.bg, eimg: next.img })} />
                                </div>
                            </form>
                        </div>
                        <div className="modal-footer">
                            <button ref={refClose} type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" disabled={note.etitle.length < 5 || note.edescription.length < 5} className="btn btn-primary" onClick={handleClick}>Update Note</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="nb-section-head">
                <h2>Your Notes <span className="nb-badge">{visible.length}</span></h2>
            </div>

            <div className="nb-toolbar">
                <div className="nb-search">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input ref={searchRef} type="search" className="form-control" placeholder="Search title, text or tag…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search notes" />
                    <kbd>/</kbd>
                </div>
                <select className="form-select nb-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort notes">
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="az">Title A–Z</option>
                </select>
                <div className="nb-seg" role="group" aria-label="Layout">
                    <button type="button" className={view === 'grid' ? 'is-active' : ''} onClick={() => changeView('grid')} title="Grid view" aria-label="Grid view"><i className="fa-solid fa-table-cells-large"></i></button>
                    <button type="button" className={view === 'list' ? 'is-active' : ''} onClick={() => changeView('list')} title="List view" aria-label="List view"><i className="fa-solid fa-list"></i></button>
                </div>
            </div>

            {tags.length > 1 && (
                <div className="nb-chips" role="group" aria-label="Filter by tag">
                    {tags.map((t) => (
                        <button type="button" key={t} className={`nb-chip ${tagFilter === t ? 'is-active' : ''}`} onClick={() => setTagFilter(t)}>{t}</button>
                    ))}
                </div>
            )}

            {notes.length === 0 && (
                <div className="nb-empty">
                    <span className="nb-empty-icon">📝</span>
                    <h3>No notes yet</h3>
                    <p>Your first note is one click away — use the form above.</p>
                </div>
            )}

            {notes.length > 0 && visible.length === 0 && (
                <div className="nb-empty">
                    <span className="nb-empty-icon">🔎</span>
                    <h3>No matching notes</h3>
                    <p>Try a different search or tag.</p>
                    {hasFilters && <button type="button" className="nb-ghost-btn" onClick={() => { setQuery(''); setTagFilter('All'); }}>Clear filters</button>}
                </div>
            )}

            {pinned.length > 0 && (
                <>
                    <h6 className="nb-subhead"><i className="fa-solid fa-thumbtack"></i> Pinned</h6>
                    {renderGrid(pinned)}
                </>
            )}
            {others.length > 0 && (
                <>
                    {pinned.length > 0 && <h6 className="nb-subhead">All notes</h6>}
                    {renderGrid(others)}
                </>
            )}
        </div>
    )
}

export default Notes
