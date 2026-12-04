import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useLibrary from '../hooks/useLibrary';
import { useReader } from '../../Gurbani/hooks/useReader';
import LoadingState from '../../../Shared/Components/LoadingState';
import EmptyState from '../../../Shared/Components/EmptyState';
import ErrorState from '../../../Shared/Components/ErrorState';
import {
  IconBookmark,
  IconBook,
  IconNote,
  IconTrash,
  IconPlus,
  IconArrowRight,
} from '../../../Shared/Components/Icons';

export const LibraryPage = () => {
  const {
    activeTab,
    setActiveTab,
    bookmarks,
    collections,
    notes,
    history,
    loading,
    error,
    deleteBookmark,
    createCollection,
    deleteCollection,
    removeCollectionItem,
    deleteNote,
    clearHistory,
  } = useLibrary();

  const { setPage, setSource } = useReader();
  const navigate = useNavigate();

  const [showCreateColModal, setShowCreateColModal] = useState(false);
  const [expandedCollectionId, setExpandedCollectionId] = useState(null);
  const [colTitle, setColTitle] = useState('');
  const [colDesc, setColDesc] = useState('');

  const handleOpenSavedVerse = (item) => {
    if (item?.route) {
      navigate(item.route);
      return;
    }
    const sourceCode = item?.source || 'G';
    const pageNumber = item?.page_number || item?.pageNumber;
    const lineId = item?.lineId || item?.line_id;
    if (sourceCode) setSource(sourceCode);
    if (pageNumber) setPage(parseInt(pageNumber, 10));
    const params = new URLSearchParams();
    if (pageNumber) params.set('ang', pageNumber);
    if (sourceCode) params.set('source', sourceCode);
    if (lineId) params.set('highlight', lineId);
    navigate(`/reader${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleNavigateToAng = (pageNumber, sourceCode = 'G') => {
    if (sourceCode) setSource(sourceCode);
    if (pageNumber) setPage(parseInt(pageNumber, 10));
    navigate('/reader');
  };

  const handleCreateCollection = async (e) => {
    e.preventDefault();
    if (!colTitle.trim()) return;
    await createCollection(colTitle.trim(), colDesc.trim());
    setColTitle('');
    setColDesc('');
    setShowCreateColModal(false);
  };

  return (
    <div style={{ padding: 'var(--space-10) 0' }}>
      <div className="container" style={{ maxWidth: '980px' }}>
        {/* Header */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <div className="badge badge-gold" style={{ marginBottom: 'var(--space-2)' }}>
            ਮੇਰੀ ਲਾਇਬ੍ਰੇਰੀ
          </div>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-2)', fontWeight: 600 }}>
            My Library
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Saved verses, custom study collections, and personal notes stored locally on your device.
          </p>
        </div>

        {/* Library Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            borderBottom: '1px solid var(--color-border)',
            paddingBottom: '0.5rem',
            marginBottom: 'var(--space-6)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`btn btn-sm ${activeTab === 'bookmarks' ? 'btn-primary' : 'btn-ghost'}`}
          >
            <IconBookmark size={15} /> Saved Bookmarks ({bookmarks.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('collections')}
            className={`btn btn-sm ${activeTab === 'collections' ? 'btn-primary' : 'btn-ghost'}`}
          >
            <IconBook size={15} /> Collections ({collections.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`btn btn-sm ${activeTab === 'notes' ? 'btn-primary' : 'btn-ghost'}`}
          >
            <IconNote size={15} /> Reflection Notes ({notes.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`btn btn-sm ${activeTab === 'history' ? 'btn-primary' : 'btn-ghost'}`}
          >
            Reading History ({history.length})
          </button>
        </div>

        {/* Tab 1: Saved Bookmarks */}
        {activeTab === 'bookmarks' && (
          <div>
            {loading ? (
              <LoadingState message="Loading your bookmarks..." />
            ) : error ? (
              <ErrorState message={error} />
            ) : bookmarks.length === 0 ? (
              <EmptyState
                icon={IconBookmark}
                title="No bookmarks saved yet"
                message="Click the bookmark icon on any verse or Ang in the reader to save verses here for contemplation."
                actionLabel="Open Gurbani Reader"
                onAction={() => navigate('/reader')}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {bookmarks.map((b) => (
                  <div
                    key={b.id || b.lineId}
                    className="panel"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: 'var(--space-4)',
                    }}
                  >
                    <div style={{ maxWidth: '75%' }}>
                      <span className="badge badge-primary" style={{ marginBottom: '0.25rem' }}>
                        {b.baniTitle ? b.baniTitle : `Ang ${b.page_number || b.pageNumber || '—'}`}
                      </span>
                      <p className="gurbani-text" style={{ fontSize: '1.25rem', color: 'var(--color-primary)' }}>
                        {b.title || b.verse || 'Sacred Verse'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenSavedVerse(b)}
                        className="btn btn-secondary btn-sm"
                      >
                        Read <IconArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBookmark(b.id, b.lineId)}
                        className="btn btn-ghost btn-icon btn-sm"
                        style={{ color: 'var(--color-error)' }}
                        title="Remove bookmark"
                      >
                        <IconTrash size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Collections */}
        {activeTab === 'collections' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                Group favorite shabads into thematic playlists or study sets.
              </span>
              <button
                type="button"
                onClick={() => setShowCreateColModal(true)}
                className="btn btn-primary btn-sm"
              >
                <IconPlus size={15} /> New Collection
              </button>
            </div>

            {loading ? (
              <LoadingState message="Loading your collections..." />
            ) : error ? (
              <ErrorState message={error} />
            ) : collections.length === 0 ? (
              <EmptyState
                icon={IconBook}
                title="No collections created yet"
                message="Organize shabads for Anand Karaj, Funeral prayers, Amritvela simran, or specific spiritual themes."
                actionLabel="Create First Collection"
                onAction={() => setShowCreateColModal(true)}
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
                {collections.map((c) => {
                  const items = Array.isArray(c.items) ? c.items : [];
                  const itemCount = items.length || c.items_count || c.itemCount || 0;
                  const isExpanded = expandedCollectionId === c.id;
                  return (
                    <div key={c.id} className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>{c.title}</h3>
                          <button
                            type="button"
                            onClick={() => deleteCollection(c.id)}
                            className="btn btn-ghost btn-icon btn-sm"
                            style={{ color: 'var(--color-error)' }}
                            title="Delete collection"
                          >
                            <IconTrash size={15} />
                          </button>
                        </div>
                        {c.description && (
                          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{c.description}</p>
                        )}

                        {isExpanded && items.length > 0 && (
                          <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {items.map((item, idx) => (
                              <div
                                key={`${item.lineId}_${idx}`}
                                style={{
                                  padding: '0.55rem 0.7rem',
                                  borderRadius: 'var(--radius-sm)',
                                  backgroundColor: 'var(--color-surface-hover)',
                                  border: '1px solid var(--color-border-subtle)',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                }}
                              >
                                <div
                                  onClick={() => handleOpenSavedVerse(item)}
                                  style={{ cursor: 'pointer', flex: 1, minWidth: 0 }}
                                >
                                  <p
                                    className="gurbani-text"
                                    style={{
                                      fontSize: '0.98rem',
                                      color: 'var(--color-primary)',
                                      margin: 0,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {item.verse}
                                  </p>
                                  <span style={{ fontSize: '0.72rem', color: 'var(--color-muted)' }}>
                                    {item.baniTitle || (item.pageNumber ? `Ang ${item.pageNumber}` : 'Gurbani')}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeCollectionItem(c.id, item.lineId, item.route)}
                                  className="btn btn-ghost btn-icon btn-sm"
                                  style={{ color: 'var(--color-error)' }}
                                  title="Remove from collection"
                                >
                                  <IconTrash size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div
                        style={{
                          marginTop: '1rem',
                          borderTop: '1px solid var(--color-border-subtle)',
                          paddingTop: '0.6rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.8rem',
                          color: 'var(--color-muted)',
                        }}
                      >
                        <span>{itemCount} {itemCount === 1 ? 'Verse' : 'Verses'} saved</span>
                        {items.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setExpandedCollectionId(isExpanded ? null : c.id)}
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: '0.78rem', padding: '0.2rem 0.5rem' }}
                          >
                            {isExpanded ? 'Hide' : 'View'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Notes */}
        {activeTab === 'notes' && (
          <div>
            {loading ? (
              <LoadingState message="Loading your reflection notes..." />
            ) : error ? (
              <ErrorState message={error} />
            ) : notes.length === 0 ? (
              <EmptyState
                icon={IconNote}
                title="No notes written yet"
                message="Add personal contemplations to verses while reading in Gurbani Reader."
                actionLabel="Explore Reader"
                onAction={() => navigate('/reader')}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {notes.map((n) => {
                  const dateVal = n.createdAt || n.created_at;
                  const formattedDate = dateVal ? new Date(dateVal).toLocaleDateString() : 'Recently';
                  return (
                    <div key={n.id} className="panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', gap: '0.5rem' }}>
                        <span className="badge badge-gold">
                          {n.baniTitle
                            ? n.baniTitle
                            : n.pageNumber
                            ? `Ang ${n.pageNumber}`
                            : `Shabad #${n.shabadId || n.shabad_id || 'Verse Note'}`}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          {(n.route || n.pageNumber) && (
                            <button
                              type="button"
                              onClick={() => handleOpenSavedVerse(n)}
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
                            >
                              Read <IconArrowRight size={12} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteNote(n.id)}
                            className="btn btn-ghost btn-icon btn-sm"
                            style={{ color: 'var(--color-error)' }}
                            title="Delete note"
                          >
                            <IconTrash size={15} />
                          </button>
                        </div>
                      </div>
                      {n.verseText && (
                        <p
                          className="gurbani-text"
                          style={{
                            fontSize: '1.05rem',
                            color: 'var(--color-primary)',
                            marginBottom: '0.5rem',
                            padding: '0.45rem 0.65rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--color-surface-hover)',
                          }}
                        >
                          {n.verseText}
                        </p>
                      )}
                      <p style={{ fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {n.content}
                      </p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)', display: 'block', marginTop: '0.5rem' }}>
                        Saved on {formattedDate}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Reading History */}
        {activeTab === 'history' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                Automatically logged reading history.
              </span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--color-error)' }}
                >
                  Clear History
                </button>
              )}
            </div>

            {loading ? (
              <LoadingState message="Loading reading logs..." />
            ) : history.length === 0 ? (
              <EmptyState
                title="No reading history yet"
                message="As you read Angs in Gurbani reader, your history will be recorded here."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {history.map((h, idx) => (
                  <div
                    key={h.id || idx}
                    className="panel"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem 1rem',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600 }}>Ang {h.page_number}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginLeft: '0.75rem' }}>
                        {new Date(h.read_at).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigateToAng(h.page_number, h.source)}
                      className="btn btn-secondary btn-sm"
                    >
                      Resume <IconArrowRight size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Create Collection Modal */}
        {showCreateColModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '1rem',
            }}
          >
            <div className="panel" style={{ width: '100%', maxWidth: '480px' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Create New Collection</h3>
              <form onSubmit={handleCreateCollection}>
                <div className="form-group">
                  <label className="form-label">Collection Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Amritvela Simran, Anand Karaj Shabads"
                    value={colTitle}
                    onChange={(e) => setColTitle(e.target.value)}
                    className="input-field"
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea
                    rows="3"
                    placeholder="Brief description of this collection..."
                    value={colDesc}
                    onChange={(e) => setColDesc(e.target.value)}
                    className="textarea-field"
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowCreateColModal(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryPage;
