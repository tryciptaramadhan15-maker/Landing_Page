/**
 * TCR STUDIO - INTERACTIVE VIDEO EDITOR LANDING PAGE JAVASCRIPT
 * Author: Try Cipta Ramadhan (TCR Studio)
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. SPOTLIGHT CURSOR FOLLOWER
       ========================================================================== */
    const cursorSpotlight = document.getElementById('cursorSpotlight');
    if (cursorSpotlight && window.innerWidth > 768) {
        window.addEventListener('mousemove', (e) => {
            cursorSpotlight.style.left = `${e.clientX}px`;
            cursorSpotlight.style.top = `${e.clientY}px`;
        });
    }

    /* ==========================================================================
       2. STICKY NAVBAR & MOBILE MENU TOGGLE
       ========================================================================== */
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-item').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    /* ==========================================================================
       3. FADE-UP SCROLL ANIMATION & STATS COUNTER
       ========================================================================== */
    const fadeElements = document.querySelectorAll('.fade-up');
    let statsAnimated = false;

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                if (entry.target.id === 'stats' && !statsAnimated) {
                    animateStatsCounters();
                    statsAnimated = true;
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    fadeElements.forEach(el => appearOnScroll.observe(el));

    function animateStatsCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 1800;
            const stepTime = 20;
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    counter.innerText = target;
                    clearInterval(timer);
                } else {
                    counter.innerText = Math.floor(current);
                }
            }, stepTime);
        });
    }

    /* ==========================================================================
       4. INTERACTIVE NLE VIDEO EDITOR SIMULATOR (HERO)
       ========================================================================== */
    const nleCard = document.getElementById('nleCard');
    const nlePlayBtn = document.getElementById('nlePlayBtn');
    const nlePlayIcon = document.getElementById('nlePlayIcon');
    const btnTogglePlay = document.getElementById('btnTogglePlay');
    const transportPlayIcon = document.getElementById('transportPlayIcon');
    const nlePlayhead = document.getElementById('nlePlayhead');
    const timelineContainer = document.getElementById('timelineContainer');
    const timecodeDisplay = document.getElementById('timecodeDisplay');
    const btnToStart = document.getElementById('btnToStart');
    const btnPrevFrame = document.getElementById('btnPrevFrame');
    const btnNextFrame = document.getElementById('btnNextFrame');
    const btnLoop = document.getElementById('btnLoop');
    const dynamicCaption = document.getElementById('dynamicCaption');
    const nlePreviewVisual = document.getElementById('nlePreviewVisual');
    const subjectBox = document.getElementById('subjectBox');
    const retentionVal = document.getElementById('retentionVal');
    const lufsVal = document.getElementById('lufsVal');
    const nleToolToast = document.getElementById('nleToolToast');
    const timelineAudioWave = document.getElementById('timelineAudioWave');
    const visBars = document.querySelectorAll('#screenAudioVis .v-bar');
    const interactiveClips = document.querySelectorAll('.interactive-clip');
    const toolBtns = document.querySelectorAll('#nleTools .tool-btn');
    const clipCutsContainer = document.getElementById('clipCutsContainer');

    let isPlaying = false;
    let playProgress = 28; // Percentage (0 - 100)
    let animationFrameId = null;
    let lastTimestamp = 0;
    let currentActiveTool = 'select';
    let toastTimeout = null;

    const sampleCaptions = [
        ['STOP', 'SCROLLING!', 'LIHAT HASILNYA 🚀'],
        ['RETENSI', 'NAIK +80%', 'DENGAN TEKNIK INI 🔥'],
        ['WARNA', 'CINEMATIC', 'GRADE 4K HDR ⭐'],
        ['ORDER', 'SEKARANG', 'KLAIM PROMO ⚡']
    ];
    let captionIndex = 0;

    function showToolToast(message) {
        if (!nleToolToast) return;
        nleToolToast.innerText = message;
        nleToolToast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            nleToolToast.classList.remove('show');
        }, 1800);
    }

    function togglePlay() {
        isPlaying = !isPlaying;
        updatePlayIcons();
        if (isPlaying) {
            lastTimestamp = performance.now();
            animationFrameId = requestAnimationFrame(nlePlayLoop);
            if (nlePreviewVisual) nlePreviewVisual.classList.add('playing');
            if (timelineAudioWave) timelineAudioWave.classList.add('playing');
        } else {
            cancelAnimationFrame(animationFrameId);
            if (nlePreviewVisual) nlePreviewVisual.classList.remove('playing');
            if (timelineAudioWave) timelineAudioWave.classList.remove('playing');
            // Reset visualizer bars to low resting height
            visBars.forEach(bar => { bar.style.height = '25%'; });
        }
    }

    function updatePlayIcons() {
        if (isPlaying) {
            if (nlePlayIcon) nlePlayIcon.className = 'fas fa-pause';
            if (transportPlayIcon) transportPlayIcon.className = 'fas fa-pause';
        } else {
            if (nlePlayIcon) nlePlayIcon.className = 'fas fa-play';
            if (transportPlayIcon) transportPlayIcon.className = 'fas fa-play';
        }
    }

    function nlePlayLoop(timestamp) {
        if (!isPlaying) return;
        const delta = (timestamp - lastTimestamp) / 1000;
        lastTimestamp = timestamp;

        playProgress += (delta / 12) * 100;
        if (playProgress > 100) {
            playProgress = 0;
            captionIndex = (captionIndex + 1) % sampleCaptions.length;
            updateDynamicCaptions(sampleCaptions[captionIndex]);
        }

        setPlayheadPosition(playProgress);
        animateVisualizer();
        animateSubjectTracking();
        highlightActiveClips(playProgress);

        animationFrameId = requestAnimationFrame(nlePlayLoop);
    }

    function setPlayheadPosition(percent) {
        playProgress = Math.max(0, Math.min(100, percent));
        if (nlePlayhead) {
            nlePlayhead.style.left = `${playProgress}%`;
        }
        updateTimecode(playProgress);
        highlightActiveClips(playProgress);
    }

    function updateTimecode(percent) {
        if (!timecodeDisplay) return;
        const totalSeconds = 25;
        const currentSeconds = (percent / 100) * totalSeconds;
        const sec = Math.floor(currentSeconds);
        const frames = Math.floor((currentSeconds - sec) * 30);
        const pad = (n) => String(n).padStart(2, '0');
        timecodeDisplay.innerText = `00:00:${pad(sec)}:${pad(frames)}`;
    }

    function animateVisualizer() {
        if (visBars.length === 0) return;
        visBars.forEach((bar, idx) => {
            const dynamicH = 25 + Math.sin(Date.now() / (70 + idx * 20)) * 40 + Math.random() * 25;
            bar.style.height = `${Math.max(15, Math.min(98, dynamicH))}%`;
        });

        // Fluctuate metrics smoothly
        if (retentionVal && Math.random() > 0.85) {
            const val = (89.2 + Math.sin(Date.now() / 400) * 4).toFixed(1);
            retentionVal.innerText = `${val}%`;
        }
        if (lufsVal && Math.random() > 0.9) {
            const lVal = (-14.0 - Math.random() * 0.4).toFixed(1);
            lufsVal.innerText = `${lVal} LUFS`;
        }
    }

    function animateSubjectTracking() {
        if (!subjectBox) return;
        const driftX = Math.sin(Date.now() / 600) * 8;
        const driftY = Math.cos(Date.now() / 700) * 5;
        subjectBox.style.transform = `translate(${driftX}px, ${driftY}px)`;
    }

    function updateDynamicCaptions(words) {
        if (!dynamicCaption) return;
        dynamicCaption.innerHTML = `
            <span class="word w1">${words[0]}</span>
            <span class="word w2 highlight-yellow">${words[1]}</span>
            <span class="word w3">${words[2]}</span>
        `;
    }

    function highlightActiveClips(percent) {
        interactiveClips.forEach(clip => {
            const clipLeft = parseFloat(clip.style.left) || 0;
            const clipWidth = parseFloat(clip.style.width) || 10;
            const clipRight = clipLeft + clipWidth;

            if (percent >= clipLeft && percent <= clipRight) {
                clip.classList.add('active-clip');
            } else {
                clip.classList.remove('active-clip');
            }
        });
    }

    // Play/Pause button triggers
    if (nlePlayBtn) nlePlayBtn.addEventListener('click', togglePlay);
    if (btnTogglePlay) btnTogglePlay.addEventListener('click', togglePlay);

    // Interactive Clips Jump
    interactiveClips.forEach(clip => {
        clip.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetTime = parseFloat(clip.getAttribute('data-time')) || 0;
            const label = clip.getAttribute('data-label') || 'Clip';
            setPlayheadPosition(targetTime);
            showToolToast(`Jump to: ${label}`);
            if (!isPlaying) togglePlay();
        });
    });

    // Tool Palette selection
    toolBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toolBtns.forEach(b => b.classList.remove('tool-active'));
            btn.classList.add('tool-active');
            currentActiveTool = btn.getAttribute('data-tool');
            const toolTitle = btn.getAttribute('title') || 'Tool';
            showToolToast(`Active: ${toolTitle}`);

            if (currentActiveTool === 'razor') {
                timelineContainer.style.cursor = 'crosshair';
            } else {
                timelineContainer.style.cursor = 'pointer';
            }
        });
    });

    // Timeline Scrubbing & Razor Cut Click
    if (timelineContainer) {
        let isScrubbing = false;

        const handleScrub = (e) => {
            const rect = timelineContainer.getBoundingClientRect();
            const clientX = e.clientX || (e.touches && e.touches[0].clientX);
            if (clientX === undefined) return;
            const clickX = clientX - rect.left - 42;
            const laneWidth = rect.width - 42;
            if (laneWidth > 0) {
                const percentage = (clickX / laneWidth) * 100;
                setPlayheadPosition(percentage);
            }
        };

        timelineContainer.addEventListener('mousedown', (e) => {
            if (currentActiveTool === 'razor') {
                // Add razor cut line
                const rect = timelineContainer.getBoundingClientRect();
                const clickX = e.clientX - rect.left - 42;
                const laneWidth = rect.width - 42;
                if (laneWidth > 0 && clipCutsContainer) {
                    const cutPercent = (clickX / laneWidth) * 100;
                    const newCut = document.createElement('span');
                    newCut.style.left = `${cutPercent}%`;
                    clipCutsContainer.appendChild(newCut);
                    showToolToast(`Razor Cut at ${cutPercent.toFixed(1)}%`);
                }
            } else {
                isScrubbing = true;
                handleScrub(e);
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (isScrubbing) handleScrub(e);
        });

        window.addEventListener('mouseup', () => {
            isScrubbing = false;
        });

        timelineContainer.addEventListener('touchstart', (e) => {
            handleScrub(e);
        }, { passive: true });

        timelineContainer.addEventListener('touchmove', (e) => {
            handleScrub(e);
        }, { passive: true });
    }

    // Transport buttons
    if (btnToStart) {
        btnToStart.addEventListener('click', () => {
            setPlayheadPosition(0);
            showToolToast('Jump to Sequence Start');
        });
    }

    if (btnPrevFrame) {
        btnPrevFrame.addEventListener('click', () => {
            setPlayheadPosition(playProgress - 4);
        });
    }

    if (btnNextFrame) {
        btnNextFrame.addEventListener('click', () => {
            setPlayheadPosition(playProgress + 4);
        });
    }

    if (btnLoop) {
        btnLoop.addEventListener('click', () => {
            showToolToast('Seamless Loop: Active 🔁');
            btnLoop.classList.toggle('tool-active');
        });
    }

    // Window Dots interactions
    const dotRed = document.querySelector('.window-dots .dot.red');
    const dotGreen = document.querySelector('.window-dots .dot.green');
    const dotYellow = document.querySelector('.window-dots .dot.yellow');

    if (dotRed) {
        dotRed.style.cursor = 'pointer';
        dotRed.addEventListener('click', () => {
            setPlayheadPosition(0);
            if (isPlaying) togglePlay();
            showToolToast('Timeline Reset (00:00:00)');
        });
    }

    if (dotYellow) {
        dotYellow.style.cursor = 'pointer';
        dotYellow.addEventListener('click', () => {
            togglePlay();
            showToolToast(isPlaying ? 'Timeline Resumed' : 'Timeline Paused');
        });
    }

    if (dotGreen) {
        dotGreen.style.cursor = 'pointer';
        dotGreen.addEventListener('click', () => {
            if (nleCard) {
                nleCard.classList.toggle('nle-expanded');
                showToolToast('Cinema Preview Mode');
            }
        });
    }

    // Global Keyboard Shortcuts (Spacebar to Play/Pause, C for Razor, V for Select)
    window.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.code === 'Space') {
            e.preventDefault();
            togglePlay();
        } else if (e.code === 'ArrowLeft') {
            e.preventDefault();
            setPlayheadPosition(playProgress - 3);
        } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            setPlayheadPosition(playProgress + 3);
        } else if (e.key === 'c' || e.key === 'C') {
            const razorBtn = document.querySelector('.tool-btn[data-tool="razor"]');
            if (razorBtn) razorBtn.click();
        } else if (e.key === 'v' || e.key === 'V') {
            const selectBtn = document.querySelector('.tool-btn[data-tool="select"]');
            if (selectBtn) selectBtn.click();
        }
    });

    /* ==========================================================================
       5. INTERACTIVE BEFORE & AFTER COLOR GRADING / VFX SLIDER
       ========================================================================= */
    const baContainer = document.getElementById('baContainer');
    const baBeforeLayer = document.getElementById('baBeforeLayer');
    const baHandle = document.getElementById('baHandle');
    const presetButtons = document.querySelectorAll('.preset-btn');
    const baAfterBg = document.getElementById('baAfterBg');

    if (baContainer && baBeforeLayer && baHandle) {
        let isDraggingBa = false;

        function setBaSlider(xPos) {
            const rect = baContainer.getBoundingClientRect();
            let posPercent = ((xPos - rect.left) / rect.width) * 100;
            posPercent = Math.max(5, Math.min(95, posPercent));

            baBeforeLayer.style.width = `${posPercent}%`;
            baHandle.style.left = `${posPercent}%`;
        }

        baContainer.addEventListener('mousedown', (e) => {
            isDraggingBa = true;
            setBaSlider(e.clientX);
        });

        window.addEventListener('mousemove', (e) => {
            if (isDraggingBa) {
                setBaSlider(e.clientX);
            }
        });

        window.addEventListener('mouseup', () => {
            isDraggingBa = false;
        });

        baContainer.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches[0]) {
                setBaSlider(e.touches[0].clientX);
            }
        }, { passive: true });

        baContainer.addEventListener('touchmove', (e) => {
            if (e.touches && e.touches[0]) {
                setBaSlider(e.touches[0].clientX);
            }
        }, { passive: true });

        const presetGradients = {
            cinematic: 'linear-gradient(135deg, rgba(6, 182, 212, 0.25) 0%, rgba(249, 115, 22, 0.25) 100%), radial-gradient(circle at 75% 30%, #1e1b4b 0%, #030712 100%)',
            moody: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(51, 65, 85, 0.7) 100%), radial-gradient(circle at 50% 50%, #090d16 0%, #020408 100%)',
            neon: 'linear-gradient(135deg, rgba(236, 72, 153, 0.35) 0%, rgba(6, 182, 212, 0.35) 100%), radial-gradient(circle at 80% 20%, #2e1065 0%, #030712 100%)',
            clean: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(241, 245, 249, 0.1) 100%), radial-gradient(circle at 30% 70%, #0c4a6e 0%, #080a0f 100%)'
        };

        presetButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                presetButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const presetKey = btn.getAttribute('data-preset');
                if (baAfterBg && presetGradients[presetKey]) {
                    baAfterBg.style.background = presetGradients[presetKey];
                }
            });
        });
    }

    /* ==========================================================================
       6. INTERACTIVE EDITING STYLES SHOWCASE
       ========================================================================== */
    const styleTabs = document.querySelectorAll('.style-tab-btn');
    const styleHeading = document.getElementById('styleHeading');
    const styleDesc = document.getElementById('styleDesc');
    const styleTag = document.getElementById('styleTag');
    const styleFeatures = document.getElementById('styleFeatures');
    const stylePlatform = document.getElementById('stylePlatform');
    const styleAudience = document.getElementById('styleAudience');
    const styleRetention = document.getElementById('styleRetention');

    const stylesData = {
        hormozi: {
            tag: '🔥 High Retention Guaranteed',
            title: 'Gaya Alex Hormozi (Fast-Paced & Energetic)',
            desc: 'Gaya editing dengan kecepatan tinggi yang dirancang untuk membunuh kebosanan audiens. Menggunakan kata kunci beranimasi warna-warni, sound effect di setiap transisi, zoom punch, dan emoji pop-up.',
            features: [
                { icon: 'fas fa-bolt', text: 'Auto Kinetic Subtitles' },
                { icon: 'fas fa-volume-high', text: 'Punchy Pop & Whoosh SFX' },
                { icon: 'fas fa-magnifying-glass-plus', text: 'Dynamic Zoom In/Out' },
                { icon: 'fas fa-icons', text: '3D Emojis & Stock Overlays' }
            ],
            platform: 'TikTok, Instagram Reels, YT Shorts',
            audience: 'Gen-Z, Digital Entrepreneurs, Creators',
            retention: '+90% Completion Rate'
        },
        vox: {
            tag: '🎬 Deep Storytelling & Journalism',
            title: 'Gaya Vox & Johnny Harris (Documentary Motion)',
            desc: 'Fokus pada kekuatan visual storytelling dan penjelasan data yang elegan. Menggunakan peta 3D interaktif, tekstur kertas beranimasi, clipping koran, dan grafik animasi kustom.',
            features: [
                { icon: 'fas fa-map-location-dot', text: '3D Map & Route Animation' },
                { icon: 'fas fa-newspaper', text: 'Paper Cut-Out & Textures' },
                { icon: 'fas fa-chart-line', text: 'Dynamic Data Infographics' },
                { icon: 'fas fa-music', text: 'Cinematic Ambient Soundscape' }
            ],
            platform: 'YouTube Long-Form, Video Essays, Edukasi',
            audience: 'Tech Enthusiasts, Professionals, Learners',
            retention: '65% - 75% Average View Duration'
        },
        ali: {
            tag: '✨ Minimalist & Peaceful Aesthetic',
            title: 'Gaya Ali Abdaal (Clean Aesthetic & Productive)',
            desc: 'Desain bersih dan menenangkan yang mengedepankan kejelasan pesan. Tipografi modern yang halus, lower-thirds elegan, pencahayaan moody, dan soundscape lo-fi berkualitas tinggi.',
            features: [
                { icon: 'fas fa-font', text: 'Clean Sans-Serif Typography' },
                { icon: 'fas fa-palette', text: 'Soft Pastel Color Grade' },
                { icon: 'fas fa-headphones-simple', text: 'Relaxing Lo-Fi Background Music' },
                { icon: 'fas fa-desktop', text: 'Smooth B-Roll & Screen Insets' }
            ],
            platform: 'YouTube Vlogs, Podcasts, Personal Brands',
            audience: 'Book Readers, Students, Professionals',
            retention: 'High Watch Time & High Trust'
        },
        cyber: {
            tag: '⚡ High Converting Direct Response',
            title: 'Cinematic Commercial & Brand Ads',
            desc: 'Video komersial dirancang khusus untuk memicu aksi beli (Conversion-Focused). Hook 3 detik pertama dengan visual macro B-Roll yang menggoda, dynamic color grading, dan CTA tajam.',
            features: [
                { icon: 'fas fa-bullseye', text: '3-Sec Attention Grabbing Hook' },
                { icon: 'fas fa-wand-magic-sparkles', text: 'Macro Cinematic B-Roll' },
                { icon: 'fas fa-arrow-trend-up', text: 'Conversion-Driven CTA Screens' },
                { icon: 'fas fa-clapperboard', text: 'Hollywood Grade Rec.709 Color' }
            ],
            platform: 'Meta Ads (FB/IG), TikTok Ads, Landing Page',
            audience: 'Potential Buyers & Targeted Leads',
            retention: '4x - 6x Return on Ad Spend (ROAS)'
        }
    };

    styleTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            styleTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const key = tab.getAttribute('data-style');
            const data = stylesData[key];
            if (!data) return;

            styleTag.innerText = data.tag;
            styleHeading.innerText = data.title;
            styleDesc.innerText = data.desc;
            stylePlatform.innerText = data.platform;
            styleAudience.innerText = data.audience;
            styleRetention.innerText = data.retention;

            styleFeatures.innerHTML = data.features.map(f => `
                <div class="s-feat"><i class="${f.icon}"></i> <span>${f.text}</span></div>
            `).join('');
        });
    });

    /* ==========================================================================
       7. PORTFOLIO FILTER TABS
       ========================================================================== */
    const portFilterBtns = document.querySelectorAll('.port-filter-btn');
    const portCards = document.querySelectorAll('.portfolio-card');

    portFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            portFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            portCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (filterValue === 'all' || cardCat === filterValue) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(15px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 250);
                }
            });
        });
    });

    /* ==========================================================================
       8. PROJECT PRICE ESTIMATOR CALCULATOR
       ========================================================================== */
    const typeCards = document.querySelectorAll('.type-card');
    const qtySlider = document.getElementById('videoQtySlider');
    const qtyDisplay = document.getElementById('videoQtyDisplay');
    const addonSubs = document.getElementById('addonSubs');
    const addonSfx = document.getElementById('addonSfx');
    const addonColor = document.getElementById('addonColor');
    const addonThumb = document.getElementById('addonThumb');
    const addonRush = document.getElementById('addonRush');

    const sumVideoType = document.getElementById('sumVideoType');
    const sumQty = document.getElementById('sumQty');
    const sumBaseTotal = document.getElementById('sumBaseTotal');
    const sumAddonTotal = document.getElementById('sumAddonTotal');
    const discountRow = document.getElementById('discountRow');
    const sumDiscount = document.getElementById('sumDiscount');
    const sumTurnaround = document.getElementById('sumTurnaround');
    const totalAmount = document.getElementById('totalAmount');
    const btnWhatsappOrder = document.getElementById('btnWhatsappOrder');

    const basePrices = {
        shorts: { name: 'Short-Form (Reels/TikTok)', unitPrice: 200000, turnaroundPerVid: 0.5 },
        youtube: { name: 'YouTube Long-Form', unitPrice: 350000, turnaroundPerVid: 1.5 },
        ads: { name: 'Commercial & Iklan Produk', unitPrice: 450000, turnaroundPerVid: 1.0 },
        podcast: { name: 'Podcast Repurposing Pack', unitPrice: 750000, turnaroundPerVid: 2.0 }
    };

    let selectedType = 'shorts';

    function calculateTotal() {
        const qty = parseInt(qtySlider.value, 10) || 1;
        const selectedRadio = document.querySelector('input[name="videoType"]:checked');
        
        let unitPrice = 200000;
        let typeName = 'Short-Form (Reels/TikTok)';
        let turnaroundRate = 0.5;

        if (selectedRadio) {
            const val = selectedRadio.value;
            if (basePrices[val]) {
                unitPrice = basePrices[val].unitPrice;
                typeName = basePrices[val].name;
                turnaroundRate = basePrices[val].turnaroundPerVid;
            }
            if (selectedRadio.dataset.price) {
                unitPrice = parseInt(selectedRadio.dataset.price, 10);
            }
            if (selectedRadio.dataset.name) {
                typeName = selectedRadio.dataset.name;
            }
            if (selectedRadio.dataset.turnaround) {
                turnaroundRate = parseFloat(selectedRadio.dataset.turnaround);
            }
        }

        const baseTotal = unitPrice * qty;

        let addonsPerVid = 0;
        let rushFee = 0;

        if (addonSubs && addonSubs.checked) addonsPerVid += parseInt(addonSubs.value, 10);
        if (addonSfx && addonSfx.checked) addonsPerVid += parseInt(addonSfx.value, 10);
        if (addonColor && addonColor.checked) addonsPerVid += parseInt(addonColor.value, 10);
        if (addonThumb && addonThumb.checked) addonsPerVid += parseInt(addonThumb.value, 10);
        if (addonRush && addonRush.checked) rushFee = parseInt(addonRush.value, 10);

        const totalAddons = (addonsPerVid * qty) + rushFee;
        const subtotal = baseTotal + totalAddons;

        let discountPercent = 0;
        if (qty >= 20) discountPercent = 15;
        else if (qty >= 10) discountPercent = 10;
        else if (qty >= 4) discountPercent = 5;

        const discountAmount = Math.round((subtotal * discountPercent) / 100);
        const finalTotal = subtotal - discountAmount;

        let days = Math.ceil(qty * turnaroundRate);
        if (addonRush && addonRush.checked) {
            days = Math.max(1, Math.ceil(days / 2));
        }
        let turnaroundText = `${days} - ${days + 1} Hari Kerja`;
        if (days === 1) turnaroundText = '24 Jam (Express Delivery ⚡)';

        const formatIDR = (num) => new Intl.NumberFormat('id-ID').format(num);

        if (sumVideoType) sumVideoType.innerText = typeName;
        if (sumQty) sumQty.innerText = `${qty} Video`;
        if (sumBaseTotal) sumBaseTotal.innerText = `Rp ${formatIDR(baseTotal)}`;
        if (sumAddonTotal) sumAddonTotal.innerText = `Rp ${formatIDR(totalAddons)}`;

        if (discountRow && sumDiscount) {
            if (discountPercent > 0) {
                discountRow.style.display = 'flex';
                sumDiscount.innerText = `-Rp ${formatIDR(discountAmount)} (${discountPercent}%)`;
            } else {
                discountRow.style.display = 'none';
            }
        }

        if (sumTurnaround) sumTurnaround.innerText = turnaroundText;
        if (totalAmount) totalAmount.innerText = formatIDR(finalTotal);

        if (qtyDisplay) {
            let labelTag = 'Paket Satuan';
            if (qty >= 20) labelTag = 'Paket Bulanan Pro (Hemat 15%)';
            else if (qty >= 10) labelTag = 'Paket 2 Minggu (Hemat 10%)';
            else if (qty >= 4) labelTag = 'Paket Mingguan (Hemat 5%)';
            qtyDisplay.innerText = `${qty} Video (${labelTag})`;
        }

        updateWhatsAppLink(typeName, qty, finalTotal, turnaroundText);
    }

    function updateWhatsAppLink(typeName, qty, total, turnaround) {
        if (!btnWhatsappOrder) return;
        const formatIDR = (num) => new Intl.NumberFormat('id-ID').format(num);
        
        let addonList = [];
        if (addonSubs && addonSubs.checked) addonList.push('Kinetic Subtitles & Emoji');
        if (addonSfx && addonSfx.checked) addonList.push('Pro Sound Design');
        if (addonColor && addonColor.checked) addonList.push('4K Color Grading');
        if (addonThumb && addonThumb.checked) addonList.push('Custom Thumbnail');
        if (addonRush && addonRush.checked) addonList.push('24h Express Delivery');

        const addonStr = addonList.length > 0 ? addonList.join(', ') : 'Tanpa Add-on';

        const message = `Halo TCR Studio (Try Cipta Ramadhan)! 👋
Saya ingin konsultasi & order jasa video editor dengan rincian kalkulator:

📋 *Paket:* ${typeName}
🎬 *Jumlah Video:* ${qty} Video
✨ *Add-ons:* ${addonStr}
⏱️ *Estimasi Pengerjaan:* ${turnaround}
💰 *Total Estimasi Biaya:* Rp ${formatIDR(total)}

Saya punya bahan mentah yang siap dikirim. Boleh minta arahan langkah selanjutnya? Terima kasih!`;

        const encodedMsg = encodeURIComponent(message);
        btnWhatsappOrder.href = `https://wa.me/6281234567890?text=${encodedMsg}`;
    }

    typeCards.forEach(card => {
        card.addEventListener('click', () => {
            typeCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const radioInput = card.querySelector('input[type="radio"]');
            if (radioInput) {
                radioInput.checked = true;
                selectedType = radioInput.value;
                calculateTotal();
            }
        });
    });

    if (qtySlider) qtySlider.addEventListener('input', calculateTotal);

    [addonSubs, addonSfx, addonColor, addonThumb, addonRush].forEach(cb => {
        if (cb) {
            cb.addEventListener('change', () => {
                const parentLabel = cb.closest('.addon-checkbox');
                if (parentLabel) {
                    if (cb.checked) parentLabel.classList.add('active');
                    else parentLabel.classList.remove('active');
                }
                calculateTotal();
            });
            if (cb.checked && cb.closest('.addon-checkbox')) {
                cb.closest('.addon-checkbox').classList.add('active');
            }
        }
    });

    window.selectServiceInCalc = function(type) {
        const targetRadio = document.querySelector(`input[name="videoType"][value="${type}"]`);
        if (targetRadio) {
            const parentCard = targetRadio.closest('.type-card');
            if (parentCard) parentCard.click();
        }
    };

    calculateTotal();

    /* ==========================================================================
       9. FAQ ACCORDION & LIVE SEARCH
       ========================================================================== */
    const faqQuestions = document.querySelectorAll('.faq-question');
    const faqSearchInput = document.getElementById('faqSearchInput');
    const faqItems = document.querySelectorAll('.faq-item');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling;
            const icon = question.querySelector('i');
            const isOpen = answer.style.maxHeight && answer.style.maxHeight !== '0px';

            document.querySelectorAll('.faq-answer').forEach(ans => ans.style.maxHeight = null);
            document.querySelectorAll('.faq-question i').forEach(ic => ic.style.transform = 'rotate(0deg)');

            if (!isOpen) {
                answer.style.maxHeight = `${answer.scrollHeight + 30}px`;
                if (icon) icon.style.transform = 'rotate(180deg)';
            }
        });
    });

    if (faqSearchInput) {
        faqSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            faqItems.forEach(item => {
                const questionText = item.querySelector('.faq-question span').innerText.toLowerCase();
                const answerText = item.querySelector('.faq-answer p').innerText.toLowerCase();

                if (questionText.includes(query) || answerText.includes(query)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    /* ==========================================================================
       10. 3D MOUSE TILT EFFECT
       ========================================================================== */
    const tiltCards = document.querySelectorAll('.interactive-tilt');
    if (window.innerWidth > 1024) {
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -6;
                const rotateY = ((x - centerX) / centerX) * 6;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
            });
        });
    }

});