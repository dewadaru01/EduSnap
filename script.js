// ================================
// GLOBAL STATE
// ================================
let currentLang = 'en';
let activeQuestionSet = [];
let currentQuestionIndex = 0;
let photoGallery = [];
let photoCount = 0;
const maxPhotos = 3;
let selectedDesign = 'classic';
let currentFilter = 'none';
let videoStream = null;
let chosenTopic = 'STEM';

// ================================
// ELEMENT REFERENCES
// ================================
const elements = {
    video: document.getElementById('webcam-feed'),
    tempCanvas: document.getElementById('temp-canvas'),
    finalCanvas: document.getElementById('final-strip'),
    countdown: document.getElementById('countdown'),
    captureBtn: document.getElementById('capture-btn'),
    photoStatus: document.getElementById('photo-status'),
    flash: document.getElementById('flash-overlay'),
    soundClick: document.getElementById('sound-click'),
    soundCountdown: document.getElementById('sound-countdown')
};

// ================================
// SOUND EFFECTS
// ================================
function playClickSound() {
    if (elements.soundClick) {
        elements.soundClick.currentTime = 0;
        elements.soundClick.play().catch(e => console.log("Sound play prevented:", e));
    }
}

function playCountdownSound() {
    if (elements.soundCountdown) {
        elements.soundCountdown.currentTime = 0;
        elements.soundCountdown.play().catch(e => console.log("Sound play prevented:", e));
    }
}

function playShutterSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.1);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.15);
    } catch (e) {
        console.log("Audio context not supported:", e);
    }
}

function playAnswerSound(correct) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        if (correct) {
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioContext.currentTime + 0.3);
        } else {
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(261.63, audioContext.currentTime + 0.3);
        }
        
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.35);
    } catch (e) {
        console.log("Audio context not supported:", e);
    }
}

// ================================
// TRANSLATIONS
// ================================
const translations = {
    en: {
        'welcome-title': 'WELCOME TO EDUSNAP!',
        'welcome-subtitle': 'YOUR STEM ADVENTURE STARTS HERE...',
        'start-btn': 'START',
        'choose-topic': 'Choose Your STEM TOPIC',
        'topic-science': 'SCIENCE',
        'topic-tech': 'Technology',
        'topic-eng': 'Engineering',
        'topic-math': 'Mathematics',
        'why-title': 'Why?',
        'next-btn': 'NEXT QUESTION',
        'filter-normal': 'Normal',
        'filter-bw': 'B&W',
        'filter-vintage': 'Vintage',
        'filter-cyber': 'Cyber',
        'choose-design': 'Choose your design',
        'design-classic': 'Classic',
        'design-modern': 'Tech Edge',
        'design-stem': 'Blueprint',
        'printing-title': 'Printing your photo now',
        'printing-subtitle': 'almost there...',
        'result-title': 'DONE',
        'btn-save': 'SAVE IMAGE',
        'btn-print': 'PRINT',
        'btn-restart': 'RESTART',
        'correct': 'CORRECT!!',
        'incorrect': 'INCORRECT!!'
    },
    id: {
        'welcome-title': 'SELAMAT DATANG DI EDUSNAP!',
        'welcome-subtitle': 'PETUALANGAN STEM ANDA DIMULAI DI SINI...',
        'start-btn': 'MULAI',
        'choose-topic': 'Pilih Topik STEM Anda',
        'topic-science': 'SAINS',
        'topic-tech': 'Teknologi',
        'topic-eng': 'Teknik',
        'topic-math': 'Matematika',
        'why-title': 'Kenapa?',
        'next-btn': 'PERTANYAAN BERIKUTNYA',
        'filter-normal': 'Normal',
        'filter-bw': 'Hitam Putih',
        'filter-vintage': 'Vintage',
        'filter-cyber': 'Cyber',
        'choose-design': 'Pilih desain Anda',
        'design-classic': 'Klasik',
        'design-modern': 'Tech Edge',
        'design-stem': 'Blueprint',
        'printing-title': 'Mencetak foto Anda sekarang',
        'printing-subtitle': 'hampir selesai...',
        'result-title': 'SELESAI',
        'btn-save': 'SIMPAN GAMBAR',
        'btn-print': 'CETAK',
        'btn-restart': 'ULANG',
        'correct': 'BENAR!!',
        'incorrect': 'SALAH!!'
    },
    ms: {
        'welcome-title': 'SELAMAT DATANG KE EDUSNAP!',
        'welcome-subtitle': 'PENGEMBARAAN STEM ANDA BERMULA DI SINI...',
        'start-btn': 'MULA',
        'choose-topic': 'Pilih Topik STEM Anda',
        'topic-science': 'SAINS',
        'topic-tech': 'Teknologi',
        'topic-eng': 'Kejuruteraan',
        'topic-math': 'Matematik',
        'why-title': 'Kenapa?',
        'next-btn': 'SOALAN SETERUSNYA',
        'filter-normal': 'Normal',
        'filter-bw': 'Hitam Putih',
        'filter-vintage': 'Vintage',
        'filter-cyber': 'Cyber',
        'choose-design': 'Pilih reka bentuk anda',
        'design-classic': 'Klasik',
        'design-modern': 'Tech Edge',
        'design-stem': 'Blueprint',
        'printing-title': 'Mencetak foto anda sekarang',
        'printing-subtitle': 'hampir siap...',
        'result-title': 'SIAP',
        'btn-save': 'SIMPAN IMEJ',
        'btn-print': 'CETAK',
        'btn-restart': 'MULA SEMULA',
        'correct': 'BETUL!!',
        'incorrect': 'SALAH!!'
    }
};

// ================================
// QUESTIONS DATABASE
// ================================
const questions = {
    en: {
        SCIENCE: [
            {
                question: "Your phone knows where you are even when you don't open Google Maps.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "GPS helps your phone find your location by connecting to satellites in space. Even when GPS signal is weak (like inside a building), your phone can still use nearby Wi-Fi networks and mobile data towers to estimate your location."
            },
            {
                question: "Plants make their own food using sunlight.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "This process is called photosynthesis. Plants use sunlight, water, and carbon dioxide to create glucose and oxygen."
            },
            {
                question: "Sound can travel through empty space.",
                answers: [
                    { text: "True", correct: false },
                    { text: "False", correct: true }
                ],
                explanation: "Sound needs a medium like air, water, or solid objects to travel. In the vacuum of space, there is no sound."
            }
        ],
        Technology: [
            {
                question: "Your TikTok and Instagram shows different videos because they understand what you like.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "TikTok and Instagram show you different videos because they watch what you like, what you skip, and what you spend time watching. They use this information to suggest more videos that match your interests."
            },
            {
                question: "You can learn coding for free using online platforms.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "You can learn coding for free because there are many websites, apps, and online platforms that offer lessons, tutorials, and exercises without charging money. Platforms like Codecademy, Khan Academy, or freeCodeCamp let you practice writing code."
            },
            {
                question: "Wi-Fi and Bluetooth use the internet directly.",
                answers: [
                    { text: "True", correct: false },
                    { text: "False", correct: true }
                ],
                explanation: "They are wireless communication technologies, not the internet itself. Wi-Fi connects you to the internet, while Bluetooth connects devices to each other."
            }
        ],
        Engineering: [
            {
                question: "Engineers use the design process to solve problems.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "Engineering focuses on creating solutions through planning, testing, and improvement. Engineers design, build, and test to solve real-world problems."
            },
            {
                question: "Bridges are designed to carry weight safely.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "Engineers calculate loads and materials carefully to ensure bridges can support vehicles, people, and environmental forces like wind and earthquakes."
            },
            {
                question: "Engineering is only about machines.",
                answers: [
                    { text: "True", correct: false },
                    { text: "False", correct: true }
                ],
                explanation: "Engineering includes systems, structures, software, and more. There are many types like civil, electrical, software, and biomedical engineering."
            }
        ],
        Mathematics: [
            {
                question: "In the formula V = I × R, what does R represent?",
                answers: [
                    { text: "Resistance", correct: true },
                    { text: "Radius", correct: false }
                ],
                explanation: "R represents electrical resistance in Ohm's Law. This formula shows the relationship between voltage (V), current (I), and resistance (R)."
            },
            {
                question: "A triangle always has four sides.",
                answers: [
                    { text: "True", correct: false },
                    { text: "False", correct: true }
                ],
                explanation: "A triangle has exactly three sides. The prefix 'tri-' means three."
            },
            {
                question: "Math helps us solve real-life problems.",
                answers: [
                    { text: "True", correct: true },
                    { text: "False", correct: false }
                ],
                explanation: "Math is used in science, engineering, finance, and daily life. From calculating budgets to designing buildings, math is everywhere."
            }
        ]
    },
    id: {
        SCIENCE: [
            {
                question: "Ponsel Anda dapat mengetahui lokasi meskipun Anda tidak membuka Google Maps.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "GPS membantu ponsel menemukan lokasi dengan terhubung ke satelit di luar angkasa. Bahkan ketika sinyal GPS lemah (seperti di dalam gedung), ponsel masih dapat menggunakan jaringan Wi-Fi terdekat dan menara seluler untuk memperkirakan lokasi."
            },
            {
                question: "Tumbuhan membuat makanannya sendiri menggunakan sinar matahari.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Proses ini disebut fotosintesis. Tumbuhan menggunakan sinar matahari, air, dan karbon dioksida untuk membuat glukosa dan oksigen."
            },
            {
                question: "Suara dapat merambat melalui ruang hampa.",
                answers: [
                    { text: "Benar", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Suara memerlukan medium seperti udara, air, atau benda padat untuk merambat. Di ruang hampa angkasa, tidak ada suara."
            }
        ],
        Technology: [
            {
                question: "TikTok dan Instagram Anda menampilkan video berbeda karena mereka memahami apa yang Anda suka.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "TikTok dan Instagram menampilkan video berbeda karena mereka mengamati apa yang Anda suka, apa yang Anda lewati, dan apa yang Anda tonton lama. Mereka menggunakan informasi ini untuk menyarankan lebih banyak video yang sesuai minat Anda."
            },
            {
                question: "Anda dapat belajar coding secara gratis menggunakan platform online.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Anda dapat belajar coding secara gratis karena ada banyak situs web, aplikasi, dan platform online yang menawarkan pelajaran, tutorial, dan latihan tanpa memungut biaya. Platform seperti Codecademy, Khan Academy, atau freeCodeCamp memungkinkan Anda berlatih menulis kode."
            },
            {
                question: "Wi-Fi dan Bluetooth menggunakan internet secara langsung.",
                answers: [
                    { text: "Benar", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Mereka adalah teknologi komunikasi nirkabel, bukan internet itu sendiri. Wi-Fi menghubungkan Anda ke internet, sementara Bluetooth menghubungkan perangkat satu sama lain."
            }
        ],
        Engineering: [
            {
                question: "Insinyur menggunakan proses desain untuk menyelesaikan masalah.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Teknik berfokus pada menciptakan solusi melalui perencanaan, pengujian, dan perbaikan. Insinyur merancang, membangun, dan menguji untuk menyelesaikan masalah dunia nyata."
            },
            {
                question: "Jembatan dirancang untuk menahan beban dengan aman.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Insinyur menghitung beban dan material dengan hati-hati untuk memastikan jembatan dapat menopang kendaraan, orang, dan kekuatan lingkungan seperti angin dan gempa bumi."
            },
            {
                question: "Teknik hanya tentang mesin.",
                answers: [
                    { text: "Benar", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Teknik mencakup sistem, struktur, perangkat lunak, dan banyak lagi. Ada banyak jenis seperti teknik sipil, elektro, perangkat lunak, dan biomedis."
            }
        ],
        Mathematics: [
            {
                question: "Dalam rumus V = I × R, apa yang diwakili R?",
                answers: [
                    { text: "Hambatan", correct: true },
                    { text: "Jari-jari", correct: false }
                ],
                explanation: "R mewakili hambatan listrik dalam Hukum Ohm. Rumus ini menunjukkan hubungan antara tegangan (V), arus (I), dan hambatan (R)."
            },
            {
                question: "Segitiga selalu memiliki empat sisi.",
                answers: [
                    { text: "Benar", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Segitiga memiliki tepat tiga sisi. Awalan 'tri-' berarti tiga."
            },
            {
                question: "Matematika membantu kita menyelesaikan masalah kehidupan nyata.",
                answers: [
                    { text: "Benar", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Matematika digunakan dalam sains, teknik, keuangan, dan kehidupan sehari-hari. Dari menghitung anggaran hingga merancang bangunan, matematika ada di mana-mana."
            }
        ]
    },
    ms: {
        SCIENCE: [
            {
                question: "Telefon anda boleh mengetahui lokasi walaupun anda tidak membuka Google Maps.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "GPS membantu telefon mencari lokasi dengan bersambung ke satelit di angkasa. Walaupun isyarat GPS lemah (seperti di dalam bangunan), telefon masih boleh menggunakan rangkaian Wi-Fi berdekatan dan menara mudah alih untuk menganggarkan lokasi."
            },
            {
                question: "Tumbuhan membuat makanan sendiri menggunakan cahaya matahari.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Proses ini dipanggil fotosintesis. Tumbuhan menggunakan cahaya matahari, air, dan karbon dioksida untuk menghasilkan glukosa dan oksigen."
            },
            {
                question: "Bunyi boleh bergerak melalui ruang kosong.",
                answers: [
                    { text: "Betul", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Bunyi memerlukan medium seperti udara, air, atau objek pepejal untuk bergerak. Di ruang vakum angkasa, tiada bunyi."
            }
        ],
        Technology: [
            {
                question: "TikTok dan Instagram anda menunjukkan video berbeza kerana mereka memahami apa yang anda suka.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "TikTok dan Instagram menunjukkan video berbeza kerana mereka memerhatikan apa yang anda suka, apa yang anda langkau, dan apa yang anda tonton lama. Mereka menggunakan maklumat ini untuk mencadangkan lebih banyak video yang sesuai dengan minat anda."
            },
            {
                question: "Anda boleh belajar pengaturcaraan secara percuma menggunakan platform dalam talian.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Anda boleh belajar pengaturcaraan secara percuma kerana terdapat banyak laman web, aplikasi, dan platform dalam talian yang menawarkan pelajaran, tutorial, dan latihan tanpa mengenakan bayaran. Platform seperti Codecademy, Khan Academy, atau freeCodeCamp membolehkan anda berlatih menulis kod."
            },
            {
                question: "Wi-Fi dan Bluetooth menggunakan internet secara langsung.",
                answers: [
                    { text: "Betul", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Mereka adalah teknologi komunikasi tanpa wayar, bukan internet itu sendiri. Wi-Fi menghubungkan anda ke internet, manakala Bluetooth menghubungkan peranti antara satu sama lain."
            }
        ],
        Engineering: [
            {
                question: "Jurutera menggunakan proses reka bentuk untuk menyelesaikan masalah.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Kejuruteraan memberi tumpuan kepada mencipta penyelesaian melalui perancangan, ujian, dan penambahbaikan. Jurutera mereka bentuk, membina, dan menguji untuk menyelesaikan masalah dunia sebenar."
            },
            {
                question: "Jambatan direka bentuk untuk menahan beban dengan selamat.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Jurutera mengira beban dan bahan dengan teliti untuk memastikan jambatan boleh menyokong kenderaan, orang, dan daya persekitaran seperti angin dan gempa bumi."
            },
            {
                question: "Kejuruteraan hanya tentang mesin.",
                answers: [
                    { text: "Betul", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Kejuruteraan merangkumi sistem, struktur, perisian, dan banyak lagi. Terdapat banyak jenis seperti kejuruteraan awam, elektrik, perisian, dan biomedik."
            }
        ],
        Mathematics: [
            {
                question: "Dalam formula V = I × R, apakah yang diwakili oleh R?",
                answers: [
                    { text: "Rintangan", correct: true },
                    { text: "Jejari", correct: false }
                ],
                explanation: "R mewakili rintangan elektrik dalam Hukum Ohm. Formula ini menunjukkan hubungan antara voltan (V), arus (I), dan rintangan (R)."
            },
            {
                question: "Segi tiga sentiasa mempunyai empat sisi.",
                answers: [
                    { text: "Betul", correct: false },
                    { text: "Salah", correct: true }
                ],
                explanation: "Segi tiga mempunyai tepat tiga sisi. Awalan 'tri-' bermaksud tiga."
            },
            {
                question: "Matematik membantu kita menyelesaikan masalah kehidupan sebenar.",
                answers: [
                    { text: "Betul", correct: true },
                    { text: "Salah", correct: false }
                ],
                explanation: "Matematik digunakan dalam sains, kejuruteraan, kewangan, dan kehidupan harian. Dari mengira belanjawan hingga mereka bentuk bangunan, matematik ada di mana-mana."
            }
        ]
    }
};

// ================================
// LANGUAGE MANAGEMENT
// ================================
function setLanguage(lang) {
    currentLang = lang;
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    document.querySelectorAll('[data-lang]').forEach(el => {
        const key = el.getAttribute('data-lang');
        if (translations[lang][key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'BUTTON') {
                el.value = translations[lang][key];
                if (el.tagName === 'BUTTON') {
                    el.textContent = translations[lang][key];
                }
            } else {
                el.textContent = translations[lang][key];
            }
        }
    });
}

// ================================
// UTILITIES
// ================================
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ================================
// QUIZ FLOW
// ================================
function selectTopic(topic) {
    playClickSound();
    chosenTopic = topic;
    activeQuestionSet = shuffle([...questions[currentLang][topic]]);
    currentQuestionIndex = 0;
    document.getElementById('topic-badge').innerText = topic;
    loadQuestion();
    showScreen('quiz-screen');
}

function loadQuestion() {
    const data = activeQuestionSet[currentQuestionIndex];
    document.getElementById('question-text').innerText = data.question;

    const container = document.getElementById('answer-buttons');
    container.innerHTML = '';

    shuffle([...data.answers]).forEach(ans => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.innerText = ans.text;
        btn.onclick = () => handleAnswer(ans.correct, data.explanation);
        container.appendChild(btn);
    });
}

function handleAnswer(correct, explanation) {
    playAnswerSound(correct);
    
    const status = document.getElementById('feedback-status');
    status.innerText = correct ? translations[currentLang].correct : translations[currentLang].incorrect;
    status.style.color = correct ? "#2ecc71" : "#e74c3c";
    document.getElementById('feedback-text').innerText = explanation;
    showScreen('feedback-screen');
}

document.getElementById('next-btn').onclick = () => {
    playClickSound();
    currentQuestionIndex++;
    if (currentQuestionIndex < activeQuestionSet.length) {
        loadQuestion();
        showScreen('quiz-screen');
    } else {
        startCamera();
        showScreen('camera-screen');
    }
};

// ================================
// CAMERA
// ================================
function startCamera() {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        .then(stream => {
            videoStream = stream;
            elements.video.srcObject = stream;
            photoCount = 0;
            photoGallery = [];
            updatePhotoStatus();
        })
        .catch(err => {
            alert('Camera access denied. Please allow camera access to continue.');
            console.error(err);
        });
}

function applyFilter(f) {
    playClickSound();
    currentFilter = f;
    elements.video.style.filter = f;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

function updatePhotoStatus() {
    elements.photoStatus.innerText = `Photo ${photoCount + 1} of ${maxPhotos}`;
}

elements.captureBtn.onclick = () => {
    playClickSound();
    let count = 3;
    elements.countdown.style.display = 'block';
    elements.countdown.innerText = count;
    playCountdownSound();

    const timer = setInterval(() => {
        count--;
        if (count > 0) {
            elements.countdown.innerText = count;
            playCountdownSound();
        } else {
            clearInterval(timer);
            elements.countdown.style.display = 'none';
            playShutterSound();
            snapPicture();
        }
    }, 1000);
};

function snapPicture() {
    elements.flash.classList.add('animate-flash');
    setTimeout(() => elements.flash.classList.remove('animate-flash'), 400);

    const ctx = elements.tempCanvas.getContext('2d');
    elements.tempCanvas.width = elements.video.videoWidth;
    elements.tempCanvas.height = elements.video.videoHeight;
    ctx.filter = currentFilter;
    ctx.drawImage(elements.video, 0, 0);

    photoGallery.push(elements.tempCanvas.toDataURL());
    photoCount++;

    if (photoCount < maxPhotos) {
        updatePhotoStatus();
    } else {
        videoStream.getTracks().forEach(t => t.stop());
        showScreen('design-screen');
    }
}

// ================================
// DESIGN SELECTION & PRINTING
// ================================
function selectDesign(d) {
    playClickSound();
    selectedDesign = d;
    showScreen('printing-screen');

    let progress = 0;
    const bar = document.getElementById('print-progress');
    const timer = setInterval(() => {
        progress += 10;
        bar.style.width = progress + "%";
        if (progress >= 100) {
            clearInterval(timer);
            generatePhotoStrip();
            showScreen('result-screen');
        }
    }, 150);
}

// ================================
// PHOTO STRIP GENERATION
// ================================
function generatePhotoStrip() {
    const canvas = elements.finalCanvas;
    const ctx = canvas.getContext('2d');
    
    const stripWidth = 400;
    const photoHeight = 300;
    const headerHeight = 100;
    const footerHeight = 80;
    const padding = 20;
    const photoPadding = 15;
    
    canvas.width = stripWidth;
    canvas.height = headerHeight + (photoHeight * 3) + (photoPadding * 2) + footerHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (selectedDesign === 'classic') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (selectedDesign === 'modern') {
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#667eea');
        gradient.addColorStop(1, '#764ba2');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (selectedDesign === 'stem') {
        ctx.fillStyle = '#0f1729';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = 'rgba(74, 144, 226, 0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.height; i += 20) {
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(canvas.width, i);
            ctx.stroke();
        }
        for (let i = 0; i < canvas.width; i += 20) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, canvas.height);
            ctx.stroke();
        }
    }

    if (selectedDesign === 'classic') {
        ctx.fillStyle = '#1a2a6c';
    } else if (selectedDesign === 'modern') {
        ctx.fillStyle = '#ffffff';
    } else if (selectedDesign === 'stem') {
        ctx.fillStyle = '#ffffff';
    }

    ctx.font = 'bold 32px Poppins';
    ctx.textAlign = 'center';
    ctx.fillText('EduSnap!', stripWidth / 2, 50);
    
    ctx.font = '16px Poppins';
    ctx.fillText(chosenTopic, stripWidth / 2, 80);

    const imagePromises = photoGallery.map((photoData, index) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                resolve({
                    img: img,
                    index: index
                });
            };
            
            img.onerror = () => {
                console.error(`Failed to load image ${index}`);
                const placeholder = document.createElement('canvas');
                placeholder.width = 300;
                placeholder.height = 200;
                const placeholderCtx = placeholder.getContext('2d');
                placeholderCtx.fillStyle = '#cccccc';
                placeholderCtx.fillRect(0, 0, 300, 200);
                placeholderCtx.fillStyle = '#666666';
                placeholderCtx.font = '20px Arial';
                placeholderCtx.textAlign = 'center';
                placeholderCtx.fillText(`Photo ${index + 1}`, 150, 100);
                
                const placeholderImg = new Image();
                placeholderImg.src = placeholder.toDataURL();
                placeholderImg.onload = () => {
                    resolve({
                        img: placeholderImg,
                        index: index
                    });
                };
            };
            
            img.src = photoData;
        });
    });

    Promise.all(imagePromises)
        .then(results => {
            results.sort((a, b) => a.index - b.index);
            
            let yPos = headerHeight;
            
            results.forEach((result, index) => {
                const img = result.img;
                const aspectRatio = img.width / img.height;
                const drawWidth = stripWidth - (padding * 2);
                const drawHeight = drawWidth / aspectRatio;
                
                const finalHeight = Math.min(drawHeight, photoHeight);
                
                ctx.fillStyle = selectedDesign === 'classic' ? '#f0f0f0' : 'rgba(255, 255, 255, 0.1)';
                ctx.fillRect(padding - 5, yPos - 5, drawWidth + 10, finalHeight + 10);
                
                ctx.drawImage(img, padding, yPos, drawWidth, finalHeight);
                
                ctx.fillStyle = selectedDesign === 'classic' ? '#666666' : 'rgba(255, 255, 255, 0.8)';
                ctx.font = '12px Poppins';
                ctx.textAlign = 'left';
                ctx.fillText(`Photo ${index + 1}`, padding + 10, yPos + 20);
                
                yPos += finalHeight + photoPadding;
            });

            ctx.font = '14px Poppins';
            ctx.textAlign = 'center';
            const footerY = canvas.height - 40;
            
            if (selectedDesign === 'classic') {
                ctx.fillStyle = '#666666';
            } else {
                ctx.fillStyle = '#ffffff';
            }
            
            ctx.fillText('Stay curious, stay brilliant!', stripWidth / 2, footerY);
            ctx.font = '12px Poppins';
            ctx.fillText(new Date().toLocaleDateString(), stripWidth / 2, footerY + 25);
            
            showScreen('result-screen');
            
            canvas.style.visibility = 'visible';
            console.log('Photo strip generated successfully');
        })
        .catch(error => {
            console.error('Error generating photo strip:', error);
            ctx.fillStyle = '#ffffff';
            ctx.font = '20px Poppins';
            ctx.textAlign = 'center';
            ctx.fillText('Error generating photo strip', stripWidth / 2, canvas.height / 2);
            showScreen('result-screen');
        });
}

// ================================
// EVENT HANDLERS
// ================================
document.getElementById('start-btn').onclick = () => {
    playClickSound();
    showScreen('topic-screen');
};

document.getElementById('restart-final-btn').onclick = () => {
    playClickSound();
    location.reload();
};

document.getElementById('print-btn').onclick = () => {
    playClickSound();
    window.print();
};

document.getElementById('download-btn').onclick = () => {
    playClickSound();
    const a = document.createElement('a');
    a.download = `EduSnap_${chosenTopic}_${Date.now()}.png`;
    a.href = elements.finalCanvas.toDataURL();
    a.click();
};

// ================================
// INITIALIZATION
// ================================
document.addEventListener('click', function(e) {
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
        if (!e.target.closest('#capture-btn') && e.target.id !== 'capture-btn') {
            playClickSound();
        }
    }
});

window.addEventListener('DOMContentLoaded', () => {
    console.log('EduSnap! STEM Photobooth initialized');
});