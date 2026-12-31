
const $ = (id) => document.getElementById(id);

const video = $("camera");
const canvas = $("photo-strip");
const ctx = canvas.getContext("2d");

const startBtn = $("start-camera");
const captureBtn = $("capture");
const switchBtn = $("switch-camera");
const downloadBtn = $("download");
const resetBtn = $("reset");

const photoCount = $("photo-count");
const timer = $("timer");
const filter = $("filter");
const frameColor = $("frame-color");
const customText = $("custom-text");
const upload = $("upload-photos");
const status = $("status");
const countdown = $("countdown");
const placeholder = $("camera-placeholder");

let stream = null;
let facingMode = "user";
let photos = [];
let busy = false;

const sleep = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

function setStatus(message) {
    status.textContent = message;
}

function setBusy(value) {
    busy = value;
    startBtn.disabled = value;
    captureBtn.disabled = value || !stream;
    switchBtn.disabled = value || !stream;
    resetBtn.disabled = value;
    upload.disabled = value;
    photoCount.disabled = value;
    timer.disabled = value;
    downloadBtn.disabled = value || !photos.length;
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }

    stream = null;
    video.srcObject = null;
    placeholder.style.display = "flex";
    captureBtn.disabled = true;
    switchBtn.disabled = true;
}

async function startCamera() {
    if (busy) return;

    stopCamera();
    setBusy(true);

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Camera requires HTTPS.");
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1280 },
                height: { ideal: 960 }
            },
            audio: false
        });

        video.srcObject = stream;
        await video.play();

        const settings = stream.getVideoTracks()[0].getSettings();
        const actualFacing = settings.facingMode || facingMode;

        video.style.transform =
            actualFacing === "user" ? "scaleX(-1)" : "none";

        placeholder.style.display = "none";

        setStatus("Camera ready! Let's capture some memories.");

    } catch (error) {
        stopCamera();

        setStatus(
            "Unable to access camera. Check your camera permissions or upload photos instead."
        );
    } finally {
        setBusy(false);
    }
}

startBtn.addEventListener("click", startCamera);

switchBtn.addEventListener("click", async () => {
    if (busy) return;

    facingMode =
        facingMode === "user" ? "environment" : "user";

    await startCamera();
});

// CAPTURE PHOTOS

function capturePhoto() {
    if (!video.videoWidth || !video.videoHeight) {
        throw new Error("Camera is not ready.");
    }

    const temp = document.createElement("canvas");

    temp.width = video.videoWidth;
    temp.height = video.videoHeight;

    const tempCtx = temp.getContext("2d");

    if (video.style.transform === "scaleX(-1)") {
        tempCtx.translate(temp.width, 0);
        tempCtx.scale(-1, 1);
    }

    tempCtx.drawImage(video, 0, 0);

    return temp;
}

captureBtn.addEventListener("click", async () => {
    if (busy || !stream) return;

    photos = [];
    setBusy(true);

    const total = Number(photoCount.value);
    const seconds = Number(timer.value);

    renderStrip();

    try {
        for (let i = 0; i < total; i++) {
            setStatus(`Get ready! Photo ${i + 1} of ${total}`);

            for (let count = seconds; count > 0; count--) {
                countdown.textContent = count;
                await sleep(1000);
            }

            countdown.textContent = "Smile!";

            photos.push(capturePhoto());

            renderStrip();

            await sleep(500);
            countdown.textContent = "";

            await sleep(700);
        }

        setStatus("All done! Customise and download your photo strip.");

    } catch (error) {
        setStatus("Capture interrupted. Please try again.");
    } finally {
        countdown.textContent = "";
        setBusy(false);
    }
});

// UPLOAD PHOTOS

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Unsupported image."));
        };

        img.src = url;
    });
}

upload.addEventListener("change", async (event) => {
    if (busy) return;

    const files = Array.from(event.target.files)
        .filter(file => file.type.startsWith("image/"))
        .slice(0, Number(photoCount.value));

    if (!files.length) return;

    setBusy(true);

    try {
        photos = await Promise.all(files.map(loadImage));

        renderStrip();

        setStatus(`${photos.length} photos uploaded successfully!`);

    } catch (error) {
        setStatus("Unable to load photos. Try JPG or PNG images.");
    } finally {
        upload.value = "";
        setBusy(false);
    }
});

// DRAW PHOTO STRIP

function drawCover(image, x, y, width, height) {
    const iw = image.naturalWidth || image.width;
    const ih = image.naturalHeight || image.height;

    const scale = Math.max(width / iw, height / ih);

    const sw = width / scale;
    const sh = height / scale;

    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;

    ctx.drawImage(
        image,
        sx, sy, sw, sh,
        x, y, width, height
    );
}

function renderStrip() {
    const width = 600;
    const padding = 30;
    const gap = 20;
    const imageWidth = width - padding * 2;
    const imageHeight = 380;

    const total = photos.length || Number(photoCount.value);

    canvas.width = width;
    canvas.height =
        padding * 2 +
        total * imageHeight +
        (total - 1) * gap +
        100;

    ctx.filter = "none";
    ctx.fillStyle = frameColor.value;

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < total; i++) {
        const y = padding + i * (imageHeight + gap);

        if (photos[i]) {
            ctx.save();
            ctx.filter = filter.value;

            drawCover(
                photos[i],
                padding,
                y,
                imageWidth,
                imageHeight
            );

            ctx.restore();

        } else {
            ctx.fillStyle = "rgba(255,255,255,0.5)";

            ctx.fillRect(
                padding,
                y,
                imageWidth,
                imageHeight
            );

            ctx.fillStyle = "#a65c7c";
            ctx.font = "50px Georgia";
            ctx.textAlign = "center";

            ctx.fillText(
                "♡",
                width / 2,
                y + imageHeight / 2 + 15
            );
        }
    }

    const hex = frameColor.value.slice(1);

    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    const brightness =
        (r * 299 + g * 587 + b * 114) / 1000;

    ctx.fillStyle =
        brightness < 128 ? "#ffffff" : "#382c34";

    ctx.textAlign = "center";
    ctx.font = "26px Georgia";

    ctx.fillText(
        customText.value.trim() || "little moments, forever ♡",
        width / 2,
        canvas.height - 65,
        width - 60
    );

    ctx.font = "18px Arial";

    ctx.fillText(
        "made with pixelle.",
        width / 2,
        canvas.height - 30
    );

    downloadBtn.disabled = busy || photos.length === 0;
}

// FILTERS AND CUSTOMISATION

filter.addEventListener("change", () => {
    video.style.filter = filter.value;
    renderStrip();
});

frameColor.addEventListener("input", renderStrip);
customText.addEventListener("input", renderStrip);

photoCount.addEventListener("change", () => {
    photos = photos.slice(0, Number(photoCount.value));
    renderStrip();
});

document.querySelectorAll(".frame-option")
    .forEach(button => {
        button.addEventListener("click", () => {
            frameColor.value = button.dataset.color;

            renderStrip();

            document.getElementById("photobooth")
                .scrollIntoView({ behavior: "smooth" });

            setStatus("Frame updated!");
        });
    });

// DOWNLOAD PHOTO STRIP

downloadBtn.addEventListener("click", () => {
    if (!photos.length || busy) return;

    canvas.toBlob(blob => {
        if (!blob) {
            setStatus("Unable to export image.");
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `pixelle-${Date.now()}.png`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        setStatus("Your photo strip is ready to save! ♡");

    }, "image/png");
});

// RESET PHOTOBOOTH

resetBtn.addEventListener("click", () => {
    if (busy) return;

    photos = [];
    customText.value = "";
    filter.value = "none";
    frameColor.value = "#f5dce7";
    video.style.filter = "none";

    countdown.textContent = "";

    renderStrip();

    setStatus("Ready for another beautiful memory!");
});

window.addEventListener("pagehide", stopCamera);

renderStrip();
