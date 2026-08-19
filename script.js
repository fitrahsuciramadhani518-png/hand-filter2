/* =========================================
   HAND FILTER
   JAVASCRIPT FINAL
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       ELEMENT HTML
    ===================================== */

    const registerPage =
        document.getElementById("registerPage");

    const gamePage =
        document.getElementById("gamePage");

    const registerForm =
        document.getElementById("registerForm");

    const nameInput =
        document.getElementById("name");

    const ageInput =
        document.getElementById("age");

    const statusInput =
        document.getElementById("status");

    const registerMessage =
        document.getElementById("registerMessage");

    const userName =
        document.getElementById("userName");

    const userAge =
        document.getElementById("userAge");

    const profileName =
        document.getElementById("profileName");

    const profileAge =
        document.getElementById("profileAge");

    const profileStatus =
        document.getElementById("profileStatus");

    const logoutButton =
        document.getElementById("logoutButton");

    const video =
        document.getElementById("video");

    const canvas =
        document.getElementById("canvas");

    const ctx =
        canvas.getContext("2d");

    const gestureText =
        document.getElementById("gesture");

    const filterName =
        document.getElementById("filterName");

    const cameraMessage =
        document.getElementById("cameraMessage");

    const cameraLoading =
        document.getElementById("cameraLoading");

    const effect =
        document.getElementById("effect");

    const filterButtons =
        document.querySelectorAll(".filter-button");


    /* =====================================
       DATA FILTER
    ===================================== */

    const filters = {

        normal: {
            name: "Normal",
            gesture: "✋ Normal"
        },

        rainbow: {
            name: "Rainbow",
            gesture: "✋ Telapak"
        },

        sparkle: {
            name: "Sparkle",
            gesture: "✌️ Peace"
        },

        fire: {
            name: "Fire",
            gesture: "👍 Jempol"
        },

        electric: {
            name: "Electric",
            gesture: "👊 Kepal"
        },

        blue: {
            name: "Blue Heart",
            gesture: "☝️ Satu"
        }

    };


    /* =====================================
       DATA USER
    ===================================== */

    let currentUser = {
        name: "",
        age: 0,
        status: ""
    };


    /* =====================================
       CEK LOGIN TERSIMPAN
    ===================================== */

    const savedUser =
        localStorage.getItem("handFilterUser");

    if (savedUser) {

        try {

            const parsedUser =
                JSON.parse(savedUser);

            if (
                parsedUser.name &&
                Number(parsedUser.age) >= 14
            ) {

                currentUser = parsedUser;

                showGamePage();

            }

        } catch (error) {

            localStorage.removeItem(
                "handFilterUser"
            );

        }
    }


    /* =====================================
       FORM LOGIN
    ===================================== */

    registerForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const name =
                nameInput.value.trim();

            const age =
                Number(ageInput.value);

            const status =
                statusInput.value;


            /* VALIDASI NAMA */

            if (!name) {

                showMessage(
                    "❌ Nama belum diisi.",
                    "error"
                );

                nameInput.focus();

                return;
            }


            /* VALIDASI UMUR */

            if (
                !Number.isFinite(age) ||
                age < 14
            ) {

                showMessage(
                    "🔒 Maaf, pengguna harus berusia 14 tahun ke atas.",
                    "error"
                );

                ageInput.focus();

                return;
            }


            /* VALIDASI STATUS */

            if (!status) {

                showMessage(
                    "⚠️ Silakan pilih status kamu.",
                    "error"
                );

                statusInput.focus();

                return;
            }


            /* SIMPAN USER */

            currentUser = {
                name: name,
                age: age,
                status: status
            };

            localStorage.setItem(
                "handFilterUser",
                JSON.stringify(currentUser)
            );


            showMessage(
                "✅ Berhasil masuk!",
                "success"
            );


            /* TUNGGU SEBENTAR */

            setTimeout(() => {

                showGamePage();

            }, 400);

        }
    );


    /* =====================================
       MENAMPILKAN HALAMAN GAME
    ===================================== */

    function showGamePage() {

        registerPage.classList.add("hidden");

        gamePage.classList.remove("hidden");

        userName.textContent =
            currentUser.name;

        userAge.textContent =
            `${currentUser.age} tahun`;

        profileName.textContent =
            currentUser.name;

        profileAge.textContent =
            currentUser.age;

        profileStatus.textContent =
            currentUser.status;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


        /* Mulai kamera */

        setTimeout(() => {

            startCamera();

        }, 300);
    }


    /* =====================================
       KEMBALI KE REGISTER
    ===================================== */

    logoutButton.addEventListener(
        "click",
        () => {

            localStorage.removeItem(
                "handFilterUser"
            );

            stopCamera();

            gamePage.classList.add("hidden");

            registerPage.classList.remove(
                "hidden"
            );

            registerForm.reset();

            registerMessage.textContent = "";

        }
    );


    /* =====================================
       PESAN REGISTER
    ===================================== */

    function showMessage(message, type) {

        registerMessage.textContent =
            message;

        if (type === "error") {

            registerMessage.style.color =
                "#e45757";

        } else {

            registerMessage.style.color =
                "#35a77b";

        }
    }


    /* =====================================
       FILTER MANUAL
    ===================================== */

    filterButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const selectedFilter =
                    button.dataset.filter;

                setFilter(selectedFilter);

            }
        );

    });


    /* =====================================
       SET FILTER
    ===================================== */

    function setFilter(filter) {

        if (!filters[filter]) {
            filter = "normal";
        }

        /* Tombol aktif */

        filterButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );

        });


        /* Nama filter */

        filterName.textContent =
            filters[filter].name;


        /* Efek CSS */

        effect.className = "";

        if (filter !== "normal") {

            effect.classList.add(filter);

        }
    }


    /* =====================================
       MEDIAPIPE
    ===================================== */

    let hands = null;

    let camera = null;

    let cameraStarted = false;


    function setupMediaPipe() {

        if (typeof Hands === "undefined") {

            cameraMessage.textContent =
                "❌ MediaPipe gagal dimuat. Periksa koneksi internet.";

            return false;
        }


        hands = new Hands({
            locateFile: (file) => {

                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;

            }
        });


        hands.setOptions({

            maxNumHands: 1,

            modelComplexity: 1,

            minDetectionConfidence: 0.6,

            minTrackingConfidence: 0.6

        });


        hands.onResults(onResults);

        return true;
    }


    /* =====================================
       START CAMERA
    ===================================== */

    async function startCamera() {

        if (cameraStarted) {
            return;
        }

        if (!setupMediaPipe()) {
            return;
        }


        cameraLoading.classList.remove(
            "hidden"
        );

        cameraMessage.textContent =
            "Meminta izin kamera...";


        try {

            camera = new Camera(
                video,
                {
                    onFrame: async () => {

                        if (hands) {

                            await hands.send({
                                image: video
                            });

                        }

                    },

                    width: 640,

                    height: 480

                }
            );


            await camera.start();

            cameraStarted = true;

            cameraMessage.textContent =
                "Kamera aktif. Tunjukkan tanganmu! ✋";


        } catch (error) {

            console.error(
                "Camera Error:",
                error
            );

            cameraLoading.classList.add(
                "hidden"
            );

            cameraMessage.textContent =
                "❌ Kamera tidak dapat digunakan. Izinkan akses kamera di browser.";

        }
    }


    /* =====================================
       STOP CAMERA
    ===================================== */

    function stopCamera() {

        cameraStarted = false;

        if (camera) {

            try {
                camera.stop();
            } catch (error) {
                console.log(error);
            }

        }

        if (video.srcObject) {

            video.srcObject
                .getTracks()
                .forEach(track => {
                    track.stop();
                });

            video.srcObject = null;
        }
    }


    /* =====================================
       MEDIAPIPE RESULTS
    ===================================== */

    function onResults(results) {

        cameraLoading.classList.add(
            "hidden"
        );


        /* Ukuran canvas */

        if (
            canvas.width !== video.videoWidth ||
            canvas.height !== video.videoHeight
        ) {

            canvas.width =
                video.videoWidth || 640;

            canvas.height =
                video.videoHeight || 480;
        }


        /* Bersihkan canvas */

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );


        /* Tidak ada tangan */

        if (
            !results.multiHandLandmarks ||
            results.multiHandLandmarks.length === 0
        ) {

            gestureText.textContent =
                "✋ Menunggu tangan...";

            return;
        }


        /* Ambil tangan pertama */

        const landmarks =
            results.multiHandLandmarks[0];


        /* Gambar garis tangan */

        if (
            typeof drawConnectors !== "undefined" &&
            typeof HAND_CONNECTIONS !== "undefined"
        ) {

            drawConnectors(
                ctx,
                landmarks,
                HAND_CONNECTIONS,
                {
                    color: "#75b8ff",
                    lineWidth: 3
                }
            );

        }


        /* Deteksi gesture */

        const gesture =
            detectGesture(landmarks);


        /* Ubah filter */

        setFilterByGesture(gesture);

    }


    /* =====================================
       DETEKSI GESTURE
    ===================================== */

    function detectGesture(lm) {

        /*
            Jari:
            0 = wrist
            4 = thumb
            8 = index
            12 = middle
            16 = ring
            20 = pinky
        */


        const thumbOpen =
            distance(lm[4], lm[2]) >
            distance(lm[3], lm[2]) * 1.05;


        const indexOpen =
            isFingerOpen(
                lm,
                8,
                6,
                5
            );


        const middleOpen =
            isFingerOpen(
                lm,
                12,
                10,
                9
            );


        const ringOpen =
            isFingerOpen(
                lm,
                16,
                14,
                13
            );


        const pinkyOpen =
            isFingerOpen(
                lm,
                20,
                18,
                17
            );


        const openCount =
            Number(indexOpen) +
            Number(middleOpen) +
            Number(ringOpen) +
            Number(pinkyOpen);


        /* =========================
           PEACE ✌️
        ========================== */

        if (
            indexOpen &&
            middleOpen &&
            !ringOpen &&
            !pinkyOpen
        ) {

            return "sparkle";
        }


        /* =========================
           SATU ☝️
        ========================== */

        if (
            indexOpen &&
            !middleOpen &&
            !ringOpen &&
            !pinkyOpen
        ) {

            return "blue";
        }


        /* =========================
           JEMPOL 👍
        ========================== */

        if (
            thumbOpen &&
            !indexOpen &&
            !middleOpen &&
            !ringOpen &&
            !pinkyOpen
        ) {

            return "fire";
        }


        /* =========================
           TELAPAK ✋
        ========================== */

        if (
            openCount >= 4
        ) {

            return "rainbow";
        }


        /* =========================
           KEPAL 👊
        ========================== */

        if (
            openCount === 0
        ) {

            return "electric";
        }


        return "normal";
    }


    /* =====================================
       CEK JARI TERBUKA
    ===================================== */

    function isFingerOpen(
        lm,
        tip,
        pip,
        mcp
    ) {

        const tipDistance =
            distance(
                lm[tip],
                lm[0]
            );

        const pipDistance =
            distance(
                lm[pip],
                lm[0]
            );

        const mcpDistance =
            distance(
                lm[mcp],
                lm[0]
            );


        return (
            tipDistance >
            pipDistance * 1.08 &&
            tipDistance >
            mcpDistance * 1.15
        );
    }


    /* =====================================
       JARAK 2 TITIK
    ===================================== */

    function distance(a, b) {

        const dx =
            a.x - b.x;

        const dy =
            a.y - b.y;

        const dz =
            (a.z || 0) -
            (b.z || 0);

        return Math.sqrt(
            dx * dx +
            dy * dy +
            dz * dz
        );
    }


    /* =====================================
       FILTER DARI GESTURE
    ===================================== */

    function setFilterByGesture(filter) {

        if (!filters[filter]) {
            filter = "normal";
        }

        setFilter(filter);

        gestureText.textContent =
            filters[filter].gesture;
    }


    /* =====================================
       HANDLE ERROR CAMERA
    ===================================== */

    video.addEventListener(
        "loadeddata",
        () => {

            cameraLoading.classList.add(
                "hidden"
            );

        }
    );


    /* =====================================
       KEYBOARD SHORTCUT
    ===================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (event.key === "Escape") {

                stopCamera();

            }

        }
    );

});