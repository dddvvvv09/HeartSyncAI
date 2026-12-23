
// ==========================================
// HEARTSYNC AI - GITHUB PAGES EDITION
// Created with love, Dev
// ==========================================

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));

const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

let name = "";
let meteorMode = false;
let stream = null;
let session = 0;
let muted = false;

// ==========================================
// BACKGROUND MUSIC
// ==========================================

const music = $("music");

if (music) {
    music.volume = 0.45;
}

async function play() {
    if (muted || !music) return;

    try {
        await music.play();
        $("sound").textContent = "♫ Music on";
    } catch {
        $("sound").textContent = "♫ Play music";
    }
}

$("sound").onclick = () => {
    if (!music) return;

    if (music.paused) {
        muted = false;
        play();
    } else {
        muted = true;
        music.pause();
        $("sound").textContent = "♫ Music off";
    }
};

// ==========================================
// STORY CONTROLLER
// ==========================================

function show(ch, s, l, d, button, action) {
    $("chapter").textContent = ch;
    $("symbol").textContent = s;
    $("line").textContent = l;
    $("detail").textContent = d;

    $("next").hidden = !action;
    $("next").textContent = button || "";
    $("next").onclick = action || null;
}

// ==========================================
// NAME REGISTRATION - FIXED
// NO FLASK OR DATABASE REQUIRED
// ==========================================

$("form").onsubmit = function (e) {
    e.preventDefault();

    name = $("name").value.trim();

    $("error").textContent = "";

    if (!name) {
        $("error").textContent =
            "Please enter your beautiful name.";
        return;
    }

    try {
        localStorage.setItem("heartsync_name", name);

        localStorage.setItem(
            "heartsync_visit",
            new Date().toISOString()
        );
    } catch (error) {
        console.warn("Local storage unavailable.");
    }

    play();

    $("welcome").hidden = true;
    $("story").hidden = false;

    show(
        "H E A R T S Y N C · A I",
        "♡",
        `Welcome, ${name}.`,
        "Tonight, this little universe belongs to you.",
        "Discover our story ✧",
        story
    );
};

// ==========================================
// CHAPTER ONE - ROMANTIC STORY
// ==========================================

const lines = () => [

    `${name}, of all the things I could create, I wanted to create something just for you.`,

    "Before you, the stars were just stars. Now every little light reminds me of you.",

    "Some people make the world brighter simply by being in it. You are one of them.",

    "Your smile is my favourite kind of sunshine.",

    "Even the most ordinary moments feel like little miracles when I share them with you.",

    "If my heart could write code, every line would lead back to you.",

    "I do not need a perfect universe. I just hope to share a little corner of this one with you.",

    "On your difficult days, I hope you remember how wonderfully you matter.",

    "I would choose a quiet moment with you over a thousand beautiful sunsets.",

    "Of all the beautiful possibilities in this universe, meeting you is my favourite."
];

async function story() {

    show(
        "CHAPTER I · WHEN I FOUND YOU",
        "✧",
        "",
        "",
        null,
        null
    );

    for (const line of lines()) {

        $("line").textContent = "";

        if (reduced) {
            $("line").textContent = line;
        } else {
            for (const character of line) {
                $("line").textContent += character;
                await wait(24);
            }
        }

        await wait(2300);
    }

    show(
        "CHAPTER I · WHEN I FOUND YOU",
        "♡",
        "Shall we make a wish together?",
        "There is something beautiful waiting among the stars.",
        "Chapter II · Shooting stars",
        wish
    );
}

// ==========================================
// CHAPTER TWO - SHOOTING STARS
// ==========================================

function wish() {

    meteorMode = true;

    show(
        "CHAPTER II · A WISH UPON A STAR",
        "✦",
        `${name}, close your eyes. Make a wish.`,
        "If the universe granted me a thousand wishes, I would spend every one wishing for your happiness.",
        "I've made my wish ✧",
        () => show(
            "THE UNIVERSE IS LISTENING",
            "∞",
            "Perhaps my favourite wish is already here.",
            "Among billions of souls, yours is the one I am hoping to find.",
            "Find that person ✧",
            cameraChapter
        )
    );
}

// ==========================================
// CHAPTER THREE - FACE DETECTION
// ==========================================

function cameraChapter() {

    meteorMode = false;

    show(
        "CHAPTER III · HEARTSYNC AI",
        "◎",
        "Searching for someone special...",
        "One face. One heart. One beautiful connection.",
        null,
        null
    );

    $("camera").hidden = false;
    $("status").textContent = "Camera is off";
    $("progress").value = 0;
    $("enable").disabled = false;
}

function stop() {

    session++;

    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }

    stream = null;

    $("video").srcObject = null;
    $("scan").hidden = true;

    const canvas = $("overlay");

    canvas.getContext("2d").clearRect(
        0, 0, canvas.width, canvas.height
    );
}

function confirm(detected) {

    stop();

    $("camera").hidden = true;
    $("choices").hidden = false;

    show(
        "CHAPTER III · HEARTSYNC AI",
        "♡",
        detected
            ? "Face detected."
            : "A beautiful connection awaits.",
        "Are you the special person this universe was created for?",
        null,
        null
    );
}

$("skip").onclick = () => confirm(false);

// ==========================================
// MEDIAPIPE FACE DETECTOR
// ==========================================

let library;

function loadDetector() {

    if (!library) {

        library = new Promise((resolve, reject) => {

            const script = document.createElement("script");

            script.src =
                "https://cdn.jsdelivr.net/npm/@mediapipe/face_detection@0.4.1646425229/face_detection.js";

            script.onload = resolve;
            script.onerror = reject;

            document.head.append(script);

        }).catch(error => {

            library = null;
            throw error;
        });
    }

    return library;
}

// ==========================================
// CAMERA ACTIVATION
// ==========================================

$("enable").onclick = async () => {

    const token = ++session;

    $("enable").disabled = true;

    $("status").textContent =
        "Waiting for camera permission...";

    let detector;

    try {

        const acquired =
            await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user" },
                audio: false
            });

        if (token !== session) {

            acquired.getTracks().forEach(t => t.stop());
            return;
        }

        stream = acquired;

        const video = $("video");

        video.srcObject = stream;

        await video.play();
        await loadDetector();

        if (token !== session) return;

        detector = new FaceDetection({

            locateFile: file =>
                `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection@0.4.1646425229/${file}`
        });

        detector.setOptions({

            model: "short",
            minDetectionConfidence: 0.6
        });

        let since = null;
        let done = false;

        detector.onResults(results => {

            if (token !== session) return;

            const canvas = $("overlay");

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            const ctx = canvas.getContext("2d");

            ctx.clearRect(
                0, 0, canvas.width, canvas.height
            );

            const faces = results.detections || [];

            if (faces.length === 1) {

                const box = faces[0].boundingBox;

                if (box) {

                    ctx.strokeStyle = "#85d9ad";
                    ctx.lineWidth = 3;

                    ctx.strokeRect(
                        (box.xCenter - box.width / 2)
                            * canvas.width,

                        (box.yCenter - box.height / 2)
                            * canvas.height,

                        box.width * canvas.width,

                        box.height * canvas.height
                    );
                }

                since ??= performance.now();

                $("progress").value = Math.min(
                    100,
                    (performance.now() - since) / 25
                );

                $("status").textContent =
                    "Face present · hold still";

                done = $("progress").value >= 100;

            } else {

                since = null;

                $("progress").value = 0;

                $("status").textContent =
                    "Please keep one face in view";
            }
        });

        $("scan").hidden = false;

        while (token === session && !done) {

            await detector.send({ image: video });

            await wait(90);
        }

        if (token === session && done) {
            confirm(true);
        }

    } catch (error) {

        if (token === session) {

            stop();

            $("status").textContent =
                "Camera unavailable. You can continue without camera.";

            $("enable").disabled = false;
        }

    } finally {

        if (detector) {

            try {
                await detector.close();
            } catch {}
        }
    }
};

// ==========================================
// PERSONALIZED FINAL MESSAGE
// ==========================================

$("yes").onclick = () => {

    $("choices").hidden = true;

    meteorMode = true;

    show(
        "CHAPTER III · CONNECTION CONFIRMED",
        "♡",
        `${name}, my universe feels a little brighter with you in it.`,
        "If I could give you one thing, it would be the ability to see yourself through my eyes. With love, Dev.",
        "Replay our story",
        replay
    );
};

$("no").onclick = () => {

    $("choices").hidden = true;

    show(
        "GUEST MODE",
        "✧",
        "Sorry, my heart is already reserved!",
        "Thank you for visiting this little universe. — Dev",
        "Replay our story",
        replay
    );
};

// ==========================================
// REPLAY
// ==========================================

function replay() {

    stop();

    meteorMode = false;

    show(
        "H E A R T S Y N C · A I",
        "♡",
        `Welcome, ${name}.`,
        "Every beautiful story deserves another beginning.",
        "Discover our story ✧",
        story
    );
}

addEventListener("pagehide", stop);

// ==========================================
// CINEMATIC STAR ANIMATIONS
// ==========================================

const canvas = $("stars");
const ctx = canvas.getContext("2d");

function resize() {

    canvas.width = innerWidth;
    canvas.height = innerHeight;
}

resize();

addEventListener("resize", resize);

const stars = Array.from(
    { length: 220 },
    () => [
        Math.random(),
        Math.random(),
        Math.random() * 1.6 + 0.3,
        Math.random() * 6
    ]
);

let meteors = [];

function animate(time) {

    ctx.clearRect(
        0, 0, canvas.width, canvas.height
    );

    for (const [a, b, radius, phase] of stars) {

        ctx.fillStyle = `rgba(255,230,195,${
            reduced
                ? 0.7
                : 0.55 + 0.35 * Math.sin(time / 1000 + phase)
        })`;

        ctx.beginPath();

        ctx.arc(
            a * canvas.width,
            b * canvas.height,
            radius,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    if (
        !reduced &&
        Math.random() < (meteorMode ? 0.13 : 0.004)
    ) {

        meteors.push({

            a: Math.random() * canvas.width,

            b: Math.random() * canvas.height * 0.6,

            life: 1
        });
    }

    for (const meteor of meteors) {

        meteor.a += 8;
        meteor.b += 4;
        meteor.life -= 0.014;

        ctx.globalAlpha = Math.max(0, meteor.life);

        const gradient = ctx.createLinearGradient(
            meteor.a - 110,
            meteor.b - 55,
            meteor.a,
            meteor.b
        );

        gradient.addColorStop(0, "transparent");
        gradient.addColorStop(1, "#ffe6b0");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(
            meteor.a - 110,
            meteor.b - 55
        );

        ctx.lineTo(meteor.a, meteor.b);

        ctx.stroke();

        ctx.globalAlpha = 1;
    }

    meteors = meteors.filter(m => m.life > 0);

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// ==========================================
// END OF HEARTSYNC AI
// ==========================================
