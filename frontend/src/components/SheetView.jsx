import { useState, useMemo } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Star,
  Target,
  X,
  Youtube,
} from 'lucide-react';
import ActivityCalendar from './ActivityCalendar';
import { formatShortDate, getTodayISO, getTopicStatus } from '../utils/dateUtils';

export default function SheetView({
  schedule,
  problems,
  progress,
  activityMap,
  onToggleSolve,
  onToggleRevision,
  onSaveNote,
  onToggleTodayTarget,
  onAddProblem,
}) {
  const todayISO = getTodayISO();
  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedTopics, setExpandedTopics] = useState(() => {
    const todayTopic = schedule.find(
      (t) => todayISO >= t.startDate && todayISO <= t.endDate
    );
    return todayTopic ? { [todayTopic.id]: true } : { [schedule[0]?.id]: true };
  });
  const [expandedSubs, setExpandedSubs] = useState({});

  const [noteModal, setNoteModal] = useState(null); // { problemId, title, text }
  const [solutionModal, setSolutionModal] = useState(null); // problem object
  const [copied, setCopied] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newProb, setNewProb] = useState({
    topicId: schedule[0]?.id || 't1',
    subtopic: 'Custom',
    title: '',
    difficulty: 'Medium',
    ytLink: '',
    practiceLink: '',
    platform: 'LeetCode',
  });

  const stats = useMemo(() => {
    const total = problems.length;
    const solved = problems.filter((p) => progress[p.id]?.solved).length;
    const byDiff = { Easy: [0, 0], Medium: [0, 0], Hard: [0, 0] };
    for (const p of problems) {
      if (byDiff[p.difficulty]) {
        byDiff[p.difficulty][1] += 1;
        if (progress[p.id]?.solved) byDiff[p.difficulty][0] += 1;
      }
    }
    return {
      total,
      solved,
      pct: total ? Math.round((solved / total) * 100) : 0,
      byDiff,
    };
  }, [problems, progress]);

  const todayTopic =
    schedule.find((t) => todayISO >= t.startDate && todayISO <= t.endDate) ||
    schedule[0];

  const todayTopicStats = useMemo(() => {
    if (!todayTopic) return { solved: 0, total: 0, pct: 0 };
    const list = problems.filter((p) => p.topicId === todayTopic.id);
    const solved = list.filter((p) => progress[p.id]?.solved).length;
    return {
      solved,
      total: list.length,
      pct: list.length ? Math.round((solved / list.length) * 100) : 0,
    };
  }, [todayTopic, problems, progress]);

  const toggleTopic = (id) => {
    setExpandedTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSub = (key) => {
    setExpandedSubs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const jumpToToday = () => {
    if (!todayTopic) return;
    setExpandedTopics({ [todayTopic.id]: true });
    const el = document.getElementById(`topic-${todayTopic.id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newProb.title.trim()) return;
    onAddProblem({
      ...newProb,
      id: `custom-${Date.now()}`,
      title: newProb.title.trim(),
      ytLink:
        newProb.ytLink.trim() ||
        `https://www.youtube.com/results?search_query=${encodeURIComponent(
          `Striver A2Z ${newProb.title}`
        )}`,
      practiceLink:
        newProb.practiceLink.trim() ||
        `https://leetcode.com/problemset/?search=${encodeURIComponent(
          newProb.title
        )}`,
    });
    setNewProb({ ...newProb, title: '', ytLink: '', practiceLink: '' });
    setAddModalOpen(false);
  };

  return (
    <div className="page-wrap container">
      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Overall Progress */}
        <div className="dash-card span-4">
          <div className="card-label">
            <span>Overall A2Z Progress</span>
            <span style={{ color: 'var(--accent)' }}>{stats.pct}%</span>
          </div>
          <div className="big-stat">
            {stats.solved}{' '}
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              / {stats.total} solved
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
          </div>
        </div>

        {/* Today's Target Bar */}
        <div className="dash-card span-4">
          <div className="card-label">
            <span>
              <Target size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Today&apos;s Target Bar
            </span>
            <span className="badge badge-today">{formatShortDate(todayISO)}</span>
          </div>
          {todayTopic ? (
            <>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 4 }}>
                #{todayTopic.order} {todayTopic.name}
              </div>
              <div
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  marginBottom: 10,
                }}
              >
                {todayTopicStats.solved} / {todayTopicStats.total} problems done (
                {todayTopicStats.pct}%)
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill green"
                  style={{ width: `${todayTopicStats.pct}%` }}
                />
              </div>
            </>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No scheduled topic found.</p>
          )}
        </div>

        {/* Difficulty Breakdown */}
        <div className="dash-card span-4">
          <div className="card-label">Difficulty Breakdown</div>
          <div className="diff-bars">
            {(['Easy', 'Medium', 'Hard']).map((d) => {
              const [done, tot] = stats.byDiff[d];
              const pct = tot ? Math.round((done / tot) * 100) : 0;
              const color =
                d === 'Easy'
                  ? 'var(--green)'
                  : d === 'Medium'
                  ? 'var(--yellow)'
                  : 'var(--red)';
              return (
                <div className="diff-row" key={d}>
                  <span className="diff-name" style={{ color }}>
                    {d}
                  </span>
                  <div className="progress-track" style={{ flex: 1, height: 8 }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                  <span
                    style={{
                      width: 52,
                      textAlign: 'right',
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {done}/{tot}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* LeetCode-style Activity Calendar */}
        <ActivityCalendar
          activityMap={activityMap}
          onToggleTodayTarget={onToggleTodayTarget}
        />
      </div>

      {/* Search & Filters Toolbar */}
      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-dim)',
            }}
          />
          <input
            className="search-input"
            style={{ paddingLeft: 36, width: '100%' }}
            placeholder="Search Striver A2Z problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select-input"
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          className="select-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Solved">Solved</option>
          <option value="Unsolved">Unsolved</option>
          <option value="Revision">Marked for Revision</option>
        </select>

        <button className="btn-secondary" onClick={jumpToToday}>
          <Target size={15} /> Today&apos;s Topic
        </button>

        <button className="btn-primary" onClick={() => setAddModalOpen(true)}>
          <Plus size={15} /> Add Problem
        </button>
      </div>

      {/* Topic Accordions */}
      <div className="topic-list">
        {schedule.map((topic) => {
          const allTopicProbs = problems.filter((p) => p.topicId === topic.id);
          const solvedInTopic = allTopicProbs.filter(
            (p) => progress[p.id]?.solved
          ).length;

          const filtered = allTopicProbs.filter((p) => {
            if (
              search.trim() &&
              !p.title.toLowerCase().includes(search.toLowerCase()) &&
              !p.subtopic.toLowerCase().includes(search.toLowerCase())
            ) {
              return false;
            }
            if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
            const st = progress[p.id] || {};
            if (statusFilter === 'Solved' && !st.solved) return false;
            if (statusFilter === 'Unsolved' && st.solved) return false;
            if (statusFilter === 'Revision' && !st.revision) return false;
            return true;
          });

          if (
            (search.trim() || diffFilter !== 'All' || statusFilter !== 'All') &&
            filtered.length === 0
          ) {
            return null;
          }

          const isOpen =
            Boolean(expandedTopics[topic.id]) ||
            Boolean(search.trim()) ||
            diffFilter !== 'All' ||
            statusFilter !== 'All';

          const status = getTopicStatus(
            topic,
            solvedInTopic,
            allTopicProbs.length,
            todayISO
          );
          const pct = allTopicProbs.length
            ? Math.round((solvedInTopic / allTopicProbs.length) * 100)
            : 0;

          return (
            <div
              key={topic.id}
              id={`topic-${topic.id}`}
              className={`topic-card ${status.label === 'Today' ? 'is-today' : ''}`}
            >
              <button
                className="topic-header"
                onClick={() => toggleTopic(topic.id)}
              >
                <div className="topic-title-wrap">
                  {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  <span className="topic-num">{topic.order}</span>
                  <span className="topic-name">{topic.name}</span>
                  <span className="topic-dates">
                    {formatShortDate(topic.startDate)} → {formatShortDate(topic.endDate)}
                  </span>
                  <span className={`badge ${status.cls}`}>{status.label}</span>
                </div>

                <div className="topic-meta">
                  <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    {solvedInTopic}/{allTopicProbs.length}
                  </span>
                  <div className="mini-progress">
                    <div
                      className="progress-fill green"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>

              {isOpen && (() => {
                const subGroups = [];
                const subIndex = new Map();
                for (const item of filtered) {
                  const sName = item.subtopic || 'General';
                  if (!subIndex.has(sName)) {
                    subIndex.set(sName, subGroups.length);
                    subGroups.push({ name: sName, items: [] });
                  }
                  subGroups[subIndex.get(sName)].items.push(item);
                }

                const hasFilter = Boolean(
                  search.trim() || diffFilter !== 'All' || statusFilter !== 'All'
                );

                return (
                  <div className="subtopic-list">
                    {subGroups.map((sg, sIdx) => {
                      const subKey = `${topic.id}::${sg.name}`;
                      const subSolved = sg.items.filter(
                        (p) => progress[p.id]?.solved
                      ).length;
                      const subPct = sg.items.length
                        ? Math.round((subSolved / sg.items.length) * 100)
                        : 0;
                      const isSubOpen =
                        hasFilter ||
                        (expandedSubs[subKey] !== undefined
                          ? expandedSubs[subKey]
                          : sIdx === 0);

                      return (
                        <div className="subtopic-card" key={subKey}>
                          <button
                            className="subtopic-header"
                            onClick={() => toggleSub(subKey)}
                          >
                            <div className="subtopic-title">
                              {isSubOpen ? (
                                <ChevronDown size={16} />
                              ) : (
                                <ChevronRight size={16} />
                              )}
                              <span>{sg.name}</span>
                            </div>

                            <div className="topic-meta">
                              <span
                                style={{
                                  fontSize: '0.8rem',
                                  fontWeight: 700,
                                  color: 'var(--text-muted)',
                                }}
                              >
                                {subSolved}/{sg.items.length}
                              </span>
                              <div className="mini-progress" style={{ width: 84 }}>
                                <div
                                  className="progress-fill green"
                                  style={{ width: `${subPct}%` }}
                                />
                              </div>
                            </div>
                          </button>

                          {isSubOpen && (
                            <div className="problem-table-wrap">
                              <table className="problem-table">
                                <thead>
                                  <tr>
                                    <th style={{ width: 54 }}>Done</th>
                                    <th>Problem (Direct LC / GFG Link)</th>
                                    <th style={{ width: 100 }}>Video</th>
                                    <th style={{ width: 95 }}>Blog</th>
                                    <th style={{ width: 105 }}>C++ Sol</th>
                                    <th style={{ width: 95 }}>Difficulty</th>
                                    <th style={{ width: 80 }}>Bookmark</th>
                                    <th style={{ width: 80 }}>Notes</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sg.items.map((p) => {
                                    const st = progress[p.id] || {};
                                    return (
                                      <tr
                                        key={p.id}
                                        className={st.solved ? 'row-solved' : ''}
                                      >
                                        <td>
                                          <button
                                            className={`check-btn ${
                                              st.solved ? 'checked' : ''
                                            }`}
                                            onClick={() => onToggleSolve(p.id)}
                                            aria-label={`Mark ${p.title} solved`}
                                          >
                                            {st.solved && (
                                              <Check size={14} strokeWidth={3} />
                                            )}
                                          </button>
                                        </td>
                                        <td>
                                          <div
                                            style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: 8,
                                              flexWrap: 'wrap',
                                            }}
                                          >
                                            <a
                                              href={p.practiceLink}
                                              target="_blank"
                                              rel="noreferrer"
                                              style={{ fontWeight: 600 }}
                                              className="problem-title-link"
                                            >
                                              {p.title}
                                            </a>
                                            {p.lcLink && (
                                              <a
                                                href={p.lcLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="link-pill lc"
                                                style={{
                                                  padding: '2px 7px',
                                                  fontSize: '0.7rem',
                                                }}
                                              >
                                                LC <ExternalLink size={10} />
                                              </a>
                                            )}
                                            {p.gfgLink && (
                                              <a
                                                href={p.gfgLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="link-pill lc"
                                                style={{
                                                  padding: '2px 7px',
                                                  fontSize: '0.7rem',
                                                }}
                                              >
                                                GFG <ExternalLink size={10} />
                                              </a>
                                            )}
                                            {!p.lcLink && !p.gfgLink && (
                                              <a
                                                href={p.practiceLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="link-pill lc"
                                                style={{
                                                  padding: '2px 7px',
                                                  fontSize: '0.7rem',
                                                }}
                                              >
                                                {p.platform}{' '}
                                                <ExternalLink size={10} />
                                              </a>
                                            )}
                                          </div>
                                        </td>
                                        <td>
                                          <a
                                            href={p.ytLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="link-pill yt"
                                          >
                                            <Youtube size={14} /> Video
                                          </a>
                                        </td>
                                        <td>
                                          <a
                                            href={
                                              p.blogLink ||
                                              `https://takeuforward.org/?s=${encodeURIComponent(
                                                p.title
                                              )}`
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                            className="link-pill blog"
                                          >
                                            <BookOpen size={13} /> Blog
                                          </a>
                                        </td>
                                        <td>
                                          <button
                                            className="icon-btn"
                                            style={{
                                              padding: '5px 9px',
                                              fontSize: '0.78rem',
                                            }}
                                            onClick={() => {
                                              setCopied(false);
                                              setSolutionModal(p);
                                            }}
                                          >
                                            <Code2 size={13} /> C++
                                          </button>
                                        </td>
                                        <td>
                                          <span
                                            className={`badge badge-${p.difficulty.toLowerCase()}`}
                                          >
                                            {p.difficulty}
                                          </span>
                                        </td>
                                        <td>
                                          <button
                                            className={`star-btn ${
                                              st.revision ? 'active' : ''
                                            }`}
                                            onClick={() => onToggleRevision(p.id)}
                                            title="Mark for revision"
                                          >
                                            <Star
                                              size={18}
                                              fill={
                                                st.revision ? '#fbbf24' : 'none'
                                              }
                                            />
                                          </button>
                                        </td>
                                        <td>
                                          <button
                                            className="icon-btn"
                                            style={{
                                              padding: '5px 9px',
                                              fontSize: '0.78rem',
                                              borderColor: st.notes
                                                ? 'var(--accent)'
                                                : undefined,
                                            }}
                                            onClick={() =>
                                              setNoteModal({
                                                problemId: p.id,
                                                title: p.title,
                                                text: st.notes || '',
                                              })
                                            }
                                          >
                                            <FileText size={13} />
                                            {st.notes ? 'Edit' : 'Note'}
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>

      {/* C++ Solution Modal (TUF Style) */}
      {solutionModal && (
        <div className="modal-backdrop" onClick={() => setSolutionModal(null)}>
          <div className="modal-box wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {solutionModal.title}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {solutionModal.subtopic} • {solutionModal.difficulty}
                </p>
              </div>
              <button className="icon-btn" onClick={() => setSolutionModal(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="complexity-row">
              <span className="complexity-pill">
                Time: {solutionModal.tc || 'See TUF Blog'}
              </span>
              <span className="complexity-pill">
                Space: {solutionModal.sc || 'See TUF Blog'}
              </span>
              <a
                href={
                  solutionModal.blogLink ||
                  `https://takeuforward.org/?s=${encodeURIComponent(
                    solutionModal.title
                  )}`
                }
                target="_blank"
                rel="noreferrer"
                className="link-pill blog"
              >
                <BookOpen size={13} /> Full TUF Article
              </a>
              <a
                href={solutionModal.ytLink}
                target="_blank"
                rel="noreferrer"
                className="link-pill yt"
              >
                <Youtube size={14} /> Watch Striver
              </a>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div className="card-label" style={{ marginBottom: 6 }}>
                Intuition & Explanation
              </div>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-line',
                }}
              >
                {solutionModal.explanation ||
                  'Use the optimal approach discussed in Striver A2Z. Click "Full TUF Article" above for the complete dry run and brute-to-optimal walkthrough.'}
              </p>
            </div>

            <div className="code-block-wrap">
              <div className="code-block-header">
                <span>C++ Optimal Solution</span>
                <button
                  className="icon-btn"
                  style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => {
                    const code =
                      solutionModal.cppCode ||
                      `// Refer to TUF Blog for full C++ implementation:\n// ${
                        solutionModal.blogLink ||
                        `https://takeuforward.org/?s=${encodeURIComponent(
                          solutionModal.title
                        )}`
                      }`;
                    navigator.clipboard.writeText(code);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  <Copy size={12} /> {copied ? 'Copied!' : 'Copy C++'}
                </button>
              </div>
              <pre className="code-pre">
                <code>
                  {solutionModal.cppCode ||
                    `// Refer to TUF Blog for full C++ implementation:\n// ${
                      solutionModal.blogLink ||
                      `https://takeuforward.org/?s=${encodeURIComponent(
                        solutionModal.title
                      )}`
                    }`}
                </code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {noteModal && (
        <div className="modal-backdrop" onClick={() => setNoteModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  Personal Notes
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {noteModal.title}
                </p>
              </div>
              <button className="icon-btn" onClick={() => setNoteModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="form-group">
              <label>Approach, Edge Cases & Time/Space Complexity</label>
              <textarea
                rows={6}
                placeholder="Write your intuition, optimal approach, or mistakes to avoid..."
                value={noteModal.text}
                onChange={(e) =>
                  setNoteModal({ ...noteModal, text: e.target.value })
                }
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn-secondary" onClick={() => setNoteModal(null)}>
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  onSaveNote(noteModal.problemId, noteModal.text);
                  setNoteModal(null);
                }}
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Problem Modal */}
      {addModalOpen && (
        <div className="modal-backdrop" onClick={() => setAddModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                Add Custom Problem
              </h3>
              <button className="icon-btn" onClick={() => setAddModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label>Topic</label>
                <select
                  value={newProb.topicId}
                  onChange={(e) =>
                    setNewProb({ ...newProb, topicId: e.target.value })
                  }
                >
                  {schedule.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.order}. {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Problem Title</label>
                <input
                  required
                  placeholder="e.g., Kadane's Algorithm"
                  value={newProb.title}
                  onChange={(e) =>
                    setNewProb({ ...newProb, title: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Difficulty & Platform</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select
                    value={newProb.difficulty}
                    onChange={(e) =>
                      setNewProb({ ...newProb, difficulty: e.target.value })
                    }
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <select
                    value={newProb.platform}
                    onChange={(e) =>
                      setNewProb({ ...newProb, platform: e.target.value })
                    }
                  >
                    <option value="LeetCode">LeetCode</option>
                    <option value="GFG">GFG</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Striver YouTube Link (optional)</label>
                <input
                  placeholder="https://youtube.com/..."
                  value={newProb.ytLink}
                  onChange={(e) =>
                    setNewProb({ ...newProb, ytLink: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>LeetCode / GFG Link (optional)</label>
                <input
                  placeholder="https://leetcode.com/problems/..."
                  value={newProb.practiceLink}
                  onChange={(e) =>
                    setNewProb({ ...newProb, practiceLink: e.target.value })
                  }
                />
              </div>
              <button className="btn-primary" style={{ width: '100%' }} type="submit">
                Add Problem to Sheet
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
