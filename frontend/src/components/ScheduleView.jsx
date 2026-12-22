import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { diffDaysISO, getTodayISO, getTopicStatus } from '../utils/dateUtils';

export default function ScheduleView({
  schedule,
  problems,
  progress,
  onUpdateTopic,
  onMoveTopic,
  onDeleteTopic,
  onAddTopic,
  onShiftAllDates,
  onResetSchedule,
}) {
  const todayISO = getTodayISO();

  return (
    <div className="page-wrap container">
      <div className="schedule-actions-bar">
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            Editable DSA Schedule
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Pre-loaded from your handwritten plan (20 Dec 2026 → 12 Feb 2027). Edit
            any topic name, start/end date, reorder, or shift dates anytime.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button className="btn-secondary" onClick={() => onShiftAllDates(-1)}>
            Shift All -1 Day
          </button>
          <button className="btn-secondary" onClick={() => onShiftAllDates(1)}>
            Shift All +1 Day
          </button>
          <button className="btn-primary" onClick={onAddTopic}>
            <CalendarPlus size={15} /> Add Topic
          </button>
          <button
            className="btn-secondary"
            style={{ color: 'var(--red)' }}
            onClick={onResetSchedule}
          >
            <RotateCcw size={15} /> Reset Plan
          </button>
        </div>
      </div>

      <div className="dash-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="problem-table-wrap" style={{ borderTop: 'none' }}>
          <table className="problem-table">
            <thead>
              <tr>
                <th style={{ width: 55 }}>No.</th>
                <th>Topic</th>
                <th style={{ width: 155 }}>Start Date</th>
                <th style={{ width: 155 }}>End Date</th>
                <th style={{ width: 95 }}>Duration</th>
                <th style={{ width: 105 }}>Progress</th>
                <th style={{ width: 105 }}>Status</th>
                <th style={{ width: 135 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((topic, idx) => {
                const topicProbs = problems.filter((p) => p.topicId === topic.id);
                const solved = topicProbs.filter(
                  (p) => progress[p.id]?.solved
                ).length;
                const status = getTopicStatus(
                  topic,
                  solved,
                  topicProbs.length,
                  todayISO
                );
                const days = diffDaysISO(topic.startDate, topic.endDate);

                return (
                  <tr
                    key={topic.id}
                    className={status.label === 'Today' ? 'row-solved' : ''}
                  >
                    <td>
                      <span className="topic-num">{idx + 1}</span>
                    </td>
                    <td>
                      <input
                        className="inline-input"
                        style={{ width: '100%', minWidth: 160, fontWeight: 600 }}
                        value={topic.name}
                        onChange={(e) =>
                          onUpdateTopic(topic.id, { name: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        className="inline-input"
                        value={topic.startDate}
                        onChange={(e) =>
                          onUpdateTopic(topic.id, {
                            startDate: e.target.value,
                            endDate:
                              e.target.value > topic.endDate
                                ? e.target.value
                                : topic.endDate,
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        className="inline-input"
                        value={topic.endDate}
                        min={topic.startDate}
                        onChange={(e) =>
                          onUpdateTopic(topic.id, { endDate: e.target.value })
                        }
                      />
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                      {days} {days === 1 ? 'day' : 'days'}
                    </td>
                    <td style={{ fontWeight: 700 }}>
                      {solved} / {topicProbs.length}
                    </td>
                    <td>
                      <span className={`badge ${status.cls}`}>{status.label}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button
                          className="icon-btn"
                          style={{ padding: '5px 7px' }}
                          disabled={idx === 0}
                          onClick={() => onMoveTopic(idx, -1)}
                          title="Move Up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          className="icon-btn"
                          style={{ padding: '5px 7px' }}
                          disabled={idx === schedule.length - 1}
                          onClick={() => onMoveTopic(idx, 1)}
                          title="Move Down"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          className="icon-btn"
                          style={{ padding: '5px 7px', color: 'var(--red)' }}
                          onClick={() => onDeleteTopic(topic.id)}
                          title="Delete Topic"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
