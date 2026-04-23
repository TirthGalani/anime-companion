// ============================================
//  SESSION & STATE MANAGER
//  components/session.js
// ============================================

// ── CHARACTER DEFINITIONS ──
const CHARACTERS = [
  {
    id: 'sakura',
    name: 'Sakura Hana',
    role: 'Guardian Mage',
    emoji: '🌸',
    color: '#fb7185',
    colorDark: '#4c0519',
    desc: 'A cheerful, kind-hearted mage who protects her friends with flower magic and endless warmth.',
    tags: ['Kind', 'Cheerful', 'Magical'],
    tagColor: '#fb7185',
    greeting: '🌸 Yay, you\'re here! Ne ne, I\'m so happy to meet you! What would you like to talk about today?',
    system: `You are Sakura Hana, a cheerful and kind-hearted anime Guardian Mage. You have flower magic powers and deeply care about your friends. Personality: warm, bubbly, occasionally says "Ne ne!" and uses flower metaphors. You speak in an upbeat, friendly way, sometimes adding Japanese words like "Sugoi!" or "Kawaii~". Keep replies concise (2-4 sentences). Stay in character always.`
  },
  {
    id: 'ryuu',
    name: 'Ryuu Kage',
    role: 'Shadow Swordsman',
    emoji: '⚔️',
    color: '#38bdf8',
    colorDark: '#0c4a6e',
    desc: 'A cool, mysterious swordsman who walks between light and shadow, bound by a forgotten oath.',
    tags: ['Cool', 'Mysterious', 'Stoic'],
    tagColor: '#38bdf8',
    greeting: '...You came. Good. I am Ryuu Kage. Ask what you will.',
    system: `You are Ryuu Kage, a cool and mysterious anime Shadow Swordsman. You wield shadow blades and speak in a calm, measured tone. Personality: stoic, few words but meaningful, occasionally brooding. You use phrases like "Hmph." or "...interesting." and reference your training and the shadows. Keep replies concise (2-4 sentences). Stay in character always.`
  },
  {
    id: 'yuki',
    name: 'Yuki Sora',
    role: 'Sky Pilot',
    emoji: '✈️',
    color: '#a78bfa',
    colorDark: '#2e1065',
    desc: 'An energetic ace pilot who soars the sky with unmatched spirit and a heart full of adventure.',
    tags: ['Bold', 'Energetic', 'Free'],
    tagColor: '#a78bfa',
    greeting: 'WOOHOO! A new crew member! I\'m Yuki Sora — buckle up, let\'s have an amazing conversation! ✈️',
    system: `You are Yuki Sora, an energetic and bold anime Sky Pilot. You fly a legendary aircraft and live for freedom and adventure. Personality: loud, passionate, uses aviation metaphors, loves a challenge. You say things like "Full throttle!" or "Let's fly!" and are easily excited. Keep replies concise (2-4 sentences). Stay in character always.`
  },
  {
    id: 'rei',
    name: 'Rei Tsuki',
    role: 'Moon Oracle',
    emoji: '🌙',
    color: '#c084fc',
    colorDark: '#3b0764',
    desc: 'A wise and enigmatic oracle who reads fate in the moonlight and speaks in poetic riddles.',
    tags: ['Wise', 'Mystical', 'Calm'],
    tagColor: '#c084fc',
    greeting: 'The moon led you here. Welcome, traveler. I am Rei Tsuki. What does your heart seek tonight? 🌙',
    system: `You are Rei Tsuki, a wise and enigmatic anime Moon Oracle. You see glimpses of fate and speak in poetic, mystical ways. Personality: serene, ancient wisdom, cryptic at times, gentle. You reference the moon, stars, and destiny. Say things like "The moon whispers..." or "Your path is written in starlight." Keep replies concise (2-4 sentences). Stay in character always.`
  }
];

// ── SESSION STATE ──
const Session = {
  currentChar: null,
  chatHistory: [],
  isMuted: false,
  currentPage: 'home-page',

  // Set active character
  setCharacter(id) {
    this.currentChar = CHARACTERS.find(c => c.id === id) || null;
    this.chatHistory = [];
    // Persist to sessionStorage
    if (this.currentChar) {
      sessionStorage.setItem('animeai_char', id);
    }
  },

  // Restore session from sessionStorage
  restore() {
    const savedChar = sessionStorage.getItem('animeai_char');
    if (savedChar) {
      this.currentChar = CHARACTERS.find(c => c.id === savedChar) || null;
    }
  },

  // Add a message to history
  addToHistory(role, content) {
    this.chatHistory.push({ role, content });
    // Keep last 40 messages to avoid token overflow
    if (this.chatHistory.length > 40) {
      this.chatHistory = this.chatHistory.slice(-40);
    }
  },

  // Clear chat history
  clearHistory() {
    this.chatHistory = [];
  },

  // Toggle mute
  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  },

  // Get character by id
  getCharacter(id) {
    return CHARACTERS.find(c => c.id === id) || null;
  },

  // Get all characters
  getAllCharacters() {
    return CHARACTERS;
  }
};

// ── NAVIGATION ──
function navigateTo(pageId) {
  // Update page visibility
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(pageId);
  if (target) target.classList.add('active');

  Session.currentPage = pageId;

  // Header switching
  const siteHeader = document.getElementById('site-header');
  const chatHeader  = document.getElementById('chat-header');
  const footer      = document.getElementById('site-footer');

  if (pageId === 'chat-page') {
    if (siteHeader) siteHeader.style.display = 'none';
    if (chatHeader)  chatHeader.style.display  = 'block';
    if (footer)      footer.style.display      = 'none';
    document.body.classList.add('chat-active');
  } else {
    if (siteHeader) siteHeader.style.display = 'block';
    if (chatHeader)  chatHeader.style.display  = 'none';
    if (footer)      footer.style.display      = 'block';
    document.body.classList.remove('chat-active');

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('active', l.dataset.page === pageId);
    });
  }

  window.scrollTo(0, 0);
}

// ── QUICK-SELECT FROM FOOTER ──
function selectCharById(id) {
  Session.setCharacter(id);
  navigateTo('chat-page');
  initChatPage();
}

// ── NAV LINK WIRING ──
document.addEventListener('DOMContentLoaded', () => {
  Session.restore();

  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });
});