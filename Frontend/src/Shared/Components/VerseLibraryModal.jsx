import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IconBookmark,
  IconBook,
  IconNote,
  IconClose,
  IconCheck,
  IconPlus,
} from './Icons';

const STORAGE_KEYS = {
  BOOKMARKS: 'shabadsetu_guest_bookmarks',
  COLLECTIONS: 'shabadsetu_guest_collections',
  NOTES: 'shabadsetu_guest_notes',
};

const readStorage = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * VerseLibraryModal
 * Triggered on double-tap / double-click of any Gurbani verse line while reading.
 * Provides full My Library actions: Bookmark, Add to Collection, and Reflection Note.
 */
export const VerseLibraryModal = ({ verse, contextLabel = '', onClose, onBookmarkChange }) => {
  const [activeSection, setActiveSection] = useState('menu'); // 'menu' | 'collection' | 'note'
  const [bookmarks, setBookmarks] = useState(() => readStorage(STORAGE_KEYS.BOOKMARKS));
  const [collections, setCollections] = useState(() => readStorage(STORAGE_KEYS.COLLECTIONS));
  const [noteContent, setNoteContent] = useState('');
  const [newColTitle, setNewColTitle] = useState('');
  const [showNewColInput, setShowNewColInput] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!verse) return;
    setActiveSection('menu');
    setBookmarks(readStorage(STORAGE_KEYS.BOOKMARKS));
    setCollections(readStorage(STORAGE_KEYS.COLLECTIONS));
    setNoteContent('');
    setNewColTitle('');
    setShowNewColInput(false);
    setFeedback('');
  }, [verse]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && verse) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [verse, onClose]);

  if (!verse) return null;

  const lineKey = String(verse.id || verse.verse);
  const isBookmarked = bookmarks.some(
    (b) => String(b.lineId || b.id) === lineKey && (b.route || '') === (verse.route || '')
  );

  const showTempFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((cur) => (cur === msg ? '' : cur));
    }, 2200);
  };

  const handleToggleBookmark = () => {
    const current = readStorage(STORAGE_KEYS.BOOKMARKS);
    let updated;
    let nowBookmarked;

    if (isBookmarked) {
      updated = current.filter(
        (b) => !(String(b.lineId || b.id) === lineKey && (b.route || '') === (verse.route || ''))
      );
      nowBookmarked = false;
      showTempFeedback('Removed from Bookmarks');
    } else {
      const entry = {
        id: `bm_${Date.now()}`,
        type: 'line',
        source: verse.source || 'G',
        pageNumber: verse.pageNumber || '',
        baniId: verse.baniId || null,
        baniTitle: verse.baniTitle || '',
        route: verse.route || '',
        lineId: lineKey,
        shabadId: verse.shabadId || '',
        title: verse.verse,
        translation: verse.translation || '',
        createdAt: new Date().toISOString(),
      };
      updated = [entry, ...current];
      nowBookmarked = true;
      showTempFeedback('Saved to Bookmarks');
    }

    writeStorage(STORAGE_KEYS.BOOKMARKS, updated);
    setBookmarks(updated);
    if (onBookmarkChange) {
      onBookmarkChange(lineKey, nowBookmarked);
    }
  };

  const isInCollection = (col) => {
    const items = Array.isArray(col.items) ? col.items : [];
    return items.some(
      (item) => String(item.lineId) === lineKey && (item.route || '') === (verse.route || '')
    );
  };

  const handleToggleCollectionItem = (collectionId) => {
    const current = readStorage(STORAGE_KEYS.COLLECTIONS);
    const updated = current.map((col) => {
      if (col.id !== collectionId) return col;
      const items = Array.isArray(col.items) ? col.items : [];
      const exists = items.some(
        (item) => String(item.lineId) === lineKey && (item.route || '') === (verse.route || '')
      );
      const nextItems = exists
        ? items.filter(
            (item) => !(String(item.lineId) === lineKey && (item.route || '') === (verse.route || ''))
          )
        : [
            {
              lineId: lineKey,
              verse: verse.verse,
              translation: verse.translation || '',
              source: verse.source || 'G',
              pageNumber: verse.pageNumber || '',
              baniId: verse.baniId || null,
              baniTitle: verse.baniTitle || '',
              route: verse.route || '',
              shabadId: verse.shabadId || '',
              addedAt: new Date().toISOString(),
            },
            ...items,
          ];
      return {
        ...col,
        items: nextItems,
        items_count: nextItems.length,
        itemCount: nextItems.length,
      };
    });

    writeStorage(STORAGE_KEYS.COLLECTIONS, updated);
    setCollections(updated);
    showTempFeedback('Collection updated');
  };

  const handleCreateAndAddCollection = (e) => {
    e.preventDefault();
    const trimmed = newColTitle.trim();
    if (!trimmed) return;

    const current = readStorage(STORAGE_KEYS.COLLECTIONS);
    const newCol = {
      id: 'col_' + Date.now(),
      title: trimmed,
      description: '',
      items: [
        {
          lineId: lineKey,
          verse: verse.verse,
          translation: verse.translation || '',
          source: verse.source || 'G',
          pageNumber: verse.pageNumber || '',
          baniId: verse.baniId || null,
          baniTitle: verse.baniTitle || '',
          route: verse.route || '',
          shabadId: verse.shabadId || '',
          addedAt: new Date().toISOString(),
        },
      ],
      items_count: 1,
      itemCount: 1,
      createdAt: new Date().toISOString(),
    };
    const updated = [newCol, ...current];
    writeStorage(STORAGE_KEYS.COLLECTIONS, updated);
    setCollections(updated);
    setNewColTitle('');
    setShowNewColInput(false);
    showTempFeedback(`Added to "${trimmed}"`);
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    const trimmed = noteContent.trim();
    if (!trimmed) return;

    const current = readStorage(STORAGE_KEYS.NOTES);
    const nowIso = new Date().toISOString();
    const newNote = {
      id: 'note_' + Date.now(),
      content: trimmed,
      source: verse.source || 'G',
      pageNumber: verse.pageNumber || '',
      baniId: verse.baniId || null,
      baniTitle: verse.baniTitle || '',
      route: verse.route || '',
      shabadId: verse.shabadId || '',
      shabad_id: verse.shabadId || '',
      lineId: lineKey,
      verseText: verse.verse,
      createdAt: nowIso,
      created_at: nowIso,
    };
    writeStorage(STORAGE_KEYS.NOTES, [newNote, ...current]);
    setNoteContent('');
    setActiveSection('menu');
    showTempFeedback('Reflection note saved to My Library');
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Verse Library Options"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(11, 19, 16, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1100,
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="panel"
        style={{
          width: '100%',
          maxWidth: '480px',
          borderRadius: 'var(--radius-xl, 16px)',
          padding: '1.25rem',
          boxShadow: 'var(--shadow-lg)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '0.85rem',
          }}
        >
          <span className="badge badge-gold">
            {contextLabel || 'My Library Options'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-icon btn-sm"
            aria-label="Close Library Options"
          >
            <IconClose size={18} />
          </button>
        </div>

        {/* Selected Verse Preview */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-md, 8px)',
            padding: '0.85rem 1rem',
            marginBottom: '1rem',
            textAlign: 'center',
          }}
        >
          <p
            className="gurbani-text"
            style={{
              fontSize: '1.25rem',
              lineHeight: 1.65,
              color: 'var(--color-primary)',
              margin: 0,
            }}
          >
            {verse.verse}
          </p>
          {verse.translation && (
            <p
              style={{
                fontSize: '0.82rem',
                color: 'var(--color-text-secondary)',
                margin: '0.35rem 0 0 0',
                lineHeight: 1.45,
              }}
            >
              {verse.translation}
            </p>
          )}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.5rem 0.75rem',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-accent-soft)',
              color: 'var(--color-primary)',
              fontSize: '0.84rem',
              fontWeight: 600,
              marginBottom: '0.85rem',
            }}
          >
            <IconCheck size={15} />
            <span>{feedback}</span>
          </div>
        )}

        {/* Section 1: Main Library Menu */}
        {activeSection === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={handleToggleBookmark}
              className={`btn ${isBookmarked ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                justifyContent: 'flex-start',
                minHeight: '44px',
                padding: '0.65rem 1rem',
                width: '100%',
              }}
            >
              <IconBookmark size={18} filled={isBookmarked} />
              <span>{isBookmarked ? 'Bookmarked in My Library (Tap to Remove)' : 'Save to Bookmarks'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('collection')}
              className="btn btn-secondary"
              style={{
                justifyContent: 'flex-start',
                minHeight: '44px',
                padding: '0.65rem 1rem',
                width: '100%',
              }}
            >
              <IconBook size={18} />
              <span>Add to Collection</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('note')}
              className="btn btn-secondary"
              style={{
                justifyContent: 'flex-start',
                minHeight: '44px',
                padding: '0.65rem 1rem',
                width: '100%',
              }}
            >
              <IconNote size={18} />
              <span>Write Reflection Note</span>
            </button>

            <div
              style={{
                marginTop: '0.4rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--color-border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Link
                to="/library"
                onClick={onClose}
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--color-accent)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Open My Library →
              </Link>
              <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
                Done
              </button>
            </div>
          </div>
        )}

        {/* Section 2: Add to Collection */}
        {activeSection === 'collection' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
              }}
            >
              <strong style={{ fontSize: '0.92rem' }}>Select Collection</strong>
              <button
                type="button"
                onClick={() => setShowNewColInput((prev) => !prev)}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '0.8rem' }}
              >
                <IconPlus size={14} /> New Collection
              </button>
            </div>

            {showNewColInput && (
              <form
                onSubmit={handleCreateAndAddCollection}
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginBottom: '0.85rem',
                }}
              >
                <input
                  type="text"
                  value={newColTitle}
                  onChange={(e) => setNewColTitle(e.target.value)}
                  placeholder="Collection title..."
                  className="input-field"
                  style={{ flex: 1, minHeight: '40px', padding: '0.4rem 0.75rem', fontSize: '0.88rem' }}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={!newColTitle.trim()}>
                  Create
                </button>
              </form>
            )}

            {collections.length === 0 ? (
              <p
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--color-text-secondary)',
                  padding: '0.75rem 0',
                }}
              >
                No collections yet. Tap "New Collection" above to create one and save this line.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                {collections.map((col) => {
                  const added = isInCollection(col);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleToggleCollectionItem(col.id)}
                      className={`btn ${added ? 'btn-primary' : 'btn-secondary'}`}
                      style={{
                        justifyContent: 'space-between',
                        minHeight: '42px',
                        padding: '0.5rem 0.85rem',
                        width: '100%',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {col.title}
                      </span>
                      <span style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        {added ? <><IconCheck size={14} /> Saved</> : 'Add'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setActiveSection('menu')}
                className="btn btn-secondary btn-sm"
              >
                Back
              </button>
              <button type="button" onClick={onClose} className="btn btn-primary btn-sm">
                Done
              </button>
            </div>
          </div>
        )}

        {/* Section 3: Write Reflection Note */}
        {activeSection === 'note' && (
          <form onSubmit={handleSaveNote}>
            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label className="form-label" style={{ fontSize: '0.85rem', marginBottom: '0.4rem', display: 'block' }}>
                Reflection Note
              </label>
              <textarea
                rows="4"
                className="textarea-field"
                placeholder="Write your reflection or meaning for this verse..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                autoFocus
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setActiveSection('menu')}
                className="btn btn-secondary btn-sm"
              >
                Back
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={!noteContent.trim()}
              >
                Save Note
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default VerseLibraryModal;
