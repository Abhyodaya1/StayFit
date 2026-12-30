import { getDb } from '../database';
import {
  AppearancePrefs,
  CrewMemberRow,
  GymPoolMemberRow,
  PulseAudience,
  PulseCommentRow,
  PulsePostRow,
  PulseReaction,
  TargetRow,
} from '../../types/models';

export const DEFAULT_APPEARANCE: AppearancePrefs = {
  preset: 'Lime',
  bgColor: '#0E1012',
  textColor: '#F4F1EA',
  accentColor: '#FF6A3D',
  limeColor: '#FF6A3D',
  orchidColor: '#FF3D6E',
  lavenderColor: '#F4F1EA',
  deepPurpleColor: '#0E1012',
  headingFont: 'Space Grotesk',
  bodyFont: 'Inter',
  numericFont: 'JetBrains Mono',
  todayBlocks: [
    { id: 'elo_pill', label: 'ELO & Streak Pill', visible: true },
    { id: 'readiness_pill', label: 'Protect / Maintain / Progress', visible: true },
    { id: 'session_hero', label: "Today's Session Hero", visible: true },
    { id: 'crew_strip', label: 'Your Crew & Weekly Rings', visible: true },
    { id: 'music_strip', label: 'Crew Jams Mini-Player', visible: true },
  ],
  grindShowAnimation: true,
  grindShowTimerBar: true,
  grindShowMusicPill: true,
  showXpStrip: true,
  showStreak: true,
  showStickers: true,
  showCelebrations: true,
  hidePulseTab: false,
  hideProgressTab: false,
};

export const crewRepo = {
  async getCrew(): Promise<CrewMemberRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT * FROM crew_members ORDER BY sessions_done DESC');
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      avatarKey: r.avatar_key,
      sessionsDone: Number(r.sessions_done),
      weeklyGoal: Number(r.weekly_goal),
      cheered: Boolean(r.cheered),
      note: r.note || '',
    }));
  },

  async cheerMember(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE crew_members SET cheered = 1 WHERE id = ?', [id]);
  },

  async cheerAll(): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE crew_members SET cheered = 1');
  },

  async getPulsePosts(): Promise<PulsePostRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT * FROM pulse_posts');
    return rows.map((r: any) => ({
      id: r.id,
      authorAlias: r.author_alias,
      avatarKey: r.avatar_key,
      audience: (r.audience || 'Everyone') as PulseAudience,
      kind: (r.kind || 'feed') as 'feed' | 'reel',
      tag: r.tag || '',
      caption: r.caption,
      mediaKey: r.media_key ?? null,
      placeName: r.place_name || 'Local Gym',
      timeAgo: r.time_ago || 'Just now',
      userReaction: (r.user_reaction || null) as PulseReaction | null,
      isSaved: Boolean(r.is_saved),
      isMine: Boolean(r.is_mine),
    }));
  },

  async addPulsePost(post: Omit<PulsePostRow, 'id' | 'userReaction' | 'isSaved' | 'isMine'>): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO pulse_posts (id, author_alias, avatar_key, audience, kind, tag, caption, media_key, place_name, time_ago, user_reaction, is_saved, is_mine)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, 1)`,
      [
        `pulse-${Date.now()}`,
        post.authorAlias,
        post.avatarKey,
        post.audience,
        post.kind,
        post.tag,
        post.caption,
        post.mediaKey,
        post.placeName,
        post.timeAgo,
      ]
    );
  },

  async setReaction(postId: string, reaction: PulseReaction | null): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE pulse_posts SET user_reaction = ? WHERE id = ?', [reaction, postId]);
  },

  async toggleSavePost(postId: string): Promise<void> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT is_saved FROM pulse_posts WHERE id = ?', [postId]);
    const next = row && row.is_saved ? 0 : 1;
    await db.runAsync('UPDATE pulse_posts SET is_saved = ? WHERE id = ?', [next, postId]);
  },

  async getComments(postId?: string): Promise<PulseCommentRow[]> {
    const db = await getDb();
    const rows = postId
      ? await db.getAllAsync('SELECT * FROM pulse_comments WHERE post_id = ?', [postId])
      : await db.getAllAsync('SELECT * FROM pulse_comments');
    return rows.map((r: any) => ({
      id: r.id,
      postId: r.post_id,
      authorAlias: r.author_alias,
      text: r.text,
      timeAgo: r.time_ago,
    }));
  },

  async addComment(postId: string, authorAlias: string, text: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO pulse_comments (id, post_id, author_alias, text, time_ago)
       VALUES (?, ?, ?, ?, 'Just now')`,
      [`cmt-${Date.now()}`, postId, authorAlias, text]
    );
  },

  async getTargets(): Promise<TargetRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT * FROM targets');
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      currentVal: Number(r.current_val),
      targetVal: Number(r.target_val),
      unit: r.unit || '',
      achieved: Boolean(r.achieved),
    }));
  },

  async addTarget(title: string, currentVal: number, targetVal: number, unit: string): Promise<void> {
    const db = await getDb();
    const achieved = currentVal >= targetVal ? 1 : 0;
    await db.runAsync(
      `INSERT INTO targets (id, title, current_val, target_val, unit, achieved)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [`tgt-${Date.now()}`, title, currentVal, targetVal, unit, achieved]
    );
  },

  async toggleTargetAchieved(id: string): Promise<void> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT achieved FROM targets WHERE id = ?', [id]);
    const next = row && row.achieved ? 0 : 1;
    await db.runAsync('UPDATE targets SET achieved = ? WHERE id = ?', [next, id]);
  },

  async getGymPool(): Promise<GymPoolMemberRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT * FROM gym_pool');
    return rows.map((r: any) => ({
      id: r.id,
      alias: r.alias,
      experienceTag: r.experience_tag,
      windowLabel: (r.window_label || 'Morning') as 'Morning' | 'Evening',
      placeId: r.place_id,
      connected: Boolean(r.connected),
    }));
  },

  async togglePoolConnect(id: string): Promise<void> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT connected FROM gym_pool WHERE id = ?', [id]);
    const next = row && row.connected ? 0 : 1;
    await db.runAsync('UPDATE gym_pool SET connected = ? WHERE id = ?', [next, id]);
  },

  async getAppearance(): Promise<AppearancePrefs> {
    const db = await getDb();
    const row: any = await db.getFirstAsync("SELECT value FROM settings WHERE key = 'appearance_json'");
    if (!row?.value) return DEFAULT_APPEARANCE;
    try {
      return { ...DEFAULT_APPEARANCE, ...JSON.parse(row.value) };
    } catch {
      return DEFAULT_APPEARANCE;
    }
  },

  async saveAppearance(prefs: AppearancePrefs): Promise<void> {
    const db = await getDb();
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('appearance_json', ?)", [
      JSON.stringify(prefs),
    ]);
  },
};
