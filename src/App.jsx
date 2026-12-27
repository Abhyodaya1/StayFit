import React, { useState, useEffect } from 'react';
import { Home, Dumbbell, Sparkles, Trophy } from 'lucide-react';
import HomeTab from './components/HomeTab';
import GearPlansTab from './components/GearPlansTab';
import TrendsTab from './components/TrendsTab';
import ProgressPoolTab from './components/ProgressPoolTab';
import ActiveWorkoutModal from './components/ActiveWorkoutModal';
import { EXERCISES } from './data/exercises';
import {
  CREW_MEMBERS,
  CREW_JAMS_QUEUE,
  INITIAL_TRENDS_POSTS
} from './data/sampleData';

const DAILY_POINT_CAP = 60;

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [readiness, setReadiness] = useState('maintain');
  const [pointsToday, setPointsToday] = useState(() => {
    const saved = localStorage.getItem('crew_points_today');
    return saved ? Number(saved) : 25;
  });
  const [cheeredIds, setCheeredIds] = useState([]);
  const [userElo, setUserElo] = useState(940);
  const [selectedPlaceId, setSelectedPlaceId] = useState('place-local-gym');

  // Music Crew Jams state
  const [jamIdx, setJamIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [shareJamWithCrew, setShareJamWithCrew] = useState(true);

  // Active Workout Modal state
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [todaySplit, setTodaySplit] = useState('Push');
  const [workoutExercises, setWorkoutExercises] = useState(() =>
    EXERCISES.filter((e) => e.split === 'Push').slice(0, 4)
  );

  // Trends & Journal state
  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem('crew_trends_posts');
    return saved ? JSON.parse(saved) : INITIAL_TRENDS_POSTS;
  });
  const [journalEntries, setJournalEntries] = useState([
    { id: 'j-1', type: 'Win', text: 'Hit 12 clean reps on Dumbbell Bench without shoulder pinch.', date: '2d ago' },
    { id: 'j-2', type: 'Note', text: 'Lat Pulldown feels much better with a 10° lean back.', date: '4d ago' }
  ]);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('crew_points_today', String(pointsToday));
  }, [pointsToday]);

  useEffect(() => {
    localStorage.setItem('crew_trends_posts', JSON.stringify(posts));
  }, [posts]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const awardPoints = (amount, reason) => {
    if (pointsToday >= DAILY_POINT_CAP) {
      showToast(`${reason} logged! Daily cap (60 pts) reached—protect your recovery.`);
      return;
    }
    const next = Math.min(DAILY_POINT_CAP, pointsToday + amount);
    const gained = next - pointsToday;
    setPointsToday(next);
    showToast(`+${gained} pts • ${reason}`);
  };

  const handleCheerFriend = (memberId) => {
    if (cheeredIds.includes(memberId)) return;
    setCheeredIds((prev) => [...prev, memberId]);
    awardPoints(5, 'Cheered crewmate');
  };

  const handleStartRescue = () => {
    setTodaySplit('Pull');
    setWorkoutExercises(EXERCISES.filter((e) => e.split === 'Pull').slice(0, 3));
    setWorkoutOpen(true);
    awardPoints(25, 'Rescue Mission started with Kabir');
  };

  const handleLaunchMappedWorkout = (split, exercises) => {
    setTodaySplit(split);
    setWorkoutExercises(exercises.slice(0, 4));
    setWorkoutOpen(true);
  };

  const handleCompleteWorkout = (summary, shareToTrends) => {
    setWorkoutOpen(false);
    awardPoints(summary.pointsEarned, 'Workout Complete');
    setUserElo((e) => e + 10);

    if (shareToTrends) {
      const newPost = {
        id: `post-${Date.now()}`,
        author: 'You (Arjun)',
        initials: 'AR',
        badge: '🔥 Locked In',
        audience: 'Crew',
        timeAgo: 'Just now',
        type: 'milestone',
        title: `${todaySplit} Session Complete!`,
        subtitle: `${summary.setsCompleted} sets • ${summary.volumeKg} kg total volume`,
        metric: `+${summary.pointsEarned} Crew Pts`,
        caption: 'Logged offline in Active Mode with zero distractions.',
        musicTag: shareJamWithCrew
          ? `${CREW_JAMS_QUEUE[jamIdx].platform} • ${CREW_JAMS_QUEUE[jamIdx].track}`
          : null,
        exifStripped: true,
        faceBlurred: true,
        reactions: { fire: 1, clap: 0, muscle: 0 },
        userReacted: []
      };
      setPosts((prev) => [newPost, ...prev]);
      setActiveTab('trends');
    }
  };

  const handleToggleReaction = (postId, key) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const has = post.userReacted.includes(key);
        return {
          ...post,
          reactions: {
            ...post.reactions,
            [key]: Math.max(0, post.reactions[key] + (has ? -1 : 1))
          },
          userReacted: has
            ? post.userReacted.filter((k) => k !== key)
            : [...post.userReacted, key]
        };
      })
    );
  };

  const currentJam = CREW_JAMS_QUEUE[jamIdx];

  return (
    <div className="min-h-screen obsidian-canvas flex flex-col items-center justify-start sm:py-4">
      {/* Mobile-First Glass Viewport */}
      <div className="w-full max-w-[440px] min-h-screen sm:min-h-[844px] sm:max-h-[900px] sm:rounded-[38px] sm:border sm:border-white/15 sm:shadow-2xl relative flex flex-col overflow-hidden bg-[#0A0D16]/40 backdrop-blur-sm">
        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24 no-scrollbar">
          {activeTab === 'home' && (
            <HomeTab
              crewMembers={CREW_MEMBERS}
              pointsToday={pointsToday}
              dailyPointCap={DAILY_POINT_CAP}
              readiness={readiness}
              setReadiness={setReadiness}
              cheeredIds={cheeredIds}
              onCheerFriend={handleCheerFriend}
              onStartWorkout={() => setWorkoutOpen(true)}
              onStartRescue={handleStartRescue}
              onOpenScanner={() => setActiveTab('gear')}
              currentJam={currentJam}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              onNextJam={() => setJamIdx((i) => (i + 1) % CREW_JAMS_QUEUE.length)}
              onPrevJam={() =>
                setJamIdx((i) => (i - 1 + CREW_JAMS_QUEUE.length) % CREW_JAMS_QUEUE.length)
              }
              shareJamWithCrew={shareJamWithCrew}
              setShareJamWithCrew={setShareJamWithCrew}
              todaySplit={todaySplit}
              todayExercises={workoutExercises}
            />
          )}

          {activeTab === 'gear' && (
            <GearPlansTab
              selectedPlaceId={selectedPlaceId}
              setSelectedPlaceId={setSelectedPlaceId}
              onLaunchMappedWorkout={handleLaunchMappedWorkout}
            />
          )}

          {activeTab === 'trends' && (
            <TrendsTab
              posts={posts}
              onToggleReaction={handleToggleReaction}
              onAddPost={(p) => setPosts((prev) => [p, ...prev])}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressPoolTab
              userElo={userElo}
              journalEntries={journalEntries}
              onAddJournal={(entry) => setJournalEntries((prev) => [entry, ...prev])}
            />
          )}
        </main>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed sm:absolute bottom-24 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-[380px] glass-card-elevated rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#2DD4BF] text-center border-[#2DD4BF]/40 shadow-xl">
            {toast}
          </div>
        )}

        {/* Bottom Frosted Glass Tab Bar */}
        <nav className="absolute bottom-0 inset-x-0 z-30 px-3 pb-3 pt-2 bg-gradient-to-t from-[#0A0D16] via-[#0A0D16]/90 to-transparent">
          <div className="glass-card-elevated rounded-3xl px-2 py-1.5 grid grid-cols-4 gap-1">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'gear', label: 'Gear', icon: Dumbbell },
              { id: 'trends', label: 'Trends', icon: Sparkles },
              { id: 'progress', label: 'Progress', icon: Trophy }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition ${
                    active
                      ? 'bg-[#2DD4BF]/18 text-[#2DD4BF]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Full-Screen Distraction-Free Active Workout Modal */}
      <ActiveWorkoutModal
        isOpen={workoutOpen}
        onClose={() => setWorkoutOpen(false)}
        workoutExercises={workoutExercises}
        onCompleteWorkout={handleCompleteWorkout}
        currentJam={currentJam}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        onNextJam={() => setJamIdx((i) => (i + 1) % CREW_JAMS_QUEUE.length)}
      />
    </div>
  );
}
