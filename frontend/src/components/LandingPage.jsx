import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Flame,
  Sparkles,
  Target,
} from 'lucide-react';
import { SLIDESHOW_IMAGES } from '../data/quotesData';
import { diffDaysISO, formatShortDate, getTodayISO } from '../utils/dateUtils';

export default function LandingPage({
  schedule,
  problems,
  progress,
  onNavigate,
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const todayISO = getTodayISO();
  const todayTopic =
    schedule.find((t) => todayISO >= t.startDate && todayISO <= t.endDate) ||
    schedule[0];

  const todayProblems = todayTopic
    ? problems.filter((p) => p.topicId === todayTopic.id)
    : [];
  const todaySolved = todayProblems.filter((p) => progress[p.id]?.solved).length;
  const totalSolved = problems.filter((p) => progress[p.id]?.solved).length;

  const lastScheduleDate = schedule[schedule.length - 1]?.endDate || '2027-02-12';
  const daysLeftInPlan =
    todayISO <= lastScheduleDate ? diffDaysISO(todayISO, lastScheduleDate) : 0;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % SLIDESHOW_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const currentSlide = SLIDESHOW_IMAGES[slideIdx];
  const prevSlide = () =>
    setSlideIdx((i) => (i - 1 + SLIDESHOW_IMAGES.length) % SLIDESHOW_IMAGES.length);
  const nextSlide = () =>
    setSlideIdx((i) => (i + 1) % SLIDESHOW_IMAGES.length);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') prevSlide();
      else if (e.key === 'ArrowRight') nextSlide();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="landing-pinterest">
      {/* Aesthetic Hero */}
      <section className="pin-hero">
        <div className="pin-hero-bg" />
        <div className="container pin-hero-inner">
          <div className="pin-badge">
            <Sparkles size={13} />
            A2Z DSA • VISION BOARD &amp; DAILY GRIND
          </div>

          <h1>
            2027 Will Be <span>My Year.</span>
          </h1>

          <p className="pin-sub">
            Only 6 months left. Block out the noise, trust the process, and finish what
            you started.
          </p>

          <div className="pin-stats-strip">
            <div className="pin-stat-pill">
              <Clock size={15} style={{ color: 'var(--accent)' }} />
              <span>
                <strong>{daysLeftInPlan}</strong> days left in A2Z Plan
              </span>
            </div>
            <div className="pin-stat-pill">
              <Flame size={15} style={{ color: 'var(--accent)' }} />
              <span>
                <strong>{totalSolved}</strong> / {problems.length} solved
              </span>
            </div>
            {todayTopic && (
              <div className="pin-stat-pill">
                <Target size={15} style={{ color: 'var(--green)' }} />
                <span>
                  Today ({formatShortDate(todayISO)}):{' '}
                  <strong>{todayTopic.name}</strong> ({todaySolved}/
                  {todayProblems.length})
                </span>
              </div>
            )}
          </div>

          <div className="hero-ctas" style={{ marginTop: 26, marginBottom: 0 }}>
            <button className="btn-primary pin-cta" onClick={() => onNavigate('sheet')}>
              Start Today&apos;s Grind <ArrowRight size={17} />
            </button>
            <button className="btn-secondary" onClick={() => onNavigate('schedule')}>
              <Calendar size={16} /> View Schedule
            </button>
          </div>
        </div>
      </section>

      {/* Clean Slideshow Only */}
      <section className="container" style={{ paddingTop: 36, paddingBottom: 64 }}>
        <div
          className="slideshow-stage"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <img
            src={currentSlide.src}
            alt=""
            className="slideshow-blur-bg"
            aria-hidden="true"
          />
          <div className="slideshow-backdrop" />

          <img
            key={currentSlide.id}
            src={currentSlide.src}
            alt={currentSlide.label}
            className="slideshow-img"
          />
        </div>

        <div className="slide-dots">
          {SLIDESHOW_IMAGES.map((s, idx) => (
            <button
              key={s.id}
              className={`slide-dot ${idx === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(idx)}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
