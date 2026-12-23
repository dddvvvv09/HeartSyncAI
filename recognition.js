const captureCanvas = document.createElement("canvas");

const captureContext = captureCanvas.getContext("2d");

let matchingAttempts = 0;

let matchedFrames = 0;


// Update camera instructions

document.querySelector("#camera .note").textContent =
    "Optional facial matching. By enabling the camera, you agree to compare your face with a reference photograph on this laptop. Camera images will not be saved.";

$("enable").textContent = "Enable camera and face matching ✧";


// Start recognition

$("enable").onclick = async () => {

    stopCamera();

    const token = ++session;

    let deadline = performance.now() + 45000;

    matchingAttempts = 0;

    matchedFrames = 0;

    $("enable").disabled = true;

    $("skip").textContent =
        "Stop camera / continue without matching";

    $("status").textContent =
        "Initializing HeartSync AI...";

    try {

        const cameraStream =
            await navigator.mediaDevices.getUserMedia({

                video: {

                    facingMode: "user",

                    width: { ideal: 640 },

                    height: { ideal: 480 }
                },

                audio: false
            });

        if (token !== session) {

            cameraStream.getTracks().forEach(
                track => track.stop()
            );

            return;
        }

        stream = cameraStream;

        const video = $("video");

        video.srcObject = stream;

        await video.play();

        $("scan").hidden = false;

        while (token === session) {

            if (performance.now() > deadline) {

                throw new Error("Scan timed out.");

            }

            if (video.readyState < 2) {

                await wait(200);

                continue;
            }

            const scale = Math.min(
                1,
                640 / Math.max(
                    video.videoWidth,
                    video.videoHeight
                )
            );

            captureCanvas.width =
                Math.round(video.videoWidth * scale);

            captureCanvas.height =
                Math.round(video.videoHeight * scale);

            captureContext.drawImage(

                video,

                0,

                0,

                captureCanvas.width,

                captureCanvas.height
            );

            const image = await new Promise(resolve => {

                captureCanvas.toBlob(
                    resolve,
                    "image/jpeg",
                    0.8
                );
            });

            if (token !== session) return;

            if (!image) {

                throw new Error("Camera capture failed.");
            }

            const response = await fetch("/recognize", {

                method: "POST",

                headers: {
                    "Content-Type": "image/jpeg"
                },

                body: image,

                signal: AbortSignal.timeout(15000)
            });

            const result = await response.json();

            if (token !== session) return;

            if (!response.ok) {

                throw new Error("Recognition unavailable.");
            }


            // Face matched

            if (result.status === "matched") {

                matchedFrames++;

                matchingAttempts = 0;

                $("progress").value =
                    matchedFrames * 25;

                $("status").textContent =
                    `Matching face · ${matchedFrames * 25}%`;

                if (matchedFrames >= 4) {

                    confirmPerson(true);

                    $("yes").click();

                    return;
                }
            }


            // No face visible

            else if (result.status === "no_face") {

                matchedFrames = 0;

                matchingAttempts = 0;

                $("progress").value = 0;

                $("status").textContent =
                    "Searching for a face...";
            }


            // Multiple faces

            else if (result.status === "multiple_faces") {

                matchedFrames = 0;

                matchingAttempts = 0;

                $("progress").value = 0;

                $("status").textContent =
                    "Please keep only one person in the frame.";
            }


            // Face does not match

            else if (result.status === "not_matched") {

                matchedFrames = 0;

                matchingAttempts++;

                $("progress").value = 0;

                $("status").textContent =
                    "Checking connection...";

                if (matchingAttempts >= 4) {

                    stopCamera();

                    $("status").textContent =
                        "No match found. Try again with better lighting, or continue without matching.";

                    $("enable").disabled = false;

                    $("enable").textContent =
                        "Try again ✧";

                    $("skip").textContent =
                        "Continue without matching";

                    return;
                }
            }

            else {

                throw new Error("Unable to process face.");

            }

            await wait(500);
        }

    } catch (error) {

        if (token !== session) return;

        stopCamera();

        $("status").textContent =
            "Recognition unavailable. Please retry or continue without the camera.";

        $("enable").disabled = false;

        $("skip").textContent =
            "Continue without matching";

        console.error(error);
    }
};