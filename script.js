// =========================================================
// RAUSHAN.QUEST — GAME SCROLLYTELLING & LIQUID GLASS ENGINE
// =========================================================

class RetroSynthAudio {
    constructor() {
        this.btn = document.getElementById('sfx-toggle');
        this.icon = document.getElementById('sfx-icon');
        this.enabled = false;
        this.ctx = null;
        this.lastChimeAt = 0;
        this.init();
    }

    init() {
        if (!this.btn) return;
        this.btn.addEventListener('click', () => {
            this.enabled = !this.enabled;
            this.btn.setAttribute('aria-pressed', String(this.enabled));
            if (this.icon) {
                this.icon.className = this.enabled ? 'fas fa-volume-high' : 'fas fa-volume-xmark';
            }
            if (this.enabled) {
                this.playChime(523.25, 659.25);
            }
        });
    }

    playChime(freqA = 587.33, freqB = 880) {
        if (!this.enabled) return;
        const nowMs = performance.now();
        if (nowMs - this.lastChimeAt < 220) return;
        this.lastChimeAt = nowMs;

        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!this.ctx) this.ctx = new AudioCtx();
            if (this.ctx.state === 'suspended') this.ctx.resume();

            const t = this.ctx.currentTime;
            [freqA, freqB].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + idx * 0.07);
                gain.gain.setValueAtTime(0.001, t + idx * 0.07);
                gain.gain.exponentialRampToValueAtTime(0.055, t + idx * 0.07 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.07 + 0.22);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + idx * 0.07);
                osc.stop(t + idx * 0.07 + 0.24);
            });
        } catch (e) {}
    }
}

class ThemeController {
    constructor() {
        this.btn = document.getElementById('theme-toggle');
        this.root = document.documentElement;
        this.storageKey = 'raushan-glass-theme';
        this.init();
    }

    init() {
        if (!this.btn) return;
        this.syncAria();
        this.btn.addEventListener('click', () => {
            const current = this.root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'light' ? 'dark' : 'light';
            this.root.setAttribute('data-theme', next);
            try {
                localStorage.setItem(this.storageKey, next);
            } catch (e) {}
            this.syncAria();
        });
    }

    syncAria() {
        const isLight = this.root.getAttribute('data-theme') === 'light';
        this.btn.setAttribute('aria-pressed', String(isLight));
    }
}

class QuestPathEngine {
    constructor(sfx, audioStory = null) {
        this.sfx = sfx;
        this.audioStory = audioStory;
        this.stage = document.getElementById('overworld-stage');
        this.svg = document.getElementById('quest-path-svg');
        this.roadCasing = document.getElementById('quest-road-casing');
        this.roadBg = document.getElementById('quest-road-bg');
        this.roadGlow = document.getElementById('quest-road-glow');
        this.avatar = document.getElementById('hero-avatar');
        this.avatarPod = this.avatar ? this.avatar.querySelector('.hero-pod') : null;

        this.hudLevel = document.getElementById('hud-level');
        this.hudWorld = document.getElementById('hud-world-name');
        this.hudXpText = document.getElementById('hud-xp-text');
        this.hudXpFill = document.getElementById('hud-xp-fill');
        this.hudXpBar = document.getElementById('hud-xp-bar');
        this.narratorText = document.getElementById('narrator-text');
        this.nextQuestBtn = document.getElementById('next-quest-btn');
        this.startQuestBtn = document.getElementById('start-quest-btn');

        this.worldSections = Array.from(document.querySelectorAll('[data-world]'));
        this.dockPills = Array.from(document.querySelectorAll('[data-world-target]'));
        this.filterChips = Array.from(document.querySelectorAll('.filter-chip'));
        this.filterTargets = Array.from(document.querySelectorAll('[data-category]'));

        this.points = [];
        this.totalPathLength = 0;
        this.totalXP = 0;
        this.ticking = false;
        this.worldLabels = {
            'spawn': 'SPAWN ZONE',
            'world-1': 'W1 · 2024 TRAINING',
            'world-2': 'W2 · 2025 GUILDS',
            'world-3': 'W3 · BOSS ARENA',
            'final-gate': 'CO-OP SUMMON GATE'
        };

        this.init();
    }

    init() {
        if (!this.stage || !this.roadGlow) return;

        this.computeTotalXP();
        this.rebuildPath();

        window.addEventListener('scroll', () => {
            if (!this.ticking) {
                window.requestAnimationFrame(() => {
                    this.onScroll();
                    this.ticking = false;
                });
                this.ticking = true;
            }
        }, { passive: true });

        window.addEventListener('resize', () => this.rebuildPath());
        window.addEventListener('load', () => this.rebuildPath());

        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(() => this.rebuildPath());
            ro.observe(this.stage);
        }

        this.filterChips.forEach(chip => {
            chip.addEventListener('click', () => this.applyFilter(chip.dataset.filter || 'all'));
        });

        if (this.nextQuestBtn) {
            this.nextQuestBtn.addEventListener('click', () => this.jumpToNextCheckpoint(1));
        }

        if (this.startQuestBtn) {
            this.startQuestBtn.addEventListener('click', () => {
                const w1 = document.getElementById('world-1');
                if (w1) {
                    const y = w1.getBoundingClientRect().top + window.pageYOffset - 92;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                }
            });
        }
    }

    computeTotalXP() {
        this.totalXP = Array.from(document.querySelectorAll('.checkpoint-target'))
            .reduce((sum, el) => sum + (parseInt(el.dataset.xp, 10) || 0), 0);
    }

    getVisibleCheckpoints() {
        return Array.from(document.querySelectorAll('.checkpoint-target')).filter(el => {
            if (el.classList.contains('is-filtered-out')) return false;
            const parentWorld = el.closest('.world-zone');
            if (parentWorld && parentWorld.classList.contains('is-filtered-out')) return false;
            return el.offsetParent !== null;
        });
    }

    rebuildPath() {
        if (!this.stage || !this.roadGlow) return;
        const stageRect = this.stage.getBoundingClientRect();
        const visible = this.getVisibleCheckpoints();

        this.points = visible.map(el => {
            const beacon = el.querySelector('.checkpoint-beacon') || el;
            const bRect = beacon.getBoundingClientRect();
            return {
                el,
                x: bRect.left - stageRect.left + bRect.width / 2,
                y: bRect.top - stageRect.top + bRect.height / 2
            };
        });

        if (this.points.length < 2) {
            this.roadCasing.setAttribute('d', '');
            this.roadBg.setAttribute('d', '');
            this.roadGlow.setAttribute('d', '');
            this.totalPathLength = 0;
            this.onScroll();
            return;
        }

        // Smooth vertical-tangent cubic Bezier curve passing through every checkpoint beacon
        let d = `M ${this.points[0].x.toFixed(1)} ${this.points[0].y.toFixed(1)}`;
        for (let i = 1; i < this.points.length; i++) {
            const prev = this.points[i - 1];
            const curr = this.points[i];
            const dy = (curr.y - prev.y) * 0.52;
            const c1x = prev.x;
            const c1y = prev.y + dy;
            const c2x = curr.x;
            const c2y = curr.y - dy;
            d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
        }

        this.roadCasing.setAttribute('d', d);
        this.roadBg.setAttribute('d', d);
        this.roadGlow.setAttribute('d', d);

        this.totalPathLength = this.roadGlow.getTotalLength();
        this.roadGlow.style.strokeDasharray = `${this.totalPathLength}`;
        this.onScroll();
    }

    findLengthForY(targetY) {
        if (!this.totalPathLength || this.points.length === 0) return 0;
        if (targetY <= this.points[0].y) return 0;
        const lastY = this.points[this.points.length - 1].y;
        if (targetY >= lastY) return this.totalPathLength;

        let low = 0;
        let high = this.totalPathLength;
        for (let i = 0; i < 14; i++) {
            const mid = (low + high) / 2;
            const pt = this.roadGlow.getPointAtLength(mid);
            if (pt.y < targetY) {
                low = mid;
            } else {
                high = mid;
            }
        }
        return (low + high) / 2;
    }

    onScroll() {
        this.updateActiveWorld();

        if (!this.stage || !this.totalPathLength) return;

        const stageRect = this.stage.getBoundingClientRect();
        const focalY = window.innerHeight * 0.45 - stageRect.top;
        const currentLen = this.findLengthForY(focalY);

        this.roadGlow.style.strokeDashoffset = `${Math.max(this.totalPathLength - currentLen, 0)}`;

        // Position & tilt Hero Sprite smoothly along curved road
        if (this.avatar) {
            const pt = this.roadGlow.getPointAtLength(currentLen);
            const lookAhead = this.roadGlow.getPointAtLength(Math.min(currentLen + 10, this.totalPathLength));
            const dx = lookAhead.x - pt.x;
            const tilt = Math.max(Math.min(dx * 2.2, 22), -22);

            this.avatar.style.transform = `translate3d(${(pt.x - 23).toFixed(1)}px, ${(pt.y - 23).toFixed(1)}px, 0)`;
            if (this.avatarPod) {
                this.avatarPod.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
            }
        }

        // Unlock checkpoints passed by hero + calculate live XP
        let earnedXP = 0;
        let latestNarrative = '';

        this.points.forEach(p => {
            const passed = focalY >= p.y - 24;
            const wasUnlocked = p.el.classList.contains('is-unlocked');
            const badge = p.el.querySelector('.quest-unlock-badge');

            if (passed) {
                if (!wasUnlocked) {
                    p.el.classList.add('is-unlocked');
                    this.sfx.playChime();
                }
                if (badge) badge.textContent = 'UNLOCKED ✓';
                earnedXP += parseInt(p.el.dataset.xp, 10) || 0;
                if (p.el.dataset.questTitle) {
                    latestNarrative = p.el.dataset.questTitle;
                }
            } else {
                p.el.classList.remove('is-unlocked');
                if (badge) badge.textContent = 'LOCKED';
            }
        });

        this.updateXPDisplay(earnedXP);

        if (this.narratorText) {
            if (latestNarrative) {
                this.narratorText.textContent = latestNarrative;
            } else {
                const spawn = document.getElementById('spawn');
                if (spawn && spawn.dataset.narrator) {
                    this.narratorText.textContent = spawn.dataset.narrator;
                }
            }
        }
    }

    updateXPDisplay(earnedXP) {
        const total = Math.max(this.totalXP, 1);
        const pct = Math.min(Math.round((earnedXP / total) * 100), 100);
        const level = Math.max(1, Math.min(26, Math.round(1 + (pct / 100) * 25)));

        if (this.hudLevel) {
            this.hudLevel.textContent = `LVL ${String(level).padStart(2, '0')}`;
        }
        if (this.hudXpText) {
            this.hudXpText.textContent = `${earnedXP} / ${total} XP`;
        }
        if (this.hudXpFill) {
            this.hudXpFill.style.width = `${Math.max(4, pct)}%`;
        }
        if (this.hudXpBar) {
            this.hudXpBar.setAttribute('aria-valuenow', String(pct));
        }
    }

    updateActiveWorld() {
        const probeY = window.innerHeight * 0.4;
        let currentWorld = 'spawn';

        for (const section of this.worldSections) {
            if (section.classList.contains('is-filtered-out')) continue;
            const rect = section.getBoundingClientRect();
            if (rect.top <= probeY && rect.bottom >= 80) {
                currentWorld = section.dataset.world;
            }
        }

        if (document.body.getAttribute('data-active-world') !== currentWorld) {
            document.body.setAttribute('data-active-world', currentWorld);
        }

        if (this.hudWorld) {
            this.hudWorld.textContent = this.worldLabels[currentWorld] || 'QUEST MAP';
        }

        this.dockPills.forEach(pill => {
            pill.classList.toggle('active', pill.dataset.worldTarget === currentWorld);
        });

        if (this.audioStory) {
            this.audioStory.syncScrollChapter(currentWorld);
        }
    }

    jumpToNextCheckpoint(direction = 1) {
        const visible = this.getVisibleCheckpoints();
        if (!visible.length) return;
        const currentY = window.pageYOffset + window.innerHeight * 0.35;

        if (direction > 0) {
            const next = visible.find(el => (el.getBoundingClientRect().top + window.pageYOffset) > currentY + 40);
            if (next) {
                const y = next.getBoundingClientRect().top + window.pageYOffset - 110;
                window.scrollTo({ top: y, behavior: 'smooth' });
            } else {
                const y = document.documentElement.scrollHeight - window.innerHeight;
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        } else {
            const prev = [...visible].reverse().find(el => (el.getBoundingClientRect().top + window.pageYOffset) < currentY - 140);
            if (prev) {
                const y = prev.getBoundingClientRect().top + window.pageYOffset - 110;
                window.scrollTo({ top: y, behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    }

    applyFilter(filter) {
        this.filterChips.forEach(chip => {
            chip.classList.toggle('active', chip.dataset.filter === filter);
        });

        this.filterTargets.forEach(el => {
            const cat = el.dataset.category;
            const show = filter === 'all' || cat === filter;
            el.classList.toggle('is-filtered-out', !show);
        });

        document.querySelectorAll('.world-zone:not(.final-portal-zone)').forEach(world => {
            const hasVisible = world.querySelectorAll('[data-category]:not(.is-filtered-out)').length > 0;
            world.classList.toggle('is-filtered-out', !hasVisible);
        });

        this.rebuildPath();

        if (filter !== 'all') {
            const firstVisible = document.querySelector('.world-zone:not(.final-portal-zone):not(.is-filtered-out)');
            if (firstVisible) {
                const top = firstVisible.getBoundingClientRect().top + window.pageYOffset - 92;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }
    }
}

class GlassInspectorSheet {
    constructor() {
        this.backdrop = document.getElementById('glass-inspector');
        this.body = document.getElementById('inspector-body');
        this.eraBadge = document.getElementById('inspector-era-badge');
        this.typeBadge = document.getElementById('inspector-type-badge');
        this.closeBtn = document.getElementById('inspector-close');
        this.data = this.loadData();
        this.lastFocus = null;
        this.init();
    }

    loadData() {
        const script = document.getElementById('roadmap-details-data');
        if (!script) return {};
        try {
            return JSON.parse(script.textContent || '{}');
        } catch (e) {
            return {};
        }
    }

    init() {
        if (!this.backdrop || !this.body) return;

        document.addEventListener('click', (e) => {
            const trigger = e.target.closest('[data-inspect-id]');
            if (trigger) {
                const id = trigger.dataset.inspectId;
                if (id && this.data[id]) {
                    this.open(this.data[id], trigger);
                }
            }
        });

        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.close());
        }

        this.backdrop.addEventListener('click', (e) => {
            if (e.target === this.backdrop) this.close();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.backdrop.classList.contains('open')) {
                this.close();
            }
        });
    }

    open(item, triggerEl) {
        this.lastFocus = triggerEl || document.activeElement;
        this.eraBadge.textContent = item.era || '';
        this.typeBadge.textContent = item.type || '';
        this.renderBody(item);

        this.backdrop.classList.add('open');
        this.backdrop.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        if (this.closeBtn) this.closeBtn.focus();
    }

    close() {
        this.backdrop.classList.remove('open');
        this.backdrop.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (this.lastFocus && typeof this.lastFocus.focus === 'function') {
            this.lastFocus.focus();
        }
    }

    renderBody(item) {
        this.body.replaceChildren();

        if (item.image) {
            const img = document.createElement('img');
            img.src = item.image;
            img.alt = item.title || 'Quest preview';
            img.className = 'inspector-hero-img';
            this.body.appendChild(img);
        }

        const headerGroup = document.createElement('div');
        const title = document.createElement('h3');
        title.id = 'inspector-title';
        title.className = 'inspector-title';
        title.textContent = item.title || '';

        const sub = document.createElement('p');
        sub.className = 'inspector-subtitle';
        sub.textContent = item.subtitle || '';

        headerGroup.append(title, sub);
        this.body.appendChild(headerGroup);

        if (item.problem) this.body.appendChild(this.createTextBlock('Quest Challenge', item.problem));
        if (item.solution) this.body.appendChild(this.createTextBlock('Architecture & Execution', item.solution));

        if (Array.isArray(item.highlights) && item.highlights.length > 0) {
            const block = document.createElement('div');
            block.className = 'inspector-block';
            const heading = document.createElement('h4');
            heading.textContent = 'Unlocked Capabilities';
            const list = document.createElement('ul');
            list.className = 'inspector-list';
            item.highlights.forEach(text => {
                const li = document.createElement('li');
                li.textContent = text;
                list.appendChild(li);
            });
            block.append(heading, list);
            this.body.appendChild(block);
        }

        if (Array.isArray(item.tech) && item.tech.length > 0) {
            const block = document.createElement('div');
            block.className = 'inspector-block';
            const heading = document.createElement('h4');
            heading.textContent = 'Equipped Stack';
            const chips = document.createElement('div');
            chips.className = 'node-chips';
            item.tech.forEach(t => {
                const span = document.createElement('span');
                span.textContent = t;
                chips.appendChild(span);
            });
            block.append(heading, chips);
            this.body.appendChild(block);
        }

        if (Array.isArray(item.links) && item.links.length > 0) {
            const actions = document.createElement('div');
            actions.className = 'inspector-actions';
            item.links.forEach(link => {
                const a = document.createElement('a');
                a.href = link.url;
                a.target = '_blank';
                a.rel = 'noopener';
                a.className = link.primary ? 'btn-glass-primary' : 'btn-surface-secondary';
                const icon = document.createElement('i');
                icon.className = link.icon || 'fas fa-external-link-alt';
                a.appendChild(icon);
                a.appendChild(document.createTextNode(' ' + link.label));
                actions.appendChild(a);
            });
            this.body.appendChild(actions);
        }
    }

    createTextBlock(label, text) {
        const block = document.createElement('div');
        block.className = 'inspector-block';
        const heading = document.createElement('h4');
        heading.textContent = label;
        const p = document.createElement('p');
        p.textContent = text;
        block.append(heading, p);
        return block;
    }
}

class AudioStoryEngine {
    constructor() {
        this.voiceToggleBtn = document.getElementById('voice-toggle');
        this.voiceIcon = document.getElementById('voice-icon');
        this.narratorCapsule = document.getElementById('narrator-capsule');
        this.narratorVoiceBtn = document.getElementById('narrator-voice-btn');
        this.narratorText = document.getElementById('narrator-text');
        this.trackLabelEl = document.getElementById('voice-track-label');
        this.chapterButtons = Array.from(document.querySelectorAll('[data-voice-track]'));

        this.manifest = {
            audioReady: true,
            clonedReady: false,
            reference: 'assets/audio/reference-voice.ogg',
            tracks: {
                '01-spawn-intro': {
                    label: "Intro · Raushan's Voice",
                    file: 'assets/audio/01-spawn-intro.wav',
                    fallback: 'assets/audio/reference-voice.ogg',
                    sourceType: 'founder',
                    subtitle: "Spawn Zone · Playing Raushan Dubey's real founder voice intro."
                },
                '02-world1-2024': {
                    label: 'World 1 · 2024 Roots',
                    file: 'assets/audio/02-world1-2024.wav',
                    fallback: null,
                    sourceType: 'ai-narrator',
                    subtitle: 'Chapter 01 (2024) · IBM Cloud Healthcare Scheduler, Flutter Sockets, Smart AI Calc & Dubey GPT.'
                },
                '03-world2-internships': {
                    label: 'World 2 · 2025 Guild Trials',
                    file: 'assets/audio/03-world2-internships.wav',
                    fallback: null,
                    sourceType: 'ai-narrator',
                    subtitle: 'Chapter 02 (2025) · Bluestock A/B tests, Ceeras +25% speed, Trapigo -30% latency via Redis.'
                },
                '04-world2-systems': {
                    label: 'Systems · 5 Live Builds',
                    file: 'assets/audio/04-world2-systems.wav',
                    fallback: null,
                    sourceType: 'ai-narrator',
                    subtitle: 'Systems Armory · Student Internship Hub AI, AdFit AI Next.js 15, Pulse <100ms & Bhaktinama.'
                },
                '05-world3-znow': {
                    label: 'Boss 1 · Znow Coffee',
                    file: 'assets/audio/05-world3-znow.wav',
                    fallback: null,
                    sourceType: 'ai-narrator',
                    subtitle: 'Boss Stage 01 · Znow 4-app monorepo delivering fresh coffee in <10 mins across Koramangala.'
                },
                '06-world3-localkart-gate': {
                    label: 'Boss 2 · LocalKart & Gate',
                    file: 'assets/audio/06-world3-localkart-gate.wav',
                    fallback: null,
                    sourceType: 'ai-narrator',
                    subtitle: 'Boss Stage 02 · LocalKart 15M+ kirana grid (<150ms sync, zero commission) & Co-Op Portal.'
                }
            }
        };

        this.audio = new Audio();
        this.audio.preload = 'metadata';
        this.autoNarrate = false;
        this.activeChapterKey = '01-spawn-intro';
        this.playingTrackKey = null;

        this.loadManifest();
        this.bindEvents();
    }

    async loadManifest() {
        try {
            const res = await fetch('assets/audio/manifest.json', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                if (data && data.tracks) this.manifest = data;
            }
        } catch {
            // Retain embedded manifest metadata on restricted or offline contexts
        }
        this.updateLabels(false);
    }

    bindEvents() {
        if (this.voiceToggleBtn) {
            this.voiceToggleBtn.addEventListener('click', () => {
                this.autoNarrate = !this.autoNarrate;
                this.syncHudToggle();
                if (this.autoNarrate) {
                    this.playTrack(this.activeChapterKey, { userInitiated: true });
                } else {
                    this.stop();
                }
            });
        }

        if (this.narratorVoiceBtn) {
            this.narratorVoiceBtn.addEventListener('click', () => {
                if (this.isPlaying()) {
                    this.stop();
                } else {
                    this.playTrack(this.activeChapterKey, { userInitiated: true });
                }
            });
        }

        this.chapterButtons.forEach(btn => {
            btn.dataset.defaultHtml = btn.innerHTML;
            btn.addEventListener('click', () => {
                const key = btn.dataset.voiceTrack;
                if (this.isPlaying() && this.playingTrackKey === key) {
                    this.stop();
                } else {
                    this.playTrack(key, { userInitiated: true });
                }
            });
        });

        this.audio.addEventListener('ended', () => {
            this.playingTrackKey = null;
            this.updateLabels(false);
        });

        this.audio.addEventListener('pause', () => {
            if (!this.audio.ended && this.playingTrackKey) {
                this.updateLabels(false);
            }
        });
    }

    isPlaying() {
        return !this.audio.paused && !this.audio.ended && Boolean(this.playingTrackKey);
    }

    getChapterTrackForWorld(currentWorld) {
        const probeY = window.innerHeight * 0.55;
        if (currentWorld === 'world-1') return '02-world1-2024';
        if (currentWorld === 'world-2') {
            const sihCard = document.querySelector('[data-inspect-id="sys-sih"]');
            if (sihCard && sihCard.getBoundingClientRect().top <= probeY) {
                return '04-world2-systems';
            }
            return '03-world2-internships';
        }
        if (currentWorld === 'world-3') {
            const lk = document.getElementById('localkart');
            if (lk && lk.getBoundingClientRect().top <= probeY) {
                return '06-world3-localkart-gate';
            }
            return '05-world3-znow';
        }
        if (currentWorld === 'final-gate') return '06-world3-localkart-gate';
        return '01-spawn-intro';
    }

    syncScrollChapter(currentWorld) {
        const nextKey = this.getChapterTrackForWorld(currentWorld);
        if (nextKey === this.activeChapterKey) return;
        this.activeChapterKey = nextKey;

        if (!this.isPlaying()) {
            this.updateLabels(false);
        }
        if (this.autoNarrate) {
            this.playTrack(nextKey, { userInitiated: false });
        }
    }

    resolveTrackAudio(trackKey) {
        const track = this.manifest.tracks?.[trackKey];
        if (!track) return { url: null, mode: 'none', track: null };

        if (this.manifest.clonedReady && track.file) {
            return { url: track.file, mode: 'cloned', track };
        }
        if (this.manifest.audioReady !== false) {
            if (track.fallback) {
                return { url: track.fallback, mode: 'founder', track };
            }
            if (track.file) {
                return { url: track.file, mode: track.sourceType || 'ai-narrator', track };
            }
        }
        return { url: null, mode: 'none', track };
    }

    async playTrack(trackKey) {
        const { url, mode, track } = this.resolveTrackAudio(trackKey);
        if (!url || !track) {
            this.updateLabels(false, 'AUDIO TRACK UNAVAILABLE');
            return;
        }

        if (this.playingTrackKey === trackKey && !this.audio.paused) return;

        try {
            this.audio.pause();
            this.audio.src = url;
            this.audio.currentTime = 0;
            this.playingTrackKey = trackKey;
            await this.audio.play();

            if (track.subtitle && this.narratorText) {
                this.narratorText.textContent = track.subtitle;
            }

            const title = (track.label || trackKey).toUpperCase();
            let label = `PLAYING · ${title}`;
            if (mode === 'founder') {
                label = `PLAYING · RAUSHAN'S REAL VOICE`;
            } else if (mode === 'ai-narrator') {
                label = `AI NARRATOR · ${title}`;
            } else if (mode === 'cloned') {
                label = `FOUNDER CLONE · ${title}`;
            }
            this.updateLabels(true, label);
        } catch {
            this.playingTrackKey = null;
            this.updateLabels(false, 'TAP HEAR MY STORY TO PLAY VOICE');
        }
    }

    stop() {
        this.audio.pause();
        this.playingTrackKey = null;
        this.updateLabels(false);
    }

    syncHudToggle() {
        if (!this.voiceToggleBtn) return;
        this.voiceToggleBtn.classList.toggle('is-active', this.autoNarrate);
        this.voiceToggleBtn.setAttribute('aria-pressed', String(this.autoNarrate));
        if (this.voiceIcon) {
            this.voiceIcon.className = this.autoNarrate ? 'fas fa-microphone-lines' : 'fas fa-microphone';
        }
    }

    updateLabels(speaking, customLabel = '') {
        if (this.narratorCapsule) {
            this.narratorCapsule.classList.toggle('is-speaking', speaking);
        }

        if (this.trackLabelEl) {
            if (customLabel) {
                this.trackLabelEl.textContent = customLabel;
            } else {
                const track = this.manifest.tracks?.[this.activeChapterKey];
                const ready = this.manifest.clonedReady || this.manifest.audioReady !== false;
                const prefix = ready ? 'VOICE READY' : 'STORY LOG';
                this.trackLabelEl.textContent = `${prefix} · ${(track?.label || 'RAUSHAN VOICE').toUpperCase()}`;
            }
        }

        this.chapterButtons.forEach(btn => {
            const isThisPlaying = speaking && btn.dataset.voiceTrack === this.playingTrackKey;
            btn.classList.toggle('is-playing', isThisPlaying);
            if (isThisPlaying) {
                btn.innerHTML = `<span class="voice-pill-dot" aria-hidden="true"></span><i class="fas fa-pause"></i><span>Pause Voice</span>`;
            } else if (btn.dataset.defaultHtml) {
                btn.innerHTML = btn.dataset.defaultHtml;
            }
        });
    }
}

class GlassSpecularPhysics {
    constructor() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        document.querySelectorAll('.liquid-glass, .surface-card, .prod-znow-card, .prod-localkart-card').forEach(el => {
            el.addEventListener('pointermove', (e) => {
                const rect = el.getBoundingClientRect();
                el.style.setProperty('--gx', `${e.clientX - rect.left}px`);
                el.style.setProperty('--gy', `${e.clientY - rect.top}px`);
                el.style.setProperty('--g-active', '1');
            });
            el.addEventListener('pointerleave', () => {
                el.style.setProperty('--g-active', '0');
            });
        });
    }
}

class NavigationAndDropdowns {
    constructor() {
        this.dropdownContainer = document.querySelector('.dropdown-container');
        this.dropdownTrigger = document.querySelector('.dropdown-trigger');
        this.init();
    }

    init() {
        if (this.dropdownTrigger && this.dropdownContainer) {
            this.dropdownTrigger.addEventListener('click', (e) => {
                e.stopPropagation();
                const open = this.dropdownContainer.classList.toggle('active');
                this.dropdownTrigger.setAttribute('aria-expanded', String(open));
            });
        }

        document.addEventListener('click', () => {
            if (this.dropdownContainer && this.dropdownContainer.classList.contains('active')) {
                this.dropdownContainer.classList.remove('active');
                this.dropdownTrigger.setAttribute('aria-expanded', 'false');
            }
        });

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href');
                if (!targetId || targetId === '#') return;
                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    const y = target.getBoundingClientRect().top + window.pageYOffset - 88;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                    if (history.pushState) history.pushState(null, '', targetId);
                }
            });
        });
    }
}

class InboundFormHandler {
    constructor() {
        this.form = document.getElementById('contact-form');
        if (!this.form) return;
        this.form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = this.form.querySelector('button[type="submit"]');
            if (!btn) return;
            const original = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transmitting...';
            await new Promise(r => setTimeout(r, 900));
            btn.innerHTML = '<i class="fas fa-check"></i> Co-Op Signal Queued!';
            this.form.reset();
            setTimeout(() => {
                btn.innerHTML = original;
                btn.disabled = false;
            }, 3000);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const sfx = new RetroSynthAudio();
    const audioStory = new AudioStoryEngine();
    new ThemeController();
    new QuestPathEngine(sfx, audioStory);
    new GlassInspectorSheet();
    new GlassSpecularPhysics();
    new NavigationAndDropdowns();
    new InboundFormHandler();
});
