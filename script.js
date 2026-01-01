// Smooth scroll for buttons with data-scroll target
const scrollButtons = document.querySelectorAll('[data-scroll]');
scrollButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-scroll');
        const target = document.getElementById(targetId);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Stat counters
const counters = document.querySelectorAll('.stat__value');
const runCounter = (el) => {
    const target = Number(el.dataset.target) || 0;
    const duration = 1600;
    const start = 0;
    const startTime = performance.now();
    const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(start + (target - start) * eased);
        el.textContent = value.toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
};

// Kickstart progress bars
const setKickProgress = (el) => {
    const bar = el.querySelector('.kickcard__bar');
    if (!bar) return;
    const val = bar.dataset.progress || 0;
    bar.style.setProperty('--progress', `${val}%`);
};

// Intersection Observer for reveal animations + counters + progress
const revealElements = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const delay = entry.target.getAttribute('data-delay') || 0;
                setTimeout(() => {
                    entry.target.classList.add('show');
                    if (entry.target.classList.contains('step')) entry.target.classList.add('show');
                    if (entry.target.classList.contains('kickcard')) setKickProgress(entry.target);
                    if (entry.target.dataset && entry.target.dataset.target) runCounter(entry.target);
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.25 }
);

revealElements.forEach((el) => observer.observe(el));

// Hero entrance animation on load
window.addEventListener('load', () => {
    document.body.classList.add('page-loaded');
});

// Pledge ticker rotation
const pledgeText = document.querySelector('.pledge-text');
const pledges = [
    '“Ready to work when motivation fades.”',
    '“Shipping three artifacts a week.”',
    '“30 minutes of learning before sunrise.”',
    '“No zero days in January.”',
    '“Building income streams, not wishes.”'
];
let pledgeIndex = 0;
if (pledgeText) {
    setInterval(() => {
        pledgeIndex = (pledgeIndex + 1) % pledges.length;
        pledgeText.textContent = pledges[pledgeIndex];
    }, 4200);
}

// Modal for Action Ledger
const modal = document.getElementById('ledger-modal');
const openLedger = document.getElementById('open-ledger');
const downloadLedger = document.getElementById('download-ledger');
const modalDownload = document.getElementById('modal-download');
const modalCloses = document.querySelectorAll('.modal__close');

const openModal = () => modal?.classList.add('show');
const closeModal = () => modal?.classList.remove('show');

const triggerDownload = () => {
    const content = `2026 Action Ledger\n\nDaily: Deep work x2, 30m learning, movement.\nWeekly: Ship 3, outreach 3, money review.\nMonthly: Skill audit, income experiment, habit tighten.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '2026-action-ledger.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

openLedger?.addEventListener('click', openModal);
downloadLedger?.addEventListener('click', triggerDownload);
modalDownload?.addEventListener('click', triggerDownload);
modalCloses.forEach((btn) => btn.addEventListener('click', closeModal));
modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Sticky nav progress ring
const progressRing = document.querySelector('.sticky-nav__progress');
const ctaButton = document.querySelector('#cta .btn-primary');

const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? scrollTop / docHeight : 0;
    const percent = Math.round(ratio * 100);
    if (progressRing) {
        const deg = percent * 3.6;
        progressRing.style.background = `conic-gradient(#f5b301 ${deg}deg, rgba(255,255,255,0.12) ${deg}deg 360deg)`;
    }
    if (ctaButton) {
        const intensity = Math.min(0.15 + ratio * 0.85, 1);
        ctaButton.style.boxShadow = `0 14px 38px rgba(245,179,1,${intensity})`;
    }
};

window.addEventListener('scroll', updateScrollUI);
updateScrollUI();

// Parallax glow
const backgroundGlow = document.querySelector('.background-glow');
const parallax = () => {
    const scrollTop = window.scrollY;
    if (backgroundGlow) {
        backgroundGlow.style.transform = `translateY(${scrollTop * -0.02}px)`;
    }
};
window.addEventListener('scroll', parallax);

// Ambient audio toggle (Web Audio, gentle hum)
const audioToggle = document.querySelector('.audio-toggle');
let audioCtx;
let osc;
let gain;
let audioOn = false;

const startAmbient = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        osc = audioCtx.createOscillator();
        gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 48;
        gain.gain.value = 0.04;
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
    } else if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    audioOn = true;
    audioToggle?.setAttribute('aria-pressed', 'true');
    audioToggle?.classList.add('active');
};

const stopAmbient = () => {
    if (gain) gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
    audioOn = false;
    audioToggle?.setAttribute('aria-pressed', 'false');
    audioToggle?.classList.remove('active');
};

audioToggle?.addEventListener('click', () => {
    if (!audioOn) startAmbient();
    else stopAmbient();
});

// Keyboard shortcuts J/K to navigate sections
const sections = Array.from(document.querySelectorAll('section')).map((s) => s.id);
const goToSection = (dir) => {
    const scrollPos = window.scrollY + window.innerHeight / 2;
    const anchors = sections
        .map((id) => {
            const el = document.getElementById(id);
            return el ? { id, top: el.offsetTop } : null;
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top);
    const currentIndex = anchors.findIndex((a) => a.top > scrollPos) - 1;
    const targetIndex = dir === 'forward' ? currentIndex + 1 : currentIndex - 1;
    const target = anchors[Math.max(0, Math.min(anchors.length - 1, targetIndex))];
    if (target?.id) document.getElementById(target.id)?.scrollIntoView({ behavior: 'smooth' });
};

window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'j') goToSection('forward');
    if (e.key.toLowerCase() === 'k') goToSection('back');
});
