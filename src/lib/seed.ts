import { eq } from "drizzle-orm";
import type { TrackyDb } from "@/db";
import * as schema from "@/db/schema";
import { toLocalDateKey, uid } from "@/lib/utils";

function makeCoverSvg(
  from: string,
  to: string,
  label: string,
  sublabel: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="440" viewBox="0 0 800 440">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="440" rx="28" fill="url(#g)"/>
    <circle cx="670" cy="90" r="140" fill="rgba(255,255,255,0.12)"/>
    <circle cx="130" cy="390" r="180" fill="rgba(255,255,255,0.08)"/>
    <rect x="48" y="48" width="136" height="36" rx="18" fill="rgba(255,255,255,0.22)"/>
    <text x="116" y="71" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#ffffff" letter-spacing="0.06em">${sublabel}</text>
    <text x="48" y="310" font-family="system-ui,sans-serif" font-size="44" font-weight="700" fill="#ffffff">${label}</text>
    <rect x="48" y="338" width="120" height="6" rx="3" fill="rgba(255,255,255,0.55)"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function addDays(base: Date, days: number, time = "10:00"): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return `${toLocalDateKey(d)}T${time}`;
}

function addDateOnly(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return toLocalDateKey(d);
}

async function insertInChunks<T>(
  rows: T[],
  chunkSize: number,
  fn: (chunk: T[]) => Promise<unknown>
) {
  for (let i = 0; i < rows.length; i += chunkSize) {
    // biome-ignore lint/performance/noAwaitInLoops: Sequential chunks respect D1 100-parameter limit
    await fn(rows.slice(i, i + chunkSize));
  }
}

export async function seedWorkspaceForUser(
  db: TrackyDb,
  ownerId: string,
  options?: { isDemo?: boolean; name?: string }
): Promise<string> {
  const existing = await db
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.ownerId, ownerId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0].id;
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const workspaceId = uid("ws");

  await db.insert(schema.workspaces).values({
    id: workspaceId,
    ownerId,
    name: options?.name ?? "Tracky Studio",
    timezone: "UTC",
    isDemo: options?.isDemo ?? false,
    createdAt: nowIso,
  });

  // Channels (virtual planning accounts — no API required)
  const chIg = uid("ch");
  const chLi = uid("ch");
  const chX = uid("ch");
  const chTt = uid("ch");

  await db.insert(schema.channels).values([
    {
      id: chIg,
      workspaceId,
      platform: "instagram",
      name: "Tracky Studio",
      handle: "@tracky.studio",
      color: "#E1306C",
      weeklyGoal: 4,
      sortOrder: 0,
      createdAt: nowIso,
    },
    {
      id: chLi,
      workspaceId,
      platform: "linkedin",
      name: "Tracky HQ",
      handle: "company/tracky",
      color: "#0A66C2",
      weeklyGoal: 3,
      sortOrder: 1,
      createdAt: nowIso,
    },
    {
      id: chX,
      workspaceId,
      platform: "x",
      name: "Tracky App",
      handle: "@trackyapp",
      color: "#0F172A",
      weeklyGoal: 5,
      sortOrder: 2,
      createdAt: nowIso,
    },
    {
      id: chTt,
      workspaceId,
      platform: "tiktok",
      name: "Tracky Creators",
      handle: "@tracky.creators",
      color: "#0284C7",
      weeklyGoal: 3,
      sortOrder: 3,
      createdAt: nowIso,
    },
  ]);

  // Content Pillars
  const pEdu = uid("pil");
  const pBts = uid("pil");
  const pPromo = uid("pil");
  const pEngage = uid("pil");
  const pComm = uid("pil");

  await db.insert(schema.contentPillars).values([
    {
      id: pEdu,
      workspaceId,
      name: "Education",
      color: "#1A56F0",
      description: "Actionable tutorials, playbooks, and frameworks.",
      createdAt: nowIso,
    },
    {
      id: pBts,
      workspaceId,
      name: "Behind the Scenes",
      color: "#0891B2",
      description: "Raw workflow glimpses, setup snapshots, and build logs.",
      createdAt: nowIso,
    },
    {
      id: pPromo,
      workspaceId,
      name: "Promotion",
      color: "#7C3AED",
      description: "Launches, offers, feature spotlights, and CTAs.",
      createdAt: nowIso,
    },
    {
      id: pEngage,
      workspaceId,
      name: "Engagement",
      color: "#D97706",
      description: "Polls, hot takes, and conversation starters.",
      createdAt: nowIso,
    },
    {
      id: pComm,
      workspaceId,
      name: "Community",
      color: "#059669",
      description: "Creator spotlights, Q&As, and shoutouts.",
      createdAt: nowIso,
    },
  ]);

  // Idea Groups (matching Buffer-style Kanban columns)
  const grpUnassigned = uid("grp");
  const grpTodo = uid("grp");
  const grpProgress = uid("grp");
  const grpDone = uid("grp");

  await db.insert(schema.ideaGroups).values([
    {
      id: grpUnassigned,
      workspaceId,
      name: "Unassigned",
      sortOrder: 0,
      createdAt: nowIso,
    },
    {
      id: grpTodo,
      workspaceId,
      name: "To Do",
      sortOrder: 1,
      createdAt: nowIso,
    },
    {
      id: grpProgress,
      workspaceId,
      name: "In Progress",
      sortOrder: 2,
      createdAt: nowIso,
    },
    {
      id: grpDone,
      workspaceId,
      name: "Done",
      sortOrder: 3,
      createdAt: nowIso,
    },
  ]);

  const coverBlue = makeCoverSvg(
    "#1A56F0",
    "#08AEEA",
    "Content Playbook",
    "TRACKY"
  );
  const coverDeep = makeCoverSvg(
    "#0F172A",
    "#1A56F0",
    "Weekly Workflow",
    "CAROUSEL"
  );
  const coverCyan = makeCoverSvg(
    "#0284C7",
    "#22D3EE",
    "Creator Desk Setup",
    "BEHIND THE SCENES"
  );
  const coverViolet = makeCoverSvg(
    "#2563EB",
    "#6366F1",
    "Q1 Launch Teaser",
    "CAMPAIGN"
  );

  // Sample Media Assets
  const m1 = uid("med");
  const m2 = uid("med");
  const m3 = uid("med");
  const m4 = uid("med");

  await db.insert(schema.mediaAssets).values([
    {
      id: m1,
      workspaceId,
      r2Key: `demo/${m1}.svg`,
      filename: "content-playbook-cover.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 1420,
      tagsJson: JSON.stringify(["carousel", "brand"]),
      previewUrl: coverBlue,
      createdAt: nowIso,
    },
    {
      id: m2,
      workspaceId,
      r2Key: `demo/${m2}.svg`,
      filename: "weekly-workflow-slide.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 1380,
      tagsJson: JSON.stringify(["workflow", "linkedin"]),
      previewUrl: coverDeep,
      createdAt: nowIso,
    },
    {
      id: m3,
      workspaceId,
      r2Key: `demo/${m3}.svg`,
      filename: "creator-desk-bts.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 1290,
      tagsJson: JSON.stringify(["bts", "reels"]),
      previewUrl: coverCyan,
      createdAt: nowIso,
    },
    {
      id: m4,
      workspaceId,
      r2Key: `demo/${m4}.svg`,
      filename: "q1-launch-teaser.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 1310,
      tagsJson: JSON.stringify(["launch", "promo"]),
      previewUrl: coverViolet,
      createdAt: nowIso,
    },
  ]);

  // Content Items first so we can link converted Idea
  const ci1 = uid("ci");
  const ci2 = uid("ci");
  const ci3 = uid("ci");
  const ci4 = uid("ci");
  const ci5 = uid("ci");
  const ci6 = uid("ci");
  const ci7 = uid("ci");
  const ci8 = uid("ci");

  // Ideas
  const idea1 = uid("idea");
  const idea2 = uid("idea");
  const idea3 = uid("idea");
  const idea4 = uid("idea");
  const idea5 = uid("idea");
  const idea6 = uid("idea");
  const idea7 = uid("idea");
  const idea8 = uid("idea");

  const ideaRows = [
    {
      id: idea1,
      workspaceId,
      groupId: grpUnassigned,
      pillarId: pEngage,
      title: "Hot take: Stop chasing daily posting streaks",
      body: "Break down why 3 intentional posts per week outperform 7 rushed posts across engagement and creator sanity.",
      tagsJson: JSON.stringify(["opinion", "strategy"]),
      coverMediaId: null,
      coverUrl: null,
      convertedContentId: null,
      sortOrder: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea2,
      workspaceId,
      groupId: grpUnassigned,
      pillarId: pComm,
      title: "Ask audience: Favorite planning tool stack?",
      body: "Quick question post asking followers whether they plan content in Notion, spreadsheets, or visual Kanban boards.",
      tagsJson: JSON.stringify(["poll", "community"]),
      coverMediaId: null,
      coverUrl: null,
      convertedContentId: null,
      sortOrder: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea3,
      workspaceId,
      groupId: grpTodo,
      pillarId: pEdu,
      title: "5-slide carousel: Our Weekly Batching Ritual",
      body: "Slide 1 hook: I plan 14 posts in 90 minutes every Monday. Slides 2–4: Pillars, repurposing matrix, and caption templates.",
      tagsJson: JSON.stringify(["carousel", "batching"]),
      coverMediaId: m1,
      coverUrl: coverBlue,
      convertedContentId: null,
      sortOrder: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea4,
      workspaceId,
      groupId: grpTodo,
      pillarId: pPromo,
      title: "Mini launch teaser for Tracky templates pack",
      body: "Short vertical reel showing how a blank caption transforms into a structured LinkedIn + X thread using reusable hooks.",
      tagsJson: JSON.stringify(["reel", "launch"]),
      coverMediaId: m4,
      coverUrl: coverViolet,
      convertedContentId: null,
      sortOrder: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea5,
      workspaceId,
      groupId: grpProgress,
      pillarId: pBts,
      title: "Desk reset & Monday content planning timelapse",
      body: "Raw 20-second clip of coffee, lighting setup, and dragging cards across the calendar board. Zero heavy editing.",
      tagsJson: JSON.stringify(["bts", "tiktok"]),
      coverMediaId: m3,
      coverUrl: coverCyan,
      convertedContentId: null,
      sortOrder: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea6,
      workspaceId,
      groupId: grpProgress,
      pillarId: pEdu,
      title: "Caption hook cheatsheet for B2B founders",
      body: "Compare 5 weak opening lines vs 5 curiosity-driven hooks tailored for LinkedIn scrollers.",
      tagsJson: JSON.stringify(["copywriting", "hooks"]),
      coverMediaId: null,
      coverUrl: null,
      convertedContentId: null,
      sortOrder: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea7,
      workspaceId,
      groupId: grpDone,
      pillarId: pEdu,
      title: "Content repurposing workflow breakdown",
      body: "Show how one core idea branches into Instagram carousel, LinkedIn post, and X thread inside a single card.",
      tagsJson: JSON.stringify(["repurposing", "workflow"]),
      coverMediaId: m2,
      coverUrl: coverDeep,
      convertedContentId: ci1,
      sortOrder: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: idea8,
      workspaceId,
      groupId: grpDone,
      pillarId: pBts,
      title: "Why we ditched spreadsheets for Kanban",
      body: "Honest story comparing rigid rows against visual status boards and drag-to-reschedule calendars.",
      tagsJson: JSON.stringify(["story", "kanban"]),
      coverMediaId: null,
      coverUrl: null,
      convertedContentId: null,
      sortOrder: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
  await insertInChunks(ideaRows, 4, (chunk) =>
    db.insert(schema.ideas).values(chunk)
  );

  const contentRows = [
    {
      id: ci1,
      workspaceId,
      sourceIdeaId: idea7,
      pillarId: pEdu,
      title: "How 1 Core Idea Becomes 4 Platform Posts",
      masterCaption:
        "Most creators burn out because they write from scratch for every platform.\n\nInstead, start with one core concept and tailor the hook + pacing for Instagram, LinkedIn, and X.\n\nSave this workflow for your next batching session.",
      status: "scheduled",
      scheduledAt: addDays(now, 0, "14:00"),
      tagsJson: JSON.stringify(["repurposing", "workflow"]),
      coverUrl: coverDeep,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci2,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pBts,
      title: "Studio Check-In: Planning Next Week's Drop",
      masterCaption:
        "A quick peek at our Monday content review. 4 channels, 5 pillars, and zero frantic last-minute drafts.",
      status: "scheduled",
      scheduledAt: addDays(now, 1, "10:30"),
      tagsJson: JSON.stringify(["bts", "planning"]),
      coverUrl: coverCyan,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci3,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pPromo,
      title: "Launch Announcement: New Template Library",
      masterCaption:
        "We organized our highest-performing hook formulas, CTA prompts, and hashtag sets into one clean vault.\n\nComment 'TEMPLATES' and we'll share the checklist!",
      status: "scheduled",
      scheduledAt: addDays(now, 3, "09:00"),
      tagsJson: JSON.stringify(["launch", "templates"]),
      coverUrl: coverViolet,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci4,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pEngage,
      title: "Quick Poll: Carousel vs Short Video?",
      masterCaption:
        "Creators — which format drove more meaningful replies for you this month?\n\nA) Educational Carousels\nB) Raw 30s Talking Head\nC) Long-form Text Posts",
      status: "ready",
      scheduledAt: addDays(now, 5, "16:00"),
      tagsJson: JSON.stringify(["poll", "engagement"]),
      coverUrl: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci5,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pEdu,
      title: "3 Caption Editing Rules Before You Hit Post",
      masterCaption:
        "1. Cut the first sentence if it just warms up.\n2. Keep paragraphs under 2 lines.\n3. End with one clear question or action.",
      status: "posted",
      scheduledAt: addDays(now, -2, "11:00"),
      tagsJson: JSON.stringify(["writing", "tips"]),
      coverUrl: coverBlue,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci6,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pComm,
      title: "Friday Creator Shoutout Thread",
      masterCaption:
        "Highlighting 3 small studios sharing remarkably thoughtful behind-the-scenes work this week.",
      status: "posted",
      scheduledAt: addDays(now, -4, "15:00"),
      tagsJson: JSON.stringify(["community", "friday"]),
      coverUrl: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci7,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pEdu,
      title: "Content Pillar Balance Matrix Guide",
      masterCaption:
        "Drafting our 40/30/20/10 framework: Education, Behind the Scenes, Engagement, and Promotion.",
      status: "draft",
      scheduledAt: null,
      tagsJson: JSON.stringify(["pillars", "framework"]),
      coverUrl: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: ci8,
      workspaceId,
      sourceIdeaId: null,
      pillarId: pBts,
      title: "Audio & Lighting Gear Checklist",
      masterCaption:
        "Minimal desk kit we rely on for crisp talking-head videos without turning the room into a film set.",
      status: "draft",
      scheduledAt: addDays(now, 7, "13:00"),
      tagsJson: JSON.stringify(["gear", "tiktok"]),
      coverUrl: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
  await insertInChunks(contentRows, 4, (chunk) =>
    db.insert(schema.contentItems).values(chunk)
  );

  await db.insert(schema.channelTargets).values([
    {
      id: uid("tgt"),
      contentItemId: ci1,
      channelId: chIg,
      captionOverride:
        "Swipe through to see how 1 core idea turns into 4 platform-native posts. Save this for Monday batching!",
      hookOverride: "Stop writing from scratch for every app.",
      hashtagsOverride: "#ContentStrategy #SocialMediaTips #CreatorWorkflow",
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci1,
      channelId: chLi,
      captionOverride: null,
      hookOverride: "The real reason content teams burn out isn't volume.",
      hashtagsOverride: "#ContentMarketing #SocialMediaManagement",
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci1,
      channelId: chX,
      captionOverride:
        "1 core idea → 4 posts:\n• IG carousel\n• LinkedIn breakdown\n• X thread\n• 30s TikTok\n\nSame insight, native packaging.",
      hookOverride: null,
      hashtagsOverride: null,
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci2,
      channelId: chTt,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: "#DayInTheLife #ContentCreator",
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci3,
      channelId: chIg,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: "#ContentTemplates #CreatorTools",
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci3,
      channelId: chLi,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: null,
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci4,
      channelId: chX,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: null,
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci5,
      channelId: chLi,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: null,
      status: "posted",
      postedAt: addDays(now, -2, "11:05"),
    },
    {
      id: uid("tgt"),
      contentItemId: ci6,
      channelId: chX,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: null,
      status: "posted",
      postedAt: addDays(now, -4, "15:10"),
    },
    {
      id: uid("tgt"),
      contentItemId: ci7,
      channelId: chIg,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: null,
      status: "pending",
      postedAt: null,
    },
    {
      id: uid("tgt"),
      contentItemId: ci8,
      channelId: chTt,
      captionOverride: null,
      hookOverride: null,
      hashtagsOverride: null,
      status: "pending",
      postedAt: null,
    },
  ]);

  await db.insert(schema.contentItemMedia).values([
    { id: uid("cim"), contentItemId: ci1, mediaAssetId: m2, sortOrder: 0 },
    { id: uid("cim"), contentItemId: ci2, mediaAssetId: m3, sortOrder: 0 },
    { id: uid("cim"), contentItemId: ci3, mediaAssetId: m4, sortOrder: 0 },
    { id: uid("cim"), contentItemId: ci5, mediaAssetId: m1, sortOrder: 0 },
  ]);

  // Tasks (mix of standalone & linked subtasks)
  await db.insert(schema.tasks).values([
    {
      id: uid("tsk"),
      workspaceId,
      contentItemId: ci1,
      title: "Export final slide deck in 4:5 aspect ratio",
      priority: "high",
      dueDate: addDateOnly(now, 0),
      status: "open",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("tsk"),
      workspaceId,
      contentItemId: ci1,
      title: "Double-check LinkedIn line breaks",
      priority: "medium",
      dueDate: addDateOnly(now, 0),
      status: "done",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("tsk"),
      workspaceId,
      contentItemId: ci2,
      title: "Trim B-roll clip to 22 seconds",
      priority: "medium",
      dueDate: addDateOnly(now, 1),
      status: "open",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("tsk"),
      workspaceId,
      contentItemId: null,
      title: "Audit next month's content pillar balance",
      priority: "high",
      dueDate: addDateOnly(now, -1),
      status: "open",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("tsk"),
      workspaceId,
      contentItemId: ci3,
      title: "Prepare cover thumbnail variants",
      priority: "low",
      dueDate: addDateOnly(now, 2),
      status: "open",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("tsk"),
      workspaceId,
      contentItemId: null,
      title: "Archive completed Q4 campaign assets",
      priority: "low",
      dueDate: addDateOnly(now, 4),
      status: "done",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ]);

  // Templates
  await db.insert(schema.templates).values([
    {
      id: uid("tpl"),
      workspaceId,
      pillarId: pEdu,
      name: "Contrarian How-To Carousel",
      platform: "instagram",
      hookPattern: "Stop [common habit]. Do [better alternative] instead.",
      bodyStructure:
        "Slide 2: Why the old habit breaks.\nSlide 3–5: The 3-step replacement.\nSlide 6: Quick recap checklist.",
      ctaPrompt: "Save this post for your next content planning session.",
      createdAt: nowIso,
    },
    {
      id: uid("tpl"),
      workspaceId,
      pillarId: pEdu,
      name: "B2B Founder Story Post",
      platform: "linkedin",
      hookPattern: "6 months ago we struggled with [pain point].",
      bodyStructure:
        "Share the turning point, 3 concrete lessons learned, and one honest mistake you'd avoid today.",
      ctaPrompt: "What's the biggest lesson your team learned this quarter?",
      createdAt: nowIso,
    },
    {
      id: uid("tpl"),
      workspaceId,
      pillarId: pEngage,
      name: "This or That Poll",
      platform: "x",
      hookPattern: "Honest question for [audience]:",
      bodyStructure:
        "Option A: [classic approach]\nOption B: [modern approach]\nDrop your pick + why in one line.",
      ctaPrompt: "I'll summarize the top takeaways tomorrow.",
      createdAt: nowIso,
    },
    {
      id: uid("tpl"),
      workspaceId,
      pillarId: pBts,
      name: "30s Behind-the-Scenes Clip",
      platform: "tiktok",
      hookPattern: "Here is what actually happens before [final output]...",
      bodyStructure:
        "0–3s: Hook shot.\n3–18s: Fast process montage.\n18–25s: Final reveal.",
      ctaPrompt: "Follow for more unpolished workflow breakdowns.",
      createdAt: nowIso,
    },
  ]);

  // Hashtag Sets
  await db.insert(schema.hashtagSets).values([
    {
      id: uid("hs"),
      workspaceId,
      pillarId: pEdu,
      name: "Content Strategy Core",
      hashtags:
        "#ContentStrategy #SocialMediaTips #ContentPlanning #CreatorWorkflow #BatchCreating",
      createdAt: nowIso,
    },
    {
      id: uid("hs"),
      workspaceId,
      pillarId: pBts,
      name: "Behind the Scenes",
      hashtags:
        "#BehindTheScenes #StudioLife #DayInTheLife #BuildInPublic #CreatorDesk",
      createdAt: nowIso,
    },
    {
      id: uid("hs"),
      workspaceId,
      pillarId: pPromo,
      name: "Launch & Growth",
      hashtags:
        "#ProductLaunch #CreatorTools #MarketingTips #DigitalStudio #SmallBusinessTips",
      createdAt: nowIso,
    },
  ]);

  return workspaceId;
}
