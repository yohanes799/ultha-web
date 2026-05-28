/* ==========================================================================
   SCRIPT.JS - INTERACTIVE LOGIC & PREMIUM EFFECTS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM ELEMENTS ---
    const gatewayScreen = document.getElementById('gatewayScreen');
    const dashboardScreen = document.getElementById('dashboardScreen');
    const openSurpriseBtn = document.getElementById('openSurpriseBtn');
    
    const musicToggle = document.getElementById('musicToggle');
    const celebrantNameText = document.getElementById('celebrantNameText');
    const celebrantPhoto = document.getElementById('celebrantPhoto');
    const polaroidCaptionName = document.getElementById('polaroidCaptionName');
    const polaroidCaptionDate = document.getElementById('polaroidCaptionDate');
    const celebrantWishText = document.getElementById('celebrantWishText');
    
    // Countdown elements
    const cdYears = document.getElementById('cdYears');
    const cdMonths = document.getElementById('cdMonths');
    const cdDays = document.getElementById('cdDays');
    const cdHours = document.getElementById('cdHours');
    const cdMinutes = document.getElementById('cdMinutes');
    const cdSeconds = document.getElementById('cdSeconds');
    const cdMs = document.getElementById('cdMs');
    
    // Candles & Cake
    const candles = document.querySelectorAll('.candle');
    const cakeMessage = document.getElementById('cakeMessage');
    
    // Customizer Drawer
    const customizerDrawer = document.getElementById('customizerDrawer');
    const customizerToggle = document.getElementById('customizerToggle');
    const customizerForm = document.getElementById('customizerForm');
    const inputName = document.getElementById('inputName');
    const inputBirthdate = document.getElementById('inputBirthdate');
    const inputPhotoFile = document.getElementById('inputPhotoFile');
    const inputPhotoUrl = document.getElementById('inputPhotoUrl');
    const inputWishes = document.getElementById('inputWishes');
    const resetCustomizerBtn = document.getElementById('resetCustomizerBtn');
    const fileUploadBtn = document.querySelector('.file-upload-btn');
    
    // Overlay Modal
    const wishOverlay = document.getElementById('wishOverlay');
    const closeOverlayBtn = document.getElementById('closeOverlayBtn');
    const modalWishesText = document.getElementById('modalWishesText');
    const modalSignatureText = document.getElementById('modalSignatureText');
    const modalActionBtn = document.getElementById('modalActionBtn');

    // Balloon Container
    const balloonsBg = document.getElementById('balloonsBg');

    // --- STATE MANAGEMENT ---
    let appState = {
        name: "Sarah Aulia",
        birthdate: "2000-05-28",
        photo: "assets/birthday_girl.png",
        wishes: "Hari ini adalah lembaran baru dalam hidupmu. Semoga di usiamu yang baru ini, setiap langkahmu dipenuhi dengan kebahagiaan yang melimpah, impianmu tercapai satu per satu, dan senyumanmu selalu menerangi orang-orang di sekitarmu. Teruslah menjadi versi terbaik dirimu. Selamat hari lahir! 💖",
        isMusicPlaying: false,
        candlesBlown: 0
    };

    // --- 1. LOCAL STORAGE & DATA LOADING ---
    const loadStateFromStorage = () => {
        const storedData = localStorage.getItem('birthday_surprise_data');
        if (storedData) {
            try {
                const parsed = JSON.parse(storedData);
                appState = { ...appState, ...parsed };
            } catch (e) {
                console.error("Gagal memuat data dari local storage", e);
            }
        }
        applyStateToDOM();
    };

    const saveStateToStorage = () => {
        const dataToSave = {
            name: appState.name,
            birthdate: appState.birthdate,
            photo: appState.photo,
            wishes: appState.wishes
        };
        localStorage.setItem('birthday_surprise_data', JSON.stringify(dataToSave));
    };

    const applyStateToDOM = () => {
        // Text updates
        celebrantNameText.textContent = appState.name;
        polaroidCaptionName.textContent = appState.name;
        celebrantWishText.textContent = appState.wishes;
        modalWishesText.textContent = appState.wishes;
        modalSignatureText.textContent = `Dari Seseorang yang Peduli ✨`;
        
        // Photo update
        celebrantPhoto.src = appState.photo;
        
        // Date formatting for caption
        const birthDateObj = new Date(appState.birthdate);
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = birthDateObj.toLocaleDateString('id-ID', options);
        polaroidCaptionDate.innerHTML = `<i class="far fa-calendar-alt"></i> ${formattedDate}`;

        // Sync customizer inputs
        inputName.value = appState.name;
        inputBirthdate.value = appState.birthdate;
        inputWishes.value = appState.wishes;
        if (appState.photo.startsWith('http')) {
            inputPhotoUrl.value = appState.photo;
        } else {
            inputPhotoUrl.value = '';
        }
    };

    // Initialize custom file input trigger
    fileUploadBtn.addEventListener('click', () => inputPhotoFile.click());
    inputPhotoFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            fileUploadBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Memuat...`;
            const reader = new FileReader();
            reader.onload = (event) => {
                appState.photo = event.target.result;
                fileUploadBtn.innerHTML = `<i class="fas fa-check"></i> Foto Diunggah`;
                inputPhotoUrl.value = ''; // Clear URL if local file selected
            };
            reader.readAsDataURL(file);
        }
    });

    // --- 2. BOKEH CANVAS PARTICLES ---
    const bokehCanvas = document.getElementById('bokehCanvas');
    const ctx = bokehCanvas.getContext('2d');
    let particles = [];

    const resizeCanvas = () => {
        bokehCanvas.width = window.innerWidth;
        bokehCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class BokehParticle {
        constructor() {
            this.x = Math.random() * bokehCanvas.width;
            this.y = Math.random() * bokehCanvas.height + bokehCanvas.height;
            this.radius = Math.random() * 25 + 5;
            this.speedY = Math.random() * 0.5 + 0.1;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.alpha = Math.random() * 0.25 + 0.05;
            // Palette matches the dark theme (purples, pinks, deep blues)
            const colors = ['197, 110, 255', '255, 94, 151', '94, 245, 255', '255, 215, 0'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            if (this.y < -this.radius) {
                this.y = bokehCanvas.height + this.radius;
                this.x = Math.random() * bokehCanvas.width;
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
            ctx.shadowBlur = this.radius * 0.5;
            ctx.shadowColor = `rgba(${this.color}, 0.5)`;
            ctx.fill();
            ctx.shadowBlur = 0; // reset
        }
    }

    const initBokeh = () => {
        particles = [];
        const particleCount = Math.min(Math.floor(window.innerWidth / 20), 60);
        for (let i = 0; i < particleCount; i++) {
            particles.push(new BokehParticle());
        }
    };
    initBokeh();

    const animateBokeh = () => {
        ctx.clearRect(0, 0, bokehCanvas.width, bokehCanvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateBokeh);
    };
    animateBokeh();

    // --- 3. WEB AUDIO API SYNTHESIZER (HAPPY BIRTHDAY MELODY) ---
    let audioCtx = null;
    let synthPlaying = false;
    let synthInterval = null;

    // Happy Birthday notes and durations in C major
    // Format: [Frequency, DurationInSeconds, DelayBeforeNextNoteInSeconds]
    const birthdayMelody = [
        [261.63, 0.4, 0.45], // C4 - Sa
        [261.63, 0.15, 0.18], // C4 - la
        [293.66, 0.5, 0.55], // D4 - mat
        [261.63, 0.5, 0.55], // C4 - u
        [349.23, 0.5, 0.55], // F4 - lang
        [329.63, 0.9, 1.0],  // E4 - ta-hun
        
        [261.63, 0.4, 0.45], // C4 - Sa
        [261.63, 0.15, 0.18], // C4 - la
        [293.66, 0.5, 0.55], // D4 - mat
        [261.63, 0.5, 0.55], // C4 - u
        [392.00, 0.5, 0.55], // G4 - lang
        [349.23, 0.9, 1.0],  // F4 - ta-hun
        
        [261.63, 0.4, 0.45], // C4 - Sa
        [261.63, 0.15, 0.18], // C4 - la
        [523.25, 0.5, 0.55], // C5 - mat
        [440.00, 0.5, 0.55], // A4 - pan
        [349.23, 0.5, 0.55], // F4 - jang
        [329.63, 0.5, 0.55], // E4 - u
        [293.66, 0.8, 0.9],  // D4 - sur-nya
        
        [466.16, 0.4, 0.45], // A#4 (Bb4) - Sa
        [466.16, 0.15, 0.18], // Bb4 - la
        [440.00, 0.5, 0.55], // A4 - mat
        [349.23, 0.5, 0.55], // F4 - se
        [392.00, 0.5, 0.55], // G4 - jah
        [349.23, 1.0, 1.3]   // F4 - te-ra
    ];

    const initAudio = () => {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    };

    const playTone = (freq, duration, type = 'triangle') => {
        if (!audioCtx) return;
        
        // Sound Engine Architecture: Oscillator -> GainNode (Envelope) -> Delay (Echo) -> MasterGain -> Destination
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        const delay = audioCtx.createDelay();
        const delayFeedback = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        // Echo/Reverb Setup
        delay.delayTime.setValueAtTime(0.25, audioCtx.currentTime);
        delayFeedback.gain.setValueAtTime(0.2, audioCtx.currentTime);
        
        // Envelope: soft music box pluck
        gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 0.05); // Attack
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration); // Decay/Release

        // Connection Graph
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination); // Direct path
        
        // Echo path
        gainNode.connect(delay);
        delay.connect(delayFeedback);
        delayFeedback.connect(delay);
        delay.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    };

    const playMelodyLoop = () => {
        let noteIndex = 0;

        const playNext = () => {
            if (!synthPlaying) return;
            
            const [freq, duration, delay] = birthdayMelody[noteIndex];
            
            // Play melody note
            playTone(freq, duration, 'triangle');
            
            // Add a warm soft chord backing dynamically
            if (noteIndex === 0 || noteIndex === 6) {
                // C major support chord (C4, E4) low volume
                playTone(130.81, duration * 1.5, 'sine'); // C3
            } else if (noteIndex === 4 || noteIndex === 16) {
                // F major support
                playTone(174.61, duration * 1.5, 'sine'); // F3
            } else if (noteIndex === 10) {
                // G major support
                playTone(196.00, duration * 1.5, 'sine'); // G3
            }

            noteIndex = (noteIndex + 1) % birthdayMelody.length;
            synthInterval = setTimeout(playNext, delay * 1000);
        };

        playNext();
    };

    const startMusic = () => {
        initAudio();
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        synthPlaying = true;
        musicToggle.classList.remove('muted');
        appState.isMusicPlaying = true;
        playMelodyLoop();
    };

    const stopMusic = () => {
        synthPlaying = false;
        if (synthInterval) clearTimeout(synthInterval);
        musicToggle.classList.add('muted');
        appState.isMusicPlaying = false;
    };

    musicToggle.addEventListener('click', () => {
        if (appState.isMusicPlaying) {
            stopMusic();
        } else {
            startMusic();
        }
    });

    // Special sound effect when all candles are blown
    const playMagicChime = () => {
        initAudio();
        const now = audioCtx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // Arpeggio C Major up to C6
        
        notes.forEach((freq, index) => {
            const time = now + index * 0.08;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time);
            
            gain.gain.setValueAtTime(0.001, time);
            gain.gain.linearRampToValueAtTime(0.12, time + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.6);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(time);
            osc.stop(time + 0.6);
        });
    };

    // Hiss sound effect for candle blowing out
    const playHiss = () => {
        initAudio();
        if (!audioCtx) return;
        
        const bufferSize = audioCtx.sampleRate * 0.25; // 0.25s of white noise
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1000;
        
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        
        noise.start();
    };

    // --- 4. HTML5 CANVAS CONFETTI SYSTEM ---
    const confettiCanvas = document.getElementById('confettiCanvas');
    const confCtx = confettiCanvas.getContext('2d');
    let confParticles = [];

    const resizeConfettiCanvas = () => {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeConfettiCanvas);
    resizeConfettiCanvas();

    class Confetti {
        constructor(x, y, color, isLaunch = false) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 8 + 4;
            this.color = color;
            this.opacity = 1;
            
            if (isLaunch) {
                // Exploding upwards and outward
                this.vx = Math.random() * 15 - 7.5;
                this.vy = -(Math.random() * 18 + 7);
            } else {
                // Falling soft
                this.vx = Math.random() * 4 - 2;
                this.vy = Math.random() * 3 + 2;
            }
            
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 10 - 5;
            this.gravity = 0.35;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += this.gravity;
            this.rotation += this.rotationSpeed;
            
            if (this.vy > 4) {
                this.vx *= 0.98; // terminal velocity dampening
            }
            
            // Fade out when nearing bottom
            if (this.y > confettiCanvas.height - 100) {
                this.opacity -= 0.02;
            }
        }

        draw() {
            confCtx.save();
            confCtx.translate(this.x, this.y);
            confCtx.rotate((this.rotation * Math.PI) / 180);
            confCtx.fillStyle = this.color;
            confCtx.globalAlpha = Math.max(this.opacity, 0);
            
            // Draw rectangle or circle particle
            if (Math.random() > 0.5) {
                confCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            } else {
                confCtx.beginPath();
                confCtx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
                confCtx.fill();
            }
            
            confCtx.restore();
        }
    }

    const triggerConfettiExplosion = (x, y) => {
        const colors = ['#bd5eff', '#ff5e8c', '#ffd700', '#5ef5ff', '#ff8d5e', '#a3ff5e'];
        for (let i = 0; i < 90; i++) {
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            confParticles.push(new Confetti(x, y, randomColor, true));
        }
    };

    const triggerSoftConfettiRain = () => {
        const colors = ['#bd5eff', '#ff5e8c', '#ffd700', '#5ef5ff'];
        if (confParticles.length < 150) {
            for (let i = 0; i < 2; i++) {
                const x = Math.random() * confettiCanvas.width;
                const randomColor = colors[Math.floor(Math.random() * colors.length)];
                confParticles.push(new Confetti(x, 0, randomColor, false));
            }
        }
    };

    const animateConfetti = () => {
        confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        
        confParticles = confParticles.filter(p => p.y < confettiCanvas.height && p.opacity > 0);
        
        confParticles.forEach(p => {
            p.update();
            p.draw();
        });
        
        // If surprise dashboard is open, keep a gentle rainfall
        if (dashboardScreen.classList.contains('active')) {
            triggerSoftConfettiRain();
        }
        
        requestAnimationFrame(animateConfetti);
    };
    animateConfetti();

    // --- 5. DETAILED PRECISION COUNTDOWN TIMER ---
    let countdownInterval = null;

    const startCountdown = () => {
        if (countdownInterval) clearInterval(countdownInterval);

        const updateTimer = () => {
            const birthDate = new Date(appState.birthdate);
            const now = new Date();
            
            let diffMs = now.getTime() - birthDate.getTime();
            
            if (diffMs < 0) {
                // Target birthday is in the future
                cdYears.textContent = "00";
                cdMonths.textContent = "00";
                cdDays.textContent = "00";
                cdHours.textContent = "00";
                cdMinutes.textContent = "00";
                cdSeconds.textContent = "00";
                cdMs.textContent = "000";
                return;
            }

            // High Precision exact Age algorithm:
            let years = now.getFullYear() - birthDate.getFullYear();
            let months = now.getMonth() - birthDate.getMonth();
            let days = now.getDate() - birthDate.getDate();

            if (days < 0) {
                // Borrow from previous month
                const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
                days += prevMonth.getDate();
                months--;
            }
            if (months < 0) {
                months += 12;
                years--;
            }

            // Remainder calculations for hours, mins, secs, ms
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const seconds = now.getSeconds();
            const ms = now.getMilliseconds();

            // Animate only if changed to prevent DOM thrashing
            const setVal = (el, val, formatLength = 2) => {
                const valStr = String(val).padStart(formatLength, '0');
                if (el.textContent !== valStr) {
                    el.textContent = valStr;
                }
            };

            setVal(cdYears, years);
            setVal(cdMonths, months);
            setVal(cdDays, days);
            setVal(cdHours, hours);
            setVal(cdMinutes, minutes);
            setVal(cdSeconds, seconds);
            setVal(cdMs, ms, 3);
        };

        // 10ms interval for extremely fluid high fidelity millisecond counts
        countdownInterval = setInterval(updateTimer, 10);
    };

    // --- 6. FLOATING BALLOONS GENERATOR ---
    const spawnBalloon = () => {
        const colors = [
            'rgba(255, 94, 151, 0.75)',  // pink
            'rgba(197, 110, 255, 0.75)', // purple
            'rgba(94, 245, 255, 0.75)',  // cyan
            'rgba(255, 215, 0, 0.75)'    // gold
        ];
        
        const balloon = document.createElement('div');
        balloon.className = 'balloon';
        
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        balloon.style.backgroundColor = randomColor;
        balloon.style.left = `${Math.random() * 85 + 5}%`;
        
        const sizeMultiplier = Math.random() * 0.6 + 0.7; // size varying between 70% and 130%
        balloon.style.transform = `scale(${sizeMultiplier})`;
        
        const duration = Math.random() * 8 + 8; // 8s to 16s float speed
        balloon.style.animationDuration = `${duration}s`;

        // String
        const line = document.createElement('div');
        line.className = 'balloon-line';
        balloon.appendChild(line);

        balloonsBg.appendChild(balloon);
        
        // Remove after animated out
        setTimeout(() => {
            balloon.remove();
        }, duration * 1000);
    };

    let balloonTimer = null;
    const startBalloons = () => {
        if (balloonTimer) clearInterval(balloonTimer);
        // Spawn a balloon every 2.5 seconds
        balloonTimer = setInterval(spawnBalloon, 2500);
        // Spawn immediate first few
        for (let i = 0; i < 4; i++) {
            setTimeout(spawnBalloon, i * 400);
        }
    };

    // --- 7. CANDLES & CAKE INTERACTION ---
    candles.forEach(candle => {
        candle.addEventListener('click', () => {
            if (candle.classList.contains('extinguished')) return;
            
            candle.classList.add('extinguished');
            appState.candlesBlown++;
            playHiss();

            // Spawn smoke/spark visual at blow location
            const rect = candle.getBoundingClientRect();
            triggerConfettiExplosion(rect.left + rect.width / 2, rect.top);

            if (appState.candlesBlown === candles.length) {
                // ALL CANDLES ARE BLOWN!
                stopMusic();
                playMagicChime();
                
                // Big celebration confetti blast!
                setTimeout(() => {
                    triggerConfettiExplosion(window.innerWidth / 4, window.innerHeight);
                    triggerConfettiExplosion(window.innerWidth * 0.75, window.innerHeight);
                    triggerConfettiExplosion(window.innerWidth / 2, window.innerHeight / 2);
                }, 400);

                setTimeout(() => {
                    // Reveal hidden cake message on right card
                    cakeMessage.classList.remove('hidden');
                    // Reveal modal overlay with heartfelt card
                    wishOverlay.classList.add('open');
                }, 1200);
            }
        });
    });

    // --- 8. GATEWAY UNVEIL MECHANICS ---
    openSurpriseBtn.addEventListener('click', () => {
        // Transition screens
        gatewayScreen.classList.remove('active');
        dashboardScreen.classList.add('active');
        
        // Fire starting confetti splash
        triggerConfettiExplosion(window.innerWidth / 2, window.innerHeight * 0.85);
        setTimeout(() => {
            triggerConfettiExplosion(window.innerWidth / 4, window.innerHeight);
            triggerConfettiExplosion(window.innerWidth * 0.75, window.innerHeight);
        }, 500);

        // Turn on features
        startMusic();
        startCountdown();
        startBalloons();
    });

    // --- 9. LIVE CUSTOMIZER LOGIC ---
    customizerToggle.addEventListener('click', () => {
        customizerDrawer.classList.toggle('open');
    });

    // Handle form submit (Save changes)
    customizerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        appState.name = inputName.value.trim();
        appState.birthdate = inputBirthdate.value;
        appState.wishes = inputWishes.value.trim();
        
        // Capture photo url if present and file is empty
        if (inputPhotoUrl.value.trim() !== '') {
            appState.photo = inputPhotoUrl.value.trim();
        }

        saveStateToStorage();
        applyStateToDOM();
        
        // Close drawer and feedback confeti
        customizerDrawer.classList.remove('open');
        triggerConfettiExplosion(window.innerWidth / 2, window.innerHeight);
        
        // Restart countdown with new birthdate
        startCountdown();
    });

    // Reset default
    resetCustomizerBtn.addEventListener('click', () => {
        localStorage.removeItem('birthday_surprise_data');
        appState = {
            name: "Sarah Aulia",
            birthdate: "2000-05-28",
            photo: "assets/birthday_girl.png",
            wishes: "Hari ini adalah lembaran baru dalam hidupmu. Semoga di usiamu yang baru ini, setiap langkahmu dipenuhi dengan kebahagiaan yang melimpah, impianmu tercapai satu per satu, dan senyumanmu selalu menerangi orang-orang di sekitarmu. Teruslah menjadi versi terbaik dirimu. Selamat hari lahir! 💖",
            isMusicPlaying: appState.isMusicPlaying,
            candlesBlown: appState.candlesBlown
        };
        fileUploadBtn.innerHTML = `<i class="fas fa-upload"></i> Unggah Foto Lokal`;
        inputPhotoFile.value = '';
        applyStateToDOM();
        startCountdown();
        triggerConfettiExplosion(window.innerWidth / 2, window.innerHeight);
    });

    // --- 10. MODAL / OVERLAY EVENTS ---
    const closeModal = () => {
        wishOverlay.classList.remove('open');
        // Restart lo-fi melody when they exit the modal for standard atmospheric vibe
        startMusic();
    };

    closeOverlayBtn.addEventListener('click', closeModal);
    modalActionBtn.addEventListener('click', closeModal);
    
    // Close modal if user clicks background overlay
    wishOverlay.addEventListener('click', (e) => {
        if (e.target === wishOverlay) {
            closeModal();
        }
    });

    // --- INITIALIZATION ON LOAD ---
    loadStateFromStorage();
});
