// =============================================
// HEARTSYNC AI - DEV EDITION
// COMPLETE ROMANTIC EXPERIENCE
// =============================================

const $ = id => document.getElementById(id);

const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

let visitorName = "";
let meteorMode = false;
let fireworkMode = false;

let stream = null;
let session = 0;


// =============================================
// 1. BACKGROUND MUSIC
// =============================================

const music = $("music");

music.volume = 0.45;

let muted = false;

async function playMusic() {

    if (muted) return;

    try {

        await music.play();

        $("sound").textContent = "♫ Music on";

    } catch (error) {

        console.error(error);

        $("sound").textContent = "♫ Play music";
    }
}

$("sound").onclick = () => {

    if (music.paused) {

        muted = false;

        playMusic();

    } else {

        muted = true;

        music.pause();

        $("sound").textContent = "♫ Music off";
    }
};


// =============================================
// 2. SCENE MANAGEMENT
// =============================================

function show(chapter, symbol, line, detail,
              button, action) {

    $("chapter").textContent = chapter;

    $("symbol").textContent = symbol;

    $("line").textContent = line;

    $("detail").textContent = detail;

    $("detail").style.whiteSpace = "pre-line";

    $("next").hidden = !action;

    $("next").textContent = button || "";

    $("next").onclick = action || null;
}


// =============================================
// 3. TYPEWRITER EFFECT
// =============================================

async function typeWriter(text) {

    $("line").textContent = "";

    if (reduced) {

        $("line").textContent = text;

        return;
    }

    for (const character of text) {

        $("line").textContent += character;

        await wait(35);
    }
}


// =============================================
// 4. VISITOR REGISTRATION
// =============================================

$("form").onsubmit = async event => {

    event.preventDefault();

    const name = $("name").value.trim();

    const button =
        event.target.querySelector("button");

    $("error").textContent = "";

    if (!name || name.length > 80) {

        $("error").textContent =
            "Please enter a valid name.";

        return;
    }

    if (button.disabled) return;

    button.disabled = true;

    button.textContent =
        "Preparing your universe...";

    playMusic();

    try {

        const response = await fetch("/register", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error("Registration failed");
        }

        visitorName = result.name;

        $("welcome").hidden = true;

        $("story").hidden = false;

        show(

            "H E A R T S Y N C · A I",

            "♡",

            `Welcome, ${visitorName}.`,

            "Tonight, this little universe belongs to you.",

            "Discover our story ✧",

            beginStory
        );

    } catch (error) {

        $("error").textContent =
            "Unable to save your name. Please try again.";

        console.error(error);

    } finally {

        button.disabled = false;

        button.textContent =
            "Enter my universe ✧";
    }
};


// =============================================
// 5. CHAPTER I - WHEN I FOUND YOU
// =============================================

async function beginStory() {

    show(

        "CHAPTER I · WHEN I FOUND YOU",

        "✧",

        "",

        "",

        null,

        null
    );

    const messages = [

        `${visitorName}, of all the things I could have created, I wanted to create something just for you.`,

        "Before you, the stars were just stars.",

        "Now, every little light in the sky reminds me of you.",

        "Your smile is my favourite kind of sunshine.",

        "Some people make the world brighter simply by being in it. You are one of them.",

        "If my heart could write code, every line would lead back to you.",

        "I would choose a quiet moment with you over a thousand beautiful sunsets.",

        "Even ordinary moments feel extraordinary when I think of you.",

        "If I could pause time, I would pause it during the moments when you smile.",

        "I don't need a perfect universe. I just hope to share a little corner of this one with you.",

        `${visitorName}, of all the beautiful possibilities in this universe, meeting you is my favourite.`

    ];

    for (const message of messages) {

        await typeWriter(message);

        await wait(2300);
    }

    show(

        "CHAPTER I · WHEN I FOUND YOU",

        "♡",

        "Shall we make a wish together?",

        "There is something beautiful waiting among the stars.",

        "Chapter II · Shooting Stars ✧",

        wishChapter
    );
}


// =============================================
// 6. CHAPTER II - SHOOTING STARS
// =============================================

function wishChapter() {

    meteorMode = true;

    for (let i = 0; i < 20; i++) {

        createMeteor();

        createDust();
    }

    show(

        "CHAPTER II · A WISH UPON A STAR",

        "✦",

        `${visitorName}, close your eyes. Make a wish.`,

        "If the universe granted me a thousand wishes, I would spend every single one wishing for your happiness.",

        "I've made my wish ✧",

        wishCompleted
    );
}


// =============================================
// 7. WISH COMPLETED
// =============================================

function wishCompleted() {

    for (let i = 0; i < 30; i++) {

        createMeteor();

        createDust();
    }

    show(

        "THE UNIVERSE IS LISTENING",

        "∞",

        "Perhaps my favourite wish is already here.",

        "Among billions of souls, yours is the one I am hoping to find.",

        "Find that person ✧",

        cameraChapter
    );
}


// =============================================
// 8. CHAPTER III - FACE RECOGNITION
// =============================================

function cameraChapter() {

    meteorMode = false;

    $("choices").hidden = true;

    $("camera").hidden = false;

    $("progress").value = 0;

    $("enable").disabled = false;

    $("enable").textContent =
        "Enable camera and face matching ✧";

    $("skip").textContent =
        "Continue without camera";

    $("status").textContent =
        "Camera is currently off.";

    show(

        "CHAPTER III · HEARTSYNC AI",

        "◎",

        "Searching for someone special...",

        "One face. One heart. One beautiful connection.",

        null,

        null
    );
}


// Camera fallback if recognition.js fails to load

$("enable").onclick = () => {

    $("status").textContent =
        "Face recognition is unavailable. Please continue without the camera.";
};


// =============================================
// 9. STOP CAMERA
// =============================================

function stopCamera() {

    session++;

    if (stream) {

        stream.getTracks().forEach(track => {

            track.stop();
        });
    }

    stream = null;

    $("video").srcObject = null;

    $("scan").hidden = true;

    const overlay = $("overlay");

    overlay.getContext("2d").clearRect(

        0,

        0,

        overlay.width,

        overlay.height
    );
}


// =============================================
// 10. PERSONAL CONFIRMATION
// Called by recognition.js
// =============================================

function confirmPerson(detected) {

    stopCamera();

    $("camera").hidden = true;

    $("choices").hidden = false;

    $("yes").textContent =
        "Yes, that's me ♡";

    $("no").textContent =
        "Just visiting";

    $("yes").onclick = romanticReveal;

    $("no").onclick = guestScreen;

    show(

        "CHAPTER III · PERSONAL CONNECTION",

        "♡",

        detected
            ? "Face detected successfully."
            : "A beautiful connection awaits.",

        "Are you the special person this universe was created for?",

        null,

        null
    );
}

$("skip").onclick = () => {

    confirmPerson(false);
};


// =============================================
// 11. ROMANTIC REVEAL
// =============================================

async function romanticReveal() {

    $("choices").hidden = true;

    meteorMode = true;

    for (let i = 0; i < 30; i++) {

        createMeteor();

        createDust();
    }

    show(

        "CONNECTION CONFIRMED",

        "♡",

        "",

        "",

        null,

        null
    );

    const messages = [

        `${visitorName}, my universe feels a little brighter with you in it.`,

        "If I could give you one thing, it would be the ability to see yourself through my eyes.",

        "Then perhaps you would understand how truly special you are.",

        "The universe has billions of stars, but the light I hope to see is your smile.",

        "I cannot promise that every day will be perfect.",

        "But I would love to share the beautiful days, the ordinary days and even the difficult ones with you.",

        "Because sometimes, the most beautiful place in the world is beside someone who makes you feel at home."

    ];

    for (const message of messages) {

        await typeWriter(message);

        await wait(2200);
    }

    show(

        "CHAPTER IV · BEYOND THE STARS",

        "∞",

        "There is something my heart has been waiting to tell you.",

        "I have kept a little secret, just for you.",

        "Discover my secret ♡",

        secretEnvelope
    );
}


// =============================================
// 12. CHAPTER IV - SECRET LOVE LETTER
// =============================================

function secretEnvelope() {

    meteorMode = true;

    show(

        "CHAPTER IV · A LETTER FROM DEV",

        "✉",

        "Some feelings deserve more than words.",

        "Inside this little letter is something my heart has wanted to say for a long time.",

        "Open my heart ✧",

        openLoveLetter
    );
}


// =============================================
// 13. OPEN THE LOVE LETTER
// =============================================

function openLoveLetter() {

    const letter =

        `Dear ${visitorName},\n\n` +

        "Somewhere between our little conversations, your laughter and your beautiful smile, you became someone truly special to me.\n\n" +

        "I love the way the simplest moments become beautiful when you're around.\n\n" +

        "I want to hear about your dreams, celebrate your achievements and support you on the days when life feels difficult.\n\n" +

        "I don't know exactly what the future holds, but I would love the opportunity to discover it with you.\n\n" +

        "You deserve happiness, kindness and love in every possible universe.\n\n" +

        "With love,\nDev ♡";

    show(

        "FOR YOUR EYES ONLY",

        "♡",

        "A letter from my heart.",

        letter,

        "One last question...",

        proposalIntroduction
    );
}


// =============================================
// 14. CHAPTER V - BEFORE THE PROPOSAL
// =============================================

async function proposalIntroduction() {

    show(

        "CHAPTER V · MY HEART'S QUESTION",

        "∞",

        "",

        "",

        null,

        null
    );

    const messages = [

        "I cannot promise you a perfect fairy tale.",

        "But I can offer you honest feelings and a heart that genuinely cares.",

        "I would love to go on little adventures with you.",

        "Watch sunsets, share laughter and create beautiful memories together.",

        `${visitorName}, if you feel the same way, I have one question for you.`

    ];

    for (const message of messages) {

        await typeWriter(message);

        await wait(2300);
    }

    finalProposal();
}


// =============================================
// 15. FINAL PROPOSAL
// =============================================

function finalProposal() {

    meteorMode = true;

    $("choices").hidden = false;

    $("yes").textContent =
        "Yes, I would love to ❤️";

    $("no").textContent =
        "No / Not now";

    $("yes").onclick = accepted;

    $("no").onclick = declined;

    show(

        "CHAPTER V · WILL YOU BE MINE?",

        "♥",

        `${visitorName}, will you be my girlfriend?`,

        "I don't know what the future holds, but I would love to discover it with you. Whatever your answer, I will respect it.",

        null,

        null
    );
}


// =============================================
// 16. CHAPTER VI - SHE ACCEPTED
// =============================================

function accepted() {

    $("choices").hidden = true;

    meteorMode = true;

    fireworkMode = true;

    for (let i = 0; i < 6; i++) {

        createFirework();
    }

    show(

        "CHAPTER VI · OUR NEW BEGINNING",

        "♥",

        "My wish came true! ❤️",

        `${visitorName}, of all the stars in the universe, you are my favourite.\n\n` +

        "Here's to endless laughter, little adventures and all the beautiful memories waiting for us.\n\n" +

        "With love, Dev ♡",

        "Replay our beautiful story",

        replayStory
    );
}


// =============================================
// 17. RESPECTFUL DECLINE
// =============================================

function declined() {

    $("choices").hidden = true;

    fireworkMode = false;

    meteorMode = false;

    show(

        "WITH LOVE AND RESPECT",

        "♡",

        "Your happiness comes first.",

        `${visitorName}, thank you for being honest. I respect your feelings, and I'm glad I could share mine with you.`,

        "Return to the stars",

        replayStory
    );
}


// =============================================
// 18. GUEST SCREEN
// =============================================

function guestScreen() {

    $("choices").hidden = true;

    meteorMode = false;

    show(

        "ERROR 404 · GUEST MODE",

        "😂",

        "Sorry bro, my heart is already reserved!",

        `Thank you for visiting this little universe, ${visitorName}. — Dev`,

        "Replay our story",

        replayStory
    );
}


// =============================================
// 19. REPLAY
// =============================================

function replayStory() {

    stopCamera();

    meteorMode = false;

    fireworkMode = false;

    meteors = [];

    fireworks = [];

    $("camera").hidden = true;

    $("choices").hidden = true;

    show(

        "H E A R T S Y N C · A I",

        "♡",

        `Welcome, ${visitorName}.`,

        "Every beautiful story deserves another beginning.",

        "Discover our story ✧",

        beginStory
    );
}


// =============================================
// 20. ANIMATED UNIVERSE
// =============================================

const canvas = $("stars");

const ctx = canvas.getContext("2d");

function resize() {

    canvas.width = window.innerWidth;

    canvas.height = window.innerHeight;
}

resize();

window.addEventListener("resize", resize);

const stars = Array.from(
    { length: 250 },
    () => ({

        x: Math.random(),

        y: Math.random(),

        radius: Math.random() * 1.7 + 0.3,

        phase: Math.random() * 6
    })
);

let meteors = [];

let fireworks = [];

let lastTime = 0;

let lastFirework = 0;


// =============================================
// 21. SHOOTING STARS
// =============================================

function createMeteor() {

    if (reduced || meteors.length >= 100) return;

    meteors.push({

        x: Math.random() * canvas.width,

        y: Math.random() * canvas.height * 0.6,

        speed: 5 + Math.random() * 8,

        length: 80 + Math.random() * 120,

        life: 1
    });
}


// =============================================
// 22. GOLDEN STARDUST
// =============================================

function createDust() {

    if (reduced) return;

    const dust = document.createElement("span");

    dust.className = "dust";

    dust.style.left =
        Math.random() * 100 + "%";

    dust.style.top =
        30 + Math.random() * 70 + "%";

    $("stardust").appendChild(dust);

    setTimeout(() => dust.remove(), 5500);
}

setInterval(() => {

    if (meteorMode) {

        createDust();
    }

}, 200);


// =============================================
// 23. CINEMATIC FIREWORKS
// =============================================

function createFirework() {

    if (reduced) return;

    if (fireworks.length > 1000) return;

    const x = Math.random() * canvas.width;

    const y = Math.random() * canvas.height * 0.7;

    const colors = [

        "#ffe6b0",

        "#ffffff",

        "#ff91c8",

        "#b98cff",

        "#ffd700"
    ];

    for (let i = 0; i < 100; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 1 + Math.random() * 5;

        fireworks.push({

            x: x,

            y: y,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed,

            color: colors[
                Math.floor(
                    Math.random() * colors.length
                )
            ],

            life: 1
        });
    }
}


// =============================================
// 24. ANIMATION LOOP
// =============================================

function animate(time) {

    const dt = lastTime

        ? Math.min(
            (time - lastTime) / 16.67,
            2
        )

        : 1;

    lastTime = time;

    ctx.clearRect(

        0,

        0,

        canvas.width,

        canvas.height
    );

    // Background stars

    stars.forEach(star => {

        const opacity = reduced

            ? 0.7

            : 0.55 + 0.35 *
              Math.sin(time / 1000 + star.phase);

        ctx.fillStyle =
            `rgba(255,230,195,${opacity})`;

        ctx.beginPath();

        ctx.arc(

            star.x * canvas.width,

            star.y * canvas.height,

            star.radius,

            0,

            Math.PI * 2
        );

        ctx.fill();
    });


    // Shooting star generation

    const frequency =
        meteorMode ? 0.13 : 0.004;

    if (Math.random() < frequency * dt) {

        createMeteor();
    }


    // Animate shooting stars

    meteors.forEach(meteor => {

        meteor.x += meteor.speed * dt;

        meteor.y += meteor.speed * 0.5 * dt;

        meteor.life -= 0.014 * dt;

        ctx.globalAlpha =
            Math.max(0, meteor.life);

        const tailX =
            meteor.x - meteor.length;

        const tailY =
            meteor.y - meteor.length / 2;

        const gradient =
            ctx.createLinearGradient(

                tailX,

                tailY,

                meteor.x,

                meteor.y
            );

        gradient.addColorStop(0, "transparent");

        gradient.addColorStop(0.6, "#b98cff");

        gradient.addColorStop(1, "#ffe6b0");

        ctx.strokeStyle = gradient;

        ctx.lineWidth = 2;

        ctx.shadowBlur = 12;

        ctx.shadowColor = "#ffe6b0";

        ctx.beginPath();

        ctx.moveTo(tailX, tailY);

        ctx.lineTo(meteor.x, meteor.y);

        ctx.stroke();

        ctx.shadowBlur = 0;

        ctx.globalAlpha = 1;
    });

    meteors = meteors.filter(
        meteor => meteor.life > 0
    );


    // Generate fireworks after acceptance

    if (fireworkMode && time - lastFirework > 650) {

        createFirework();

        lastFirework = time;
    }


    // Animate fireworks

    fireworks.forEach(particle => {

        particle.x += particle.vx * dt;

        particle.y += particle.vy * dt;

        particle.vy += 0.025 * dt;

        particle.life -= 0.009 * dt;

        ctx.globalAlpha =
            Math.max(0, particle.life);

        ctx.fillStyle = particle.color;

        ctx.shadowBlur = 8;

        ctx.shadowColor = particle.color;

        ctx.beginPath();

        ctx.arc(

            particle.x,

            particle.y,

            2,

            0,

            Math.PI * 2
        );

        ctx.fill();

        ctx.shadowBlur = 0;

        ctx.globalAlpha = 1;
    });

    fireworks = fireworks.filter(
        particle => particle.life > 0
    );

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);


// Release webcam when leaving

window.addEventListener(
    "pagehide",
    stopCamera
);

console.log("HeartSync AI - Dev Edition");

console.log("Complete romantic experience loaded.");