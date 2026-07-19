const categories = [
  {
    name: "Morning",
    icon: "🌅",
    missions: [
      { id: "wake", title: "Wake up before 6:00", note: "Get out of bed within 10 minutes.", xp: 8 },
      { id: "no-phone", title: "No phone after alarm", note: "Do not start the day scrolling like a hostage.", xp: 3 },
      { id: "hygiene", title: "Morning hygiene", note: "Brush teeth and shower or wash properly.", xp: 3 },
      { id: "hair", title: "Hair care", note: "Complete your scheduled hair routine.", xp: 2 },
      { id: "plan", title: "Plan the day", note: "Review priorities and today’s missions.", xp: 4 }
    ]
  },
  {
    name: "Career",
    icon: "💼",
    missions: [
      { id: "work", title: "Complete required work", note: "Work your planned hours with real focus.", xp: 15 },
      { id: "jobs", title: "Five job applications", note: "Quality applications, not five garbage clicks.", xp: 7 },
      { id: "skill", title: "Skill improvement", note: "30 minutes of coding, IT, German, or career study.", xp: 3 }
    ]
  },
  {
    name: "Health",
    icon: "⚔️",
    missions: [
      { id: "steps", title: "Walk 10,000 steps", note: "Move enough to prove you are not furniture.", xp: 8 },
      { id: "train", title: "Train for 30 minutes", note: "Gym, home workout, running, or serious movement.", xp: 7 },
      { id: "water", title: "Drink four bottles of water", note: "Default target: about 2 litres.", xp: 5 },
      { id: "calories", title: "Stay within calorie target", note: "Use your configured healthy target.", xp: 6 },
      { id: "no-snacks", title: "No uncontrolled snacks", note: "Planned food only. No random goblin eating.", xp: 2 },
      { id: "skyr", title: "Eat Skyr or protein alternative", note: "Hit a simple protein anchor.", xp: 2 }
    ]
  },
  {
    name: "Life",
    icon: "🏠",
    missions: [
      { id: "family", title: "Call family", note: "Have a genuine conversation.", xp: 4 },
      { id: "clean", title: "Reset your room", note: "Ten minutes of cleaning and organization.", xp: 3 },
      { id: "prepare", title: "Prepare tomorrow", note: "Clothes, bag, food, and priorities ready.", xp: 3 },
      { id: "sleep", title: "Be in bed on time", note: "Default target: 22:00.", xp: 5 }
    ]
  },
  {
    name: "Controlled Entertainment",
    icon: "🎮",
    missions: [
      { id: "chess", title: "Play one full chess game", note: "Finish the match. No rage quitting, clown.", xp: 3 },
      { id: "anime", title: "Watch one anime episode", note: "One planned episode as a reward.", xp: 3 },
      { id: "stop-entertainment", title: "Stop entertainment on time", note: "Do not turn one episode into a sunrise documentary.", xp: 4 }
    ]
  }
];

const penalties = [
  { id: "penalty-snack", title: "Unplanned snacks", note: "Log only when it actually happens.", xp: -2 },
  { id: "penalty-overeat", title: "Significant overeating", note: "A real binge, not one extra carrot.", xp: -4 },
  { id: "penalty-late", title: "Stayed awake past limit", note: "Missed bedtime without a valid reason.", xp: -5 },
  { id: "penalty-skip", title: "Skipped work without reason", note: "Avoiding important work entirely.", xp: -8 },
  { id: "penalty-entertainment", title: "Too much anime or gaming", note: "Entertainment went beyond the plan.", xp: -3 }
];

const allMissions = [...categories.flatMap(c => c.missions), ...penalties];

const STORAGE_KEY = "primeAlexStateV1";
const SETTINGS_KEY = "primeAlexSettingsV1";

const defaultSettings = {
  wakeTime: "06:00",
  bedtime: "22:00",
  calorieTarget: 1600,
  waterBottles: 4
};

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const state = raw ? JSON.parse(raw) : {
    days: {},
    lifetimeXp: 0,
    coins: 0,
    streak: 0,
    lastPerfectDate: null
  };
  if (!state.days[todayKey()]) state.days[todayKey()] = {};
  return state;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadSettings() {
  return { ...defaultSettings, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")) };
}

let state = loadState();
let settings = loadSettings();

function currentDay() {
  const key = todayKey();
  if (!state.days[key]) state.days[key] = {};
  return state.days[key];
}

function calculateScore(day = currentDay()) {
  return Math.max(0, allMissions.reduce((sum, m) => sum + (day[m.id] ? m.xp : 0), 0));
}

function positiveScore(day = currentDay()) {
  return categories.flatMap(c => c.missions).reduce((sum, m) => sum + (day[m.id] ? m.xp : 0), 0);
}

function getRank(score) {
  if (score === 100) return ["PRIME ALEX", "Perfect day. Maximum discipline."];
  if (score >= 90) return ["ELITE", "You are operating above normal human settings."];
  if (score >= 75) return ["WARRIOR", "Strong day. Keep the machine moving."];
  if (score >= 60) return ["PRODUCTIVE", "Solid work. Not legendary, but respectable."];
  if (score >= 40) return ["SURVIVOR", "The day is alive. Rescue it."];
  return ["DEFEATED", "Right now the day is beating your ass."];
}

function updateStreak() {
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    const key = todayKey(d);
    const score = calculateScore(state.days[key] || {});
    if (score >= 75) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      if (i === 0) {
        d.setDate(d.getDate() - 1);
        continue;
      }
      break;
    }
  }
  state.streak = streak;
}

function render() {
  const score = calculateScore();
  const [rank, message] = getRank(score);
  updateStreak();

  document.getElementById("dateLabel").textContent =
    new Intl.DateTimeFormat("en", { weekday: "long", month: "short", day: "numeric" }).format(new Date()).toUpperCase();
  document.getElementById("xpValue").textContent = score;
  document.getElementById("progressRing").style.setProperty("--value", Math.min(score, 100));
  document.getElementById("rankBadge").textContent = rank;
  document.getElementById("heroMessage").textContent = message;
  document.getElementById("heroSubtext").textContent =
    score >= 75 ? "Daily target achieved. Push for perfection." : `${75 - score} XP until Warrior rank.`;
  document.getElementById("streakValue").textContent = state.streak;
  document.getElementById("coinValue").textContent = state.coins;
  document.getElementById("lifetimeValue").textContent = state.lifetimeXp;
  document.getElementById("levelValue").textContent = Math.floor(state.lifetimeXp / 500) + 1;

  const container = document.getElementById("missionContainer");
  container.innerHTML = "";

  categories.forEach(category => {
    const completedXp = category.missions.reduce((s, m) => s + (currentDay()[m.id] ? m.xp : 0), 0);
    const totalXp = category.missions.reduce((s, m) => s + m.xp, 0);

    const section = document.createElement("section");
    section.className = "category";
    section.innerHTML = `
      <div class="category-head">
        <div class="category-title"><span>${category.icon}</span><span>${category.name}</span></div>
        <small>${completedXp}/${totalXp} XP</small>
      </div>
      <div class="mission-list">
        ${category.missions.map(m => missionMarkup(m)).join("")}
      </div>`;
    container.appendChild(section);
  });

  const penaltySection = document.createElement("section");
  penaltySection.className = "category";
  penaltySection.innerHTML = `
    <div class="category-head">
      <div class="category-title"><span>☠️</span><span>Penalties</span></div>
      <small>Log honestly</small>
    </div>
    <div class="mission-list">
      ${penalties.map(m => missionMarkup(m, true)).join("")}
    </div>`;
  container.appendChild(penaltySection);

  document.querySelectorAll(".mission-check").forEach(btn => {
    btn.addEventListener("click", () => toggleMission(btn.dataset.id));
  });

  saveState();
}

function missionMarkup(m, penalty = false) {
  const done = !!currentDay()[m.id];
  let title = m.title;
  let note = m.note;
  if (m.id === "wake") title = `Wake up before ${settings.wakeTime}`;
  if (m.id === "sleep") title = `Be in bed by ${settings.bedtime}`;
  if (m.id === "water") title = `Drink ${settings.waterBottles} bottles of water`;
  if (m.id === "calories") note = `Current target: ${settings.calorieTarget} kcal.`;

  return `
    <article class="mission ${done ? "completed" : ""} ${penalty ? "penalty" : ""}">
      <button class="mission-check" data-id="${m.id}" aria-label="Toggle ${title}">✓</button>
      <div class="mission-copy">
        <strong>${title}</strong>
        <small>${note}</small>
      </div>
      <span class="xp-chip">${m.xp > 0 ? "+" : ""}${m.xp} XP</span>
    </article>`;
}

function toggleMission(id) {
  const day = currentDay();
  const mission = allMissions.find(m => m.id === id);
  const wasDone = !!day[id];
  day[id] = !wasDone;

  if (!wasDone) {
    if (mission.xp > 0) {
      state.lifetimeXp += mission.xp;
      state.coins += Math.max(1, Math.round(mission.xp / 2));
      showToast(`+${mission.xp} XP earned`);
      navigator.vibrate?.(35);
    } else {
      showToast(`${mission.xp} XP penalty logged`);
    }
  } else if (mission.xp > 0) {
    state.lifetimeXp = Math.max(0, state.lifetimeXp - mission.xp);
    state.coins = Math.max(0, state.coins - Math.max(1, Math.round(mission.xp / 2)));
  }

  render();
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 1700);
}

function openModal(title, eyebrow, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalEyebrow").textContent = eyebrow;
  document.getElementById("modalContent").innerHTML = html;
  document.getElementById("modal").showModal();
}

function openHistory() {
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = todayKey(d);
    const score = calculateScore(state.days[key] || {});
    const [rank] = getRank(score);
    rows.push(`
      <div class="history-row">
        <div>
          <strong>${new Intl.DateTimeFormat("en", { weekday:"short", month:"short", day:"numeric" }).format(d)}</strong>
          <small>${rank}</small>
        </div>
        <strong>${score} XP</strong>
      </div>`);
  }

  const avg = Math.round(rows.reduce ? Array.from({length:7}, (_,i) => {
    const d = new Date(); d.setDate(d.getDate()-i);
    return calculateScore(state.days[todayKey(d)] || {});
  }).reduce((a,b)=>a+b,0) / 7 : 0);

  openModal("History", "LAST 7 DAYS", `
    <div class="stat-grid">
      <div class="stat-card"><small>7 DAY AVERAGE</small><strong>${avg} XP</strong></div>
      <div class="stat-card"><small>CURRENT STREAK</small><strong>${state.streak} days</strong></div>
    </div>
    <div class="history-list">${rows.join("")}</div>`);
}

function openProfile() {
  const level = Math.floor(state.lifetimeXp / 500) + 1;
  const nextLevelXp = level * 500;
  openModal("Profile", "PLAYER STATUS", `
    <div class="stat-grid">
      <div class="stat-card"><small>LEVEL</small><strong>${level}</strong></div>
      <div class="stat-card"><small>COINS</small><strong>${state.coins}</strong></div>
      <div class="stat-card"><small>LIFETIME XP</small><strong>${state.lifetimeXp}</strong></div>
      <div class="stat-card"><small>NEXT LEVEL</small><strong>${Math.max(0, nextLevelXp - state.lifetimeXp)} XP</strong></div>
    </div>
    <div class="history-list">
      <div class="history-row"><span>🏅 Warrior</span><strong>${state.streak >= 3 ? "Unlocked" : "3 day streak"}</strong></div>
      <div class="history-row"><span>🔥 Relentless</span><strong>${state.streak >= 7 ? "Unlocked" : "7 day streak"}</strong></div>
      <div class="history-row"><span>👑 Prime Alex</span><strong>${calculateScore() === 100 ? "Unlocked" : "Reach 100 XP"}</strong></div>
    </div>`);
}

function openSaveDay() {
  const remaining = categories.flatMap(c => c.missions)
    .filter(m => !currentDay()[m.id])
    .sort((a,b) => b.xp - a.xp)
    .slice(0, 5);

  openModal("Save the Day", "EMERGENCY MODE", remaining.length ? `
    <p style="color:var(--muted);margin-bottom:14px;">Do these first. Highest XP, lowest nonsense.</p>
    <div class="history-list">
      ${remaining.map(m => `<div class="history-row"><div><strong>${m.title}</strong><small>${m.note}</small></div><strong>+${m.xp}</strong></div>`).join("")}
    </div>` : `<div class="empty">Everything is done. You absolute machine.</div>`);
}

function openSettings() {
  openModal("Settings", "CUSTOMIZE", `
    <div class="settings-list">
      <div class="setting-row"><label>Wake-up deadline</label><input id="wakeInput" type="time" value="${settings.wakeTime}"></div>
      <div class="setting-row"><label>Bedtime</label><input id="bedInput" type="time" value="${settings.bedtime}"></div>
      <div class="setting-row"><label>Daily calorie target</label><input id="calorieInput" type="number" min="1200" max="4000" value="${settings.calorieTarget}"></div>
      <div class="setting-row"><label>Water bottles</label><input id="waterInput" type="number" min="1" max="10" value="${settings.waterBottles}"></div>
    </div>
    <button class="primary-btn" id="saveSettings">Save settings</button>
    <button class="danger-btn" id="clearData">Clear all app data</button>`);
  setTimeout(() => {
    document.getElementById("saveSettings").onclick = () => {
      settings = {
        wakeTime: document.getElementById("wakeInput").value,
        bedtime: document.getElementById("bedInput").value,
        calorieTarget: Number(document.getElementById("calorieInput").value),
        waterBottles: Number(document.getElementById("waterInput").value)
      };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      document.getElementById("modal").close();
      render();
      showToast("Settings saved");
    };
    document.getElementById("clearData").onclick = () => {
      if (confirm("Delete all progress, history, XP, and coins?")) {
        localStorage.removeItem(STORAGE_KEY);
        state = loadState();
        document.getElementById("modal").close();
        render();
        showToast("Data cleared");
      }
    };
  }, 0);
}

document.getElementById("closeModal").onclick = () => document.getElementById("modal").close();
document.getElementById("historyBtn").onclick = openHistory;
document.getElementById("saveDayBtn").onclick = openSaveDay;
document.getElementById("settingsBtn").onclick = openSettings;
document.getElementById("resetBtn").onclick = () => {
  if (confirm("Reset today’s missions? Lifetime XP will be adjusted.")) {
    const earned = positiveScore();
    state.lifetimeXp = Math.max(0, state.lifetimeXp - earned);
    state.days[todayKey()] = {};
    render();
    showToast("Today reset");
  }
};

document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    if (btn.dataset.view === "history") openHistory();
    if (btn.dataset.view === "profile") openProfile();
  });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
}

render();
