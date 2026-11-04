import React from 'react';

const FEATURES = [
    { icon: 'fa-cloud', title: 'Cloud notes', text: 'Your notes live on the server, so they follow you to any device.' },
    { icon: 'fa-lock', title: 'Secure by default', text: 'Every account is protected with token-based (JWT) authentication.' },
    { icon: 'fa-palette', title: 'Make it yours', text: 'Colour themes, patterns and your own images for every note.' },
    { icon: 'fa-magnifying-glass', title: 'Find anything', text: 'Instant search, tag filters, sorting and pinned notes.' },
    { icon: 'fa-moon', title: 'Light & dark', text: 'Switch themes from the navbar — your choice is remembered.' },
    { icon: 'fa-bolt', title: 'Fast & simple', text: 'Add, edit, copy and delete in a click, with live previews.' },
];

const STACK = ['MongoDB', 'Express', 'React', 'Node.js'];

const About = () => {
    return (
        <div className="nb-page nb-about">
            <section className="nb-hero">
                <p className="nb-eyebrow">About iNoteBook</p>
                <h1>A calm, secure place for everything you want to remember.</h1>
                <p>iNoteBook is a cloud notes app built on the MERN stack. Sign up, capture your thoughts, and organise them your way.</p>
                <div className="nb-stack">
                    {STACK.map((s) => <span key={s} className="nb-pill">{s}</span>)}
                </div>
            </section>

            <div className="nb-feature-grid">
                {FEATURES.map((f) => (
                    <div className="nb-feature" key={f.title}>
                        <span className="nb-feature-icon"><i className={`fa-solid ${f.icon}`}></i></span>
                        <h5>{f.title}</h5>
                        <p>{f.text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default About;
