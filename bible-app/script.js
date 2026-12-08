const IS_LOCAL_HOST =
    window.location.protocol === "file:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

const API_BASE_URL = IS_LOCAL_HOST ? "http://127.0.0.1:8002" : window.location.origin;

const themeIcons = document.querySelectorAll(".theme-toggle i[data-theme]");

function setTheme(theme) {
    if (theme === "light") {
        document.documentElement.removeAttribute("data-theme");
    } else {
        document.documentElement.setAttribute("data-theme", theme);
    }

    themeIcons.forEach(icon => {
        icon.classList.toggle("active-theme", icon.dataset.theme === theme);
    });
    localStorage.setItem("jc-bible-theme", theme);
}

themeIcons.forEach(icon => {
    icon.addEventListener("click", () => setTheme(icon.dataset.theme));
});

// Load saved theme on page start (defaults to "light")
const savedTheme = localStorage.getItem("jc-bible-theme") || "light";
setTheme(savedTheme);


const navLinks = document.querySelectorAll(".navlink a");
const sections = document.querySelectorAll("#app > section");
const searchIcon = document.querySelector(".search-icon");

function showSection(sectionId) {
    // 1. Hide every section except the selected one
    sections.forEach(section => {
        section.classList.toggle("hidden", section.id !== sectionId);
    });

    // 2. Highlight the active nav link
    navLinks.forEach(link => {
        const target = link.getAttribute("href").replace("#", "");
        link.classList.toggle("active", target === sectionId);
    });

    // 3. Refresh PostgreSQL study items when opening You tab
    if (sectionId === "you" && typeof fetchStudyItems === "function") {
        fetchStudyItems();
    }

    // 4. Scroll smoothly to the top of the new view
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Handle clicking any navbar link
navLinks.forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();
        const targetId = this.getAttribute("href").replace("#", "");
        showSection(targetId);
    });
});

// Bonus: clicking the top search icon jumps straight to Discover!
if (searchIcon) {
    searchIcon.addEventListener("click", () => {
        showSection("discover");
        document.getElementById("bible-search-input")?.focus();
    });
}

// Show Home by default when the page first loads
showSection("home");

/* ========== HOME: GREETING, VERSE OF THE DAY & CONTINUE READING ========== */

const greetingTextEl = document.getElementById("greeting-text");
const todayDateEl = document.getElementById("today-date");
const streakCountEl = document.getElementById("streak-count");

const votdTextEl = document.getElementById("votd-text");
const votdRefEl = document.getElementById("votd-ref");
const votdNextBtn = document.getElementById("votd-next-btn");
const votdReadBtn = document.getElementById("votd-read-btn");
const votdBookmarkBtn = document.getElementById("votd-bookmark-btn");
const votdCopyBtn = document.getElementById("votd-copy-btn");

const continuePassageEl = document.getElementById("continue-passage");
const continuePreviewEl = document.getElementById("continue-preview");
const continueVersionEl = document.getElementById("continue-version");
const continueProgressFillEl = document.getElementById("continue-progress-fill");
const continueProgressTextEl = document.getElementById("continue-progress-text");
const resumeReadingBtn = document.getElementById("resume-reading-btn");
const chapterChips = document.querySelectorAll(".chapter-chip");
const homeLessonsBtn = document.getElementById("home-lessons-btn");
const homeYouBtn = document.getElementById("home-you-btn");

const languageSelect = document.getElementById("language");
const bookSelect = document.getElementById("book");
const chapterSelect = document.getElementById("chapter");
const translationSelect = document.getElementById("translation");
const chapterTitleEl = document.getElementById("chapter-title");
const chapterMetaEl = document.getElementById("chapter-meta");
const chapterSubtitleEl = document.getElementById("chapter-subtitle");
const chapterTransEl = document.getElementById("chapter-translation");
const chapterVerseCountEl = document.getElementById("chapter-verse-count");
const versesContainer = document.getElementById("verses-container");
const prevChapterBtn = document.getElementById("prev-chapter");
const nextChapterBtn = document.getElementById("next-chapter");
const fontDecreaseBtn = document.getElementById("font-decrease");
const fontIncreaseBtn = document.getElementById("font-increase");

const BIBLE_BOOKS = [
    ["Genesis", 50, "GEN"], ["Exodus", 40, "EXO"], ["Leviticus", 27, "LEV"], ["Numbers", 36, "NUM"], ["Deuteronomy", 34, "DEU"],
    ["Joshua", 24, "JOS"], ["Judges", 21, "JDG"], ["Ruth", 4, "RUT"], ["1 Samuel", 31, "1SA"], ["2 Samuel", 24, "2SA"],
    ["1 Kings", 22, "1KI"], ["2 Kings", 25, "2KI"], ["1 Chronicles", 29, "1CH"], ["2 Chronicles", 36, "2CH"], ["Ezra", 10, "EZR"],
    ["Nehemiah", 13, "NEH"], ["Esther", 10, "EST"], ["Job", 42, "JOB"], ["Psalms", 150, "PSA"], ["Proverbs", 31, "PRO"],
    ["Ecclesiastes", 12, "ECC"], ["Song of Solomon", 8, "SNG"], ["Isaiah", 66, "ISA"], ["Jeremiah", 52, "JER"], ["Lamentations", 5, "LAM"],
    ["Ezekiel", 48, "EZK"], ["Daniel", 12, "DAN"], ["Hosea", 14, "HOS"], ["Joel", 3, "JOL"], ["Amos", 9, "AMO"],
    ["Obadiah", 1, "OBA"], ["Jonah", 4, "JON"], ["Micah", 7, "MIC"], ["Nahum", 3, "NAM"], ["Habakkuk", 3, "HAB"],
    ["Zephaniah", 3, "ZEP"], ["Haggai", 2, "HAG"], ["Zechariah", 14, "ZEC"], ["Malachi", 4, "MAL"],
    ["Matthew", 28, "MAT"], ["Mark", 16, "MRK"], ["Luke", 24, "LUK"], ["John", 21, "JHN"], ["Acts", 28, "ACT"],
    ["Romans", 16, "ROM"], ["1 Corinthians", 16, "1CO"], ["2 Corinthians", 13, "2CO"], ["Galatians", 6, "GAL"], ["Ephesians", 6, "EPH"],
    ["Philippians", 4, "PHP"], ["Colossians", 4, "COL"], ["1 Thessalonians", 5, "1TH"], ["2 Thessalonians", 3, "2TH"], ["1 Timothy", 6, "1TI"],
    ["2 Timothy", 4, "2TI"], ["Titus", 3, "TIT"], ["Philemon", 1, "PHM"], ["Hebrews", 13, "HEB"], ["James", 5, "JAS"],
    ["1 Peter", 5, "1PE"], ["2 Peter", 3, "2PE"], ["1 John", 5, "1JN"], ["2 John", 1, "2JN"], ["3 John", 1, "3JN"],
    ["Jude", 1, "JUD"], ["Revelation", 22, "REV"]
];

const BOOK_CHAPTER_COUNTS = Object.fromEntries(BIBLE_BOOKS.map(([name, chapters]) => [name, chapters]));
const BOOK_USFM_CODES = Object.fromEntries(BIBLE_BOOKS.map(([name, , code]) => [name, code]));
const USFM_TO_CANONICAL = Object.fromEntries(BIBLE_BOOKS.map(([name, , code]) => [code, name]));

const ALLOWED_LANGUAGE_ORDER = ["kifuliiru", "swahili", "french"];

let translationsByLanguage = {};
let translationsById = {};
let booksCacheByTranslation = {};
let currentTranslationBooks = [];
let currentLanguage = localStorage.getItem("jc-bible-language") || "kifuliiru";
let currentTranslationId = localStorage.getItem("jc-bible-translation") || "";

const BOOK_CATEGORIES = {
    Genesis: "Old Testament · Law (Pentateuch)",
    Exodus: "Old Testament · Law (Pentateuch)",
    Leviticus: "Old Testament · Law (Pentateuch)",
    Numbers: "Old Testament · Law (Pentateuch)",
    Deuteronomy: "Old Testament · Law (Pentateuch)",
    Joshua: "Old Testament · History",
    Judges: "Old Testament · History",
    Ruth: "Old Testament · History",
    "1 Samuel": "Old Testament · History",
    "2 Samuel": "Old Testament · History",
    "1 Kings": "Old Testament · History",
    "2 Kings": "Old Testament · History",
    "1 Chronicles": "Old Testament · History",
    "2 Chronicles": "Old Testament · History",
    Ezra: "Old Testament · History",
    Nehemiah: "Old Testament · History",
    Esther: "Old Testament · History",
    Job: "Old Testament · Wisdom & Poetry",
    Psalms: "Old Testament · Wisdom & Poetry",
    Proverbs: "Old Testament · Wisdom & Poetry",
    Ecclesiastes: "Old Testament · Wisdom & Poetry",
    "Song of Solomon": "Old Testament · Wisdom & Poetry",
    Isaiah: "Old Testament · Major Prophets",
    Jeremiah: "Old Testament · Major Prophets",
    Lamentations: "Old Testament · Major Prophets",
    Ezekiel: "Old Testament · Major Prophets",
    Daniel: "Old Testament · Major Prophets",
    Hosea: "Old Testament · Minor Prophets",
    Joel: "Old Testament · Minor Prophets",
    Amos: "Old Testament · Minor Prophets",
    Obadiah: "Old Testament · Minor Prophets",
    Jonah: "Old Testament · Minor Prophets",
    Micah: "Old Testament · Minor Prophets",
    Nahum: "Old Testament · Minor Prophets",
    Habakkuk: "Old Testament · Minor Prophets",
    Zephaniah: "Old Testament · Minor Prophets",
    Haggai: "Old Testament · Minor Prophets",
    Zechariah: "Old Testament · Minor Prophets",
    Malachi: "Old Testament · Minor Prophets",
    Matthew: "New Testament · Gospels",
    Mark: "New Testament · Gospels",
    Luke: "New Testament · Gospels",
    John: "New Testament · Gospels",
    Acts: "New Testament · Early Church History",
    Romans: "New Testament · Paul's Letters",
    "1 Corinthians": "New Testament · Paul's Letters",
    "2 Corinthians": "New Testament · Paul's Letters",
    Galatians: "New Testament · Paul's Letters",
    Ephesians: "New Testament · Paul's Letters",
    Philippians: "New Testament · Paul's Letters",
    Colossians: "New Testament · Paul's Letters",
    "1 Thessalonians": "New Testament · Paul's Letters",
    "2 Thessalonians": "New Testament · Paul's Letters",
    "1 Timothy": "New Testament · Paul's Letters",
    "2 Timothy": "New Testament · Paul's Letters",
    Titus: "New Testament · Paul's Letters",
    Philemon: "New Testament · Paul's Letters",
    Hebrews: "New Testament · General Letters",
    James: "New Testament · General Letters",
    "1 Peter": "New Testament · General Letters",
    "2 Peter": "New Testament · General Letters",
    "1 John": "New Testament · General Letters",
    "2 John": "New Testament · General Letters",
    "3 John": "New Testament · General Letters",
    Jude: "New Testament · General Letters",
    Revelation: "New Testament · Prophecy"
};

const CHAPTER_HEADINGS = {
    "Genesis 1": "The Creation of the World",
    "Genesis 2": "The Seventh Day & The Garden of Eden",
    "Genesis 3": "The Fall of Humanity",
    "Genesis 6": "Noah and the Ark",
    "Genesis 12": "The Call of Abram",
    "Genesis 22": "Abraham Tested on Mount Moriah",
    "Exodus 3": "Moses and the Burning Bush",
    "Exodus 14": "Crossing the Red Sea",
    "Exodus 20": "The Ten Commandments",
    "Joshua 1": "Be Strong and Courageous",
    "Ruth 1": "Naomi and Ruth",
    "1 Samuel 17": "David and Goliath",
    "Job 1": "Job's Faith Tested",
    "Psalms 1": "The Way of the Righteous",
    "Psalms 8": "The Majesty of God's Name",
    "Psalms 19": "The Heavens Declare God's Glory",
    "Psalms 23": "The Lord Is My Shepherd",
    "Psalms 27": "The Lord Is My Light and Salvation",
    "Psalms 34": "Taste and See That the Lord Is Good",
    "Psalms 37": "Delight Yourself in the Lord",
    "Psalms 46": "God Is Our Refuge and Strength",
    "Psalms 51": "Create in Me a Clean Heart",
    "Psalms 91": "Shelter of the Most High",
    "Psalms 100": "A Psalm of Thanksgiving",
    "Psalms 103": "Bless the Lord, O My Soul",
    "Psalms 119": "Your Word Is a Lamp to My Feet",
    "Psalms 121": "My Help Comes from the Lord",
    "Psalms 139": "Fearfully and Wonderfully Made",
    "Psalms 150": "Let Everything Praise the Lord",
    "Proverbs 1": "The Beginning of Knowledge",
    "Proverbs 3": "Trust in the Lord with All Your Heart",
    "Proverbs 4": "Get Wisdom and Understanding",
    "Proverbs 31": "Wisdom and Noble Character",
    "Ecclesiastes 3": "A Time for Everything",
    "Isaiah 6": "Isaiah's Commission",
    "Isaiah 9": "Unto Us a Child Is Born",
    "Isaiah 40": "Comfort for God's People & Renewed Strength",
    "Isaiah 41": "Fear Not, For I Am with You",
    "Isaiah 53": "The Suffering Servant",
    "Isaiah 55": "Come to the Waters",
    "Jeremiah 1": "The Call of Jeremiah",
    "Jeremiah 29": "Plans for Hope and a Future",
    "Daniel 3": "The Fiery Furnace",
    "Daniel 6": "Daniel in the Lions' Den",
    "Jonah 1": "Jonah Flees from the Lord",
    "Matthew 1": "The Genealogy and Birth of Jesus",
    "Matthew 5": "The Sermon on the Mount & Beatitudes",
    "Matthew 6": "The Lord's Prayer & Do Not Worry",
    "Matthew 7": "Ask, Seek, Knock & The Wise Builder",
    "Matthew 28": "The Resurrection & Great Commission",
    "Mark 1": "The Beginning of the Gospel",
    "Mark 4": "The Parable of the Sower & Calming the Storm",
    "Luke 1": "The Birth of John & Jesus Foretold",
    "Luke 2": "The Birth of Jesus Christ",
    "Luke 15": "The Lost Sheep, Coin, and Prodigal Son",
    "John 1": "The Word Became Flesh",
    "John 3": "Jesus Teaches Nicodemus",
    "John 4": "The Woman at the Well",
    "John 10": "The Good Shepherd",
    "John 11": "The Raising of Lazarus",
    "John 14": "The Way, the Truth, and the Life",
    "John 15": "The True Vine",
    "John 17": "Jesus Prays for His Disciples",
    "John 20": "The Empty Tomb & Resurrection",
    "Acts 1": "The Promise of the Holy Spirit",
    "Acts 2": "The Coming of the Holy Spirit at Pentecost",
    "Acts 9": "The Conversion of Saul",
    "Romans 1": "The Power of the Gospel",
    "Romans 5": "Peace and Joy Through Faith",
    "Romans 8": "Life Through the Spirit & More Than Conquerors",
    "Romans 12": "A Living Sacrifice",
    "1 Corinthians 13": "The Way of Love",
    "1 Corinthians 15": "The Resurrection of Christ",
    "2 Corinthians 5": "A New Creation in Christ",
    "Galatians 5": "Freedom in Christ & Fruit of the Spirit",
    "Ephesians 2": "Saved by Grace Through Faith",
    "Ephesians 6": "The Whole Armor of God",
    "Philippians 2": "The Humility of Christ",
    "Philippians 4": "Rejoice Always & Peace of God",
    "Colossians 3": "Set Your Minds on Things Above",
    "2 Timothy 3": "All Scripture Is God-Breathed",
    "Hebrews 11": "By Faith — The Hall of Faith",
    "Hebrews 12": "Running the Race with Endurance",
    "James 1": "Trials, Wisdom, and Doing the Word",
    "1 Peter 5": "Cast All Your Anxiety on Him",
    "1 John 4": "God Is Love",
    "Revelation 1": "The Vision of the Risen Christ",
    "Revelation 21": "A New Heaven and a New Earth",
    "Revelation 22": "The River of Life & Come, Lord Jesus"
};

function getChapterHeading(book, chapter) {
    const key = `${book} ${chapter}`;
    if (CHAPTER_HEADINGS[key]) {
        return CHAPTER_HEADINGS[key];
    }
    const total = BOOK_CHAPTER_COUNTS[book] || 1;
    return total === 1
        ? `Complete Book of ${book}`
        : `${book} — Chapter ${chapter} of ${total}`;
}

let currentFontSize = 1.2;

function getDefaultBooksList() {
    return BIBLE_BOOKS.map(([name, chapters, code]) => ({
        id: code,
        canonicalName: name,
        name: name,
        numberOfChapters: chapters
    }));
}

function getBookEntry(bookIdentifier) {
    const list = currentTranslationBooks.length > 0 ? currentTranslationBooks : getDefaultBooksList();
    return (
        list.find(b => b.canonicalName === bookIdentifier || b.id === bookIdentifier || b.name === bookIdentifier) ||
        null
    );
}

function populateBooks(booksList = null, selectedBook = null) {
    if (!bookSelect) return;
    const list = booksList && booksList.length > 0 ? booksList : getDefaultBooksList();
    currentTranslationBooks = list;

    bookSelect.innerHTML = "";
    list.forEach(book => {
        const opt = document.createElement("option");
        opt.value = book.canonicalName;
        opt.textContent = book.name !== book.canonicalName
            ? `${book.name} (${book.canonicalName})`
            : book.name;
        bookSelect.appendChild(opt);
    });

    if (selectedBook && list.some(b => b.canonicalName === selectedBook)) {
        bookSelect.value = selectedBook;
    } else if (list.length > 0) {
        bookSelect.value = list[0].canonicalName;
    }
}

function populateChapters(bookName, selectedChapter = 1) {
    if (!chapterSelect) return;
    const entry = getBookEntry(bookName);
    const total = (entry && entry.numberOfChapters) || BOOK_CHAPTER_COUNTS[bookName] || 1;
    chapterSelect.innerHTML = "";
    for (let i = 1; i <= total; i++) {
        const opt = document.createElement("option");
        opt.value = String(i);
        opt.textContent = String(i);
        chapterSelect.appendChild(opt);
    }
    chapterSelect.value = String(Math.min(Math.max(1, Number(selectedChapter)), total));
}

async function loadBooksForTranslation(translationId) {
    if (!translationId) return getDefaultBooksList();
    if (booksCacheByTranslation[translationId]) {
        return booksCacheByTranslation[translationId];
    }
    try {
        const response = await fetch(`${API_BASE_URL}/api/bibles/${encodeURIComponent(translationId)}/books`);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        const mapped = (data.books || []).map(b => ({
            id: b.id,
            canonicalName: USFM_TO_CANONICAL[b.id] || b.name || b.id,
            name: b.name || USFM_TO_CANONICAL[b.id] || b.id,
            chapters: b.chapters || [],
            numberOfChapters: (b.chapters || []).length || BOOK_CHAPTER_COUNTS[USFM_TO_CANONICAL[b.id]] || 1
        }));
        if (mapped.length > 0) {
            booksCacheByTranslation[translationId] = mapped;
            return mapped;
        }
    } catch (error) {
        console.warn(`Could not fetch books from API.Bible for ${translationId}:`, error);
    }
    return getDefaultBooksList();
}

function populateTranslationsForLanguage(langKey, preferredId = null) {
    if (!translationSelect) return;
    const list = translationsByLanguage[langKey] || [];
    translationSelect.innerHTML = "";

    if (list.length === 0) {
        const opt = document.createElement("option");
        opt.value = "";
        opt.textContent = "No versions available in this language on your API.Bible key";
        translationSelect.appendChild(opt);
        currentTranslationId = "";
        return;
    }

    list.forEach(t => {
        const opt = document.createElement("option");
        opt.value = t.id;
        const abbr = t.abbreviation ? `${t.abbreviation} — ` : "";
        opt.textContent = `${abbr}${t.name}`;
        translationSelect.appendChild(opt);
    });

    const match = preferredId && list.some(t => t.id === preferredId)
        ? preferredId
        : list[0].id;

    translationSelect.value = match;
    currentTranslationId = match;
    localStorage.setItem("jc-bible-language", langKey);
    localStorage.setItem("jc-bible-translation", match);
}

async function loadApiBibleCatalog() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/bibles`);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || `HTTP error: ${response.status}`);
        }
        const data = await response.json();
        const languages = data.languages || [];
        const grouped = data.biblesByLanguage || {};

        translationsByLanguage = grouped;
        translationsById = {};
        Object.values(grouped).forEach(list => {
            list.forEach(b => {
                translationsById[b.id] = b;
            });
        });

        if (languageSelect) {
            languageSelect.innerHTML = "";
            languages.forEach(lang => {
                const opt = document.createElement("option");
                opt.value = lang.key;
                opt.textContent = lang.count > 0
                    ? `${lang.label} (${lang.count})`
                    : `${lang.label} (0)`;
                languageSelect.appendChild(opt);
            });

            // Pick saved language if it has Bibles, otherwise first language with Bibles
            let activeLang = ALLOWED_LANGUAGE_ORDER.includes(currentLanguage) ? currentLanguage : "kifuliiru";
            if (!grouped[activeLang] || grouped[activeLang].length === 0) {
                const firstAvailable = ALLOWED_LANGUAGE_ORDER.find(k => grouped[k] && grouped[k].length > 0);
                if (firstAvailable) activeLang = firstAvailable;
            }
            currentLanguage = activeLang;
            languageSelect.value = activeLang;
            populateTranslationsForLanguage(activeLang, currentTranslationId);
        }
        return true;
    } catch (error) {
        console.error("Failed to load API.Bible catalog:", error);
        if (versesContainer) {
            versesContainer.innerHTML = `<p class="empty-state">${error.message}. Start FastAPI on port 8002 and add API_BIBLE_KEY to bible-app/.env.</p>`;
        }
        return false;
    }
}

function parseApiBibleHtml(htmlString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString || "", "text/html");
    const blocks = [];
    let currentVerse = null;

    function flushVerse() {
        if (currentVerse && currentVerse.text.trim()) {
            blocks.push({
                type: "verse",
                number: currentVerse.number,
                text: currentVerse.text.replace(/\s+/g, " ").trim()
            });
        }
        currentVerse = null;
    }

    function walkNodes(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent || "";
            if (currentVerse && text.trim()) {
                currentVerse.text += (currentVerse.text ? " " : "") + text.trim();
            }
            return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const tag = node.tagName.toLowerCase();
        const cls = (node.className || "").toString();

        // Section headings in API.Bible USFM HTML (s, s1, s2, ms, ms1, d, mt, h1-h4)
        if (
            /^h[1-4]$/.test(tag) ||
            /\b(s|s1|s2|ms|ms1|mr|d|mt|mt1)\b/.test(cls)
        ) {
            flushVerse();
            const headingText = node.textContent.replace(/\s+/g, " ").trim();
            if (headingText) {
                blocks.push({ type: "heading", text: headingText });
            }
            return;
        }

        // Verse number markers (<span class="v" data-number="1">1</span>)
        if (tag === "span" && /\bv\b/.test(cls)) {
            flushVerse();
            const rawNum = node.getAttribute("data-number") || node.textContent || "";
            const num = parseInt(rawNum.trim(), 10);
            if (!isNaN(num)) {
                currentVerse = { number: num, text: "" };
            }
            return;
        }

        // Skip footnotes or chapter number markers
        if (/\b(f|fe|x|c)\b/.test(cls)) return;

        node.childNodes.forEach(child => walkNodes(child));
    }

    doc.body.childNodes.forEach(child => walkNodes(child));
    flushVerse();

    // Fallback if a translation didn't wrap verses with span.v
    if (blocks.filter(b => b.type === "verse").length === 0) {
        const plain = (doc.body.textContent || "").replace(/\s+/g, " ").trim();
        if (plain) {
            blocks.push({ type: "verse", number: 1, text: plain });
        }
    }

    return blocks;
}

function getVersionBadgeLabel(translationId) {
    const meta = translationsById[translationId];
    if (meta && meta.abbreviation) return meta.abbreviation;
    if (meta && meta.name) return meta.name.slice(0, 12);
    return "API.BIBLE";
}

async function loadChapter(book, chapter, version = null, saveProgress = true) {
    const translationId = version || (translationSelect ? translationSelect.value : currentTranslationId);
    if (!translationId) {
        if (versesContainer) {
            versesContainer.innerHTML = '<p class="empty-state">Select a Kifuliiru, Swahili, or French version above (make sure API_BIBLE_KEY is set in bible-app/.env).</p>';
        }
        return;
    }

    const badgeLabel = getVersionBadgeLabel(translationId);
    const availableBooks = await loadBooksForTranslation(translationId);
    let activeEntry = availableBooks.find(b => b.canonicalName === book || b.id === book || b.name === book);
    let targetBook = book;
    let chapterNum = Number(chapter) || 1;
    let switchedNotice = "";

    if (!activeEntry && availableBooks.length > 0) {
        activeEntry = availableBooks.find(b => b.canonicalName === "John") || availableBooks[0];
        switchedNotice = `${book} is not included in ${badgeLabel} — showing ${activeEntry.name} 1 instead.`;
        targetBook = activeEntry.canonicalName;
        chapterNum = 1;
    } else if (activeEntry) {
        targetBook = activeEntry.canonicalName;
        chapterNum = Math.min(Math.max(1, chapterNum), activeEntry.numberOfChapters);
    }

    populateBooks(availableBooks, targetBook);
    populateChapters(targetBook, chapterNum);

    if (translationSelect && Array.from(translationSelect.options).some(o => o.value === translationId)) {
        translationSelect.value = translationId;
    }
    currentTranslationId = translationId;

    const bookCode = (activeEntry && activeEntry.id) || BOOK_USFM_CODES[targetBook] || "JHN";
    const displayBookName = (activeEntry && activeEntry.name) || targetBook;
    const chapterObj = activeEntry && activeEntry.chapters
        ? activeEntry.chapters.find(c => Number(c.number) === chapterNum) || activeEntry.chapters[chapterNum - 1]
        : null;
    const chapterId = (chapterObj && chapterObj.id) || `${bookCode}.${chapterNum}`;

    if (chapterTitleEl) chapterTitleEl.textContent = `${displayBookName} ${chapterNum}`;
    if (chapterMetaEl) chapterMetaEl.textContent = BOOK_CATEGORIES[targetBook] || "Holy Scripture";
    if (chapterSubtitleEl) {
        chapterSubtitleEl.textContent = switchedNotice || getChapterHeading(targetBook, chapterNum);
    }
    if (chapterTransEl) chapterTransEl.textContent = badgeLabel;
    if (chapterVerseCountEl) chapterVerseCountEl.textContent = "";

    const meta = translationsById[translationId];
    const isRtl = meta && meta.scriptDirection === "rtl";
    if (versesContainer) {
        versesContainer.setAttribute("dir", isRtl ? "rtl" : "ltr");
        versesContainer.innerHTML = '<p class="empty-state">Loading scripture from API.Bible...</p>';
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/bibles/${encodeURIComponent(translationId)}/chapters/${encodeURIComponent(chapterId)}`
        );
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || `HTTP error: ${response.status}`);
        }
        const data = await response.json();
        const blocks = parseApiBibleHtml(data.content || "");
        let verseCount = 0;
        let firstVerseText = "";
        let firstHeading = "";

        if (versesContainer) {
            versesContainer.innerHTML = "";
            blocks.forEach(block => {
                if (block.type === "heading") {
                    if (!firstHeading) firstHeading = block.text;
                    const h3 = document.createElement("h3");
                    h3.className = "scripture-section-heading";
                    h3.textContent = block.text;
                    versesContainer.appendChild(h3);
                } else if (block.type === "verse") {
                    verseCount++;
                    if (!firstVerseText) firstVerseText = block.text;

                    const p = document.createElement("p");
                    p.className = "verse";
                    p.dataset.verse = String(block.number);
                    p.dataset.text = block.text;

                    const sup = document.createElement("sup");
                    sup.textContent = String(block.number);
                    p.appendChild(sup);
                    p.appendChild(document.createTextNode(` ${block.text}`));
                    versesContainer.appendChild(p);
                }
            });
            applyChapterHighlights(targetBook, chapterNum);
        }

        if (data.reference && chapterTitleEl) {
            chapterTitleEl.textContent = data.reference;
        }
        if (!switchedNotice && firstHeading && chapterSubtitleEl) {
            chapterSubtitleEl.textContent = firstHeading;
        }
        if (chapterVerseCountEl) {
            const count = verseCount || data.verseCount || 0;
            chapterVerseCountEl.textContent = `${count} ${count === 1 ? "verse" : "verses"}`;
        }
        if (saveProgress) {
            saveLastReading(targetBook, chapterNum, translationId, firstVerseText);
        }
    } catch (error) {
        console.error("Failed to load chapter from API.Bible:", error);
        if (versesContainer) {
            versesContainer.innerHTML = `<p class="empty-state">Could not load ${displayBookName} ${chapterNum}: ${error.message}</p>`;
        }
    }
}

const DAILY_VERSES = [
    {
        book: "John",
        chapter: 1,
        ref: "John 1:1",
        text: "In the beginning was the Word, and the Word was with God, and the Word was God."
    },
    {
        book: "Psalms",
        chapter: 23,
        ref: "Psalm 23:1",
        text: "The Lord is my shepherd; I shall not want."
    },
    {
        book: "Proverbs",
        chapter: 3,
        ref: "Proverbs 3:5-6",
        text: "Trust in the Lord with all your heart, and don't lean on your own understanding. In all your ways acknowledge him, and he will make your paths straight."
    },
    {
        book: "Romans",
        chapter: 8,
        ref: "Romans 8:28",
        text: "We know that all things work together for good for those who love God, for those who are called according to his purpose."
    },
    {
        book: "Matthew",
        chapter: 5,
        ref: "Matthew 5:14",
        text: "You are the light of the world. A city located on a hill can't be hidden."
    }
];

let currentVotdIndex = new Date().getDate() % DAILY_VERSES.length;

function updateGreetingAndStreak() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = "Good Evening";
    if (hour < 12) greeting = "Good Morning";
    else if (hour < 18) greeting = "Good Afternoon";

    if (greetingTextEl) greetingTextEl.textContent = greeting;
    if (todayDateEl) {
        todayDateEl.textContent = now.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
    }

    const todayKey = now.toISOString().slice(0, 10);
    const lastVisit = localStorage.getItem("jc-bible-last-visit");
    let streak = parseInt(localStorage.getItem("jc-bible-streak") || "1", 10);

    if (lastVisit && lastVisit !== todayKey) {
        const prevDate = new Date(lastVisit);
        const diffDays = Math.round((new Date(todayKey) - prevDate) / 86400000);
        streak = diffDays === 1 ? streak + 1 : 1;
    }

    localStorage.setItem("jc-bible-last-visit", todayKey);
    localStorage.setItem("jc-bible-streak", String(streak));
    if (streakCountEl) streakCountEl.textContent = String(streak);
}

function renderVerseOfTheDay() {
    const verse = DAILY_VERSES[currentVotdIndex];
    if (votdTextEl) votdTextEl.textContent = `"${verse.text}"`;
    if (votdRefEl) votdRefEl.textContent = `${verse.ref} · WEB`;

    if (votdBookmarkBtn) {
        const isSaved = studyItems.some(
            item => item.item_type === "bookmark" && item.reference === verse.ref
        );
        votdBookmarkBtn.innerHTML = isSaved
            ? '<i class="ri-bookmark-fill"></i> <span>Saved</span>'
            : '<i class="ri-bookmark-line"></i> <span>Save</span>';
    }
}

function getLastReading() {
    const saved = localStorage.getItem("jc-bible-last-reading");
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            // Fall back to default below
        }
    }
    return {
        book: "John",
        chapter: 1,
        version: "WEB",
        preview: "In the beginning was the Word, and the Word was with God..."
    };
}

function saveLastReading(book, chapter, version = "BSB", preview = "") {
    const reading = {
        book,
        chapter: Number(chapter),
        version: version,
        preview: preview || `Continue reading ${book} chapter ${chapter}.`
    };
    localStorage.setItem("jc-bible-last-reading", JSON.stringify(reading));
    renderContinueReading();
}

function renderContinueReading() {
    const reading = getLastReading();
    const totalChapters = BOOK_CHAPTER_COUNTS[reading.book] || 21;
    const percent = Math.min(100, Math.max(5, Math.round((reading.chapter / totalChapters) * 100)));

    if (continuePassageEl) continuePassageEl.textContent = `${reading.book} ${reading.chapter}`;
    if (continuePreviewEl) continuePreviewEl.textContent = reading.preview;
    if (continueVersionEl) continueVersionEl.textContent = getVersionBadgeLabel(reading.version);
    if (continueProgressFillEl) continueProgressFillEl.style.width = `${percent}%`;
    if (continueProgressTextEl) {
        continueProgressTextEl.textContent = `Chapter ${reading.chapter} of ${totalChapters}`;
    }
}

function openPassageInReader(book, chapter, version = null) {
    showSection("bible");
    loadChapter(book, chapter, version || currentTranslationId, true);
}

if (languageSelect) {
    languageSelect.addEventListener("change", () => {
        currentLanguage = languageSelect.value;
        populateTranslationsForLanguage(currentLanguage);
        loadChapter(bookSelect.value, chapterSelect.value, currentTranslationId, true);
    });
}

if (bookSelect) {
    bookSelect.addEventListener("change", () => {
        const selectedBook = bookSelect.value;
        populateChapters(selectedBook, 1);
        loadChapter(selectedBook, 1, currentTranslationId, true);
    });
}

if (chapterSelect) {
    chapterSelect.addEventListener("change", () => {
        loadChapter(bookSelect.value, chapterSelect.value, currentTranslationId, true);
    });
}

if (translationSelect) {
    translationSelect.addEventListener("change", () => {
        currentTranslationId = translationSelect.value;
        localStorage.setItem("jc-bible-translation", currentTranslationId);
        loadChapter(bookSelect.value, chapterSelect.value, currentTranslationId, true);
    });
}

if (prevChapterBtn) {
    prevChapterBtn.addEventListener("click", () => {
        const book = bookSelect.value;
        const ch = Number(chapterSelect.value);
        const list = currentTranslationBooks.length > 0 ? currentTranslationBooks : getDefaultBooksList();
        if (ch > 1) {
            loadChapter(book, ch - 1, currentTranslationId, true);
        } else {
            const idx = list.findIndex(b => b.canonicalName === book);
            if (idx > 0) {
                const prevBook = list[idx - 1];
                loadChapter(prevBook.canonicalName, prevBook.numberOfChapters, currentTranslationId, true);
            }
        }
    });
}

if (nextChapterBtn) {
    nextChapterBtn.addEventListener("click", () => {
        const book = bookSelect.value;
        const ch = Number(chapterSelect.value);
        const list = currentTranslationBooks.length > 0 ? currentTranslationBooks : getDefaultBooksList();
        const entry = getBookEntry(book);
        const total = (entry && entry.numberOfChapters) || BOOK_CHAPTER_COUNTS[book] || 1;
        if (ch < total) {
            loadChapter(book, ch + 1, currentTranslationId, true);
        } else {
            const idx = list.findIndex(b => b.canonicalName === book);
            if (idx >= 0 && idx < list.length - 1) {
                const nextBook = list[idx + 1];
                loadChapter(nextBook.canonicalName, 1, currentTranslationId, true);
            }
        }
    });
}

if (fontDecreaseBtn) {
    fontDecreaseBtn.addEventListener("click", () => {
        currentFontSize = Math.max(0.9, Number((currentFontSize - 0.1).toFixed(2)));
        document.documentElement.style.setProperty("--reader-font-size", `${currentFontSize}rem`);
    });
}

if (fontIncreaseBtn) {
    fontIncreaseBtn.addEventListener("click", () => {
        currentFontSize = Math.min(2.0, Number((currentFontSize + 0.1).toFixed(2)));
        document.documentElement.style.setProperty("--reader-font-size", `${currentFontSize}rem`);
    });
}

if (votdNextBtn) {
    votdNextBtn.addEventListener("click", () => {
        currentVotdIndex = (currentVotdIndex + 1) % DAILY_VERSES.length;
        renderVerseOfTheDay();
    });
}

if (votdReadBtn) {
    votdReadBtn.addEventListener("click", () => {
        const verse = DAILY_VERSES[currentVotdIndex];
        openPassageInReader(verse.book, verse.chapter);
    });
}

if (votdBookmarkBtn) {
    votdBookmarkBtn.addEventListener("click", async () => {
        const verse = DAILY_VERSES[currentVotdIndex];
        const existing = studyItems.find(
            item => item.item_type === "bookmark" && item.reference === verse.ref
        );
        if (existing) {
            await deleteStudyItem(existing.id);
        } else {
            await saveStudyItem({
                item_type: "bookmark",
                reference: verse.ref,
                book: verse.book,
                chapter: verse.chapter,
                verse: 1,
                text: verse.text
            });
        }
        renderVerseOfTheDay();
    });
}

if (votdCopyBtn) {
    votdCopyBtn.addEventListener("click", async () => {
        const verse = DAILY_VERSES[currentVotdIndex];
        try {
            await navigator.clipboard.writeText(`"${verse.text}" — ${verse.ref}`);
            votdCopyBtn.innerHTML = '<i class="ri-check-line"></i> <span>Copied!</span>';
            setTimeout(() => {
                votdCopyBtn.innerHTML = '<i class="ri-file-copy-line"></i> <span>Copy</span>';
            }, 1500);
        } catch (err) {
            console.error("Copy failed:", err);
        }
    });
}

if (resumeReadingBtn) {
    resumeReadingBtn.addEventListener("click", () => {
        const reading = getLastReading();
        openPassageInReader(reading.book, reading.chapter, reading.version);
    });
}

chapterChips.forEach(chip => {
    chip.addEventListener("click", () => {
        openPassageInReader(chip.dataset.book, chip.dataset.chapter);
    });
});

if (homeLessonsBtn) {
    homeLessonsBtn.addEventListener("click", () => showSection("lessons"));
}

if (homeYouBtn) {
    homeYouBtn.addEventListener("click", () => showSection("you"));
}

/* ========== FASTAPI + POSTGRESQL STUDY ITEMS (BOOKMARKS, NOTES, HIGHLIGHTS) ========== */

const verseActionBar = document.getElementById("verse-action-bar");
const selectedVerseRefEl = document.getElementById("selected-verse-ref");
const closeActionBarBtn = document.getElementById("close-action-bar");
const colorDots = document.querySelectorAll(".color-dot");
const bookmarkBtn = document.getElementById("bookmark-btn");
const noteToggleBtn = document.getElementById("note-toggle-btn");
const copyVerseBtn = document.getElementById("copy-verse-btn");
const noteBox = document.getElementById("note-box");
const verseNoteInput = document.getElementById("verse-note-input");
const saveNoteBtn = document.getElementById("save-note-btn");

const discoverForm = document.getElementById("discover-search-form");
const bibleSearchInput = document.getElementById("bible-search-input");
const topicPills = document.querySelectorAll(".topic-pill");
const discoverResultsEl = document.getElementById("discover-results");

const lessonCards = document.querySelectorAll(".lesson-card");

const bookmarksCountEl = document.getElementById("bookmarks-count");
const notesCountEl = document.getElementById("notes-count");
const highlightsCountEl = document.getElementById("highlights-count");
const youTabs = document.querySelectorAll(".you-tab");
const youContentEl = document.getElementById("you-content");

let studyItems = [];
let activeYouTab = "bookmarks";
let selectedVerse = null;
let backendAvailable = true;

function loadLocalFallback() {
    try {
        return JSON.parse(localStorage.getItem("jc-bible-study-items") || "[]");
    } catch (e) {
        return [];
    }
}

function saveLocalFallback(items) {
    localStorage.setItem("jc-bible-study-items", JSON.stringify(items));
}

async function fetchStudyItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/study-items`);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        studyItems = await response.json();
        backendAvailable = true;
        saveLocalFallback(studyItems);
    } catch (error) {
        backendAvailable = false;
        console.warn("FastAPI server unreachable; using local storage fallback.", error);
        studyItems = loadLocalFallback();
    }

    updateYouStats();
    renderYouContent();
    renderVerseOfTheDay();
    if (bookSelect && chapterSelect) {
        applyChapterHighlights(bookSelect.value, Number(chapterSelect.value));
    }
    return studyItems;
}

async function saveStudyItem(payload) {
    try {
        const response = await fetch(`${API_BASE_URL}/study-items`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const saved = await response.json();
        backendAvailable = true;
        await fetchStudyItems();
        return saved;
    } catch (error) {
        backendAvailable = false;
        console.warn("FastAPI server unreachable; saving locally instead.", error);
        const now = new Date().toISOString();
        const existingIdx =
            payload.item_type === "highlight" || payload.item_type === "bookmark"
                ? studyItems.findIndex(
                      i => i.item_type === payload.item_type && i.reference === payload.reference
                  )
                : -1;

        if (existingIdx >= 0) {
            studyItems[existingIdx] = { ...studyItems[existingIdx], ...payload, updated_at: now };
        } else {
            studyItems.unshift({
                id: Date.now(),
                ...payload,
                created_at: now,
                updated_at: now
            });
        }
        saveLocalFallback(studyItems);
        updateYouStats();
        renderYouContent();
        renderVerseOfTheDay();
        if (bookSelect && chapterSelect) {
            applyChapterHighlights(bookSelect.value, Number(chapterSelect.value));
        }
        return studyItems[0];
    }
}

async function updateStudyItem(itemId, updates) {
    try {
        const response = await fetch(`${API_BASE_URL}/study-items/${itemId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates)
        });
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        await fetchStudyItems();
    } catch (error) {
        console.warn("FastAPI server unreachable; updating locally instead.", error);
        studyItems = studyItems.map(item =>
            item.id === itemId
                ? { ...item, ...updates, updated_at: new Date().toISOString() }
                : item
        );
        saveLocalFallback(studyItems);
        renderYouContent();
    }
}

async function deleteStudyItem(itemId) {
    try {
        const response = await fetch(`${API_BASE_URL}/study-items/${itemId}`, {
            method: "DELETE"
        });
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        await fetchStudyItems();
    } catch (error) {
        console.warn("FastAPI server unreachable; deleting locally instead.", error);
        studyItems = studyItems.filter(item => item.id !== itemId);
        saveLocalFallback(studyItems);
        updateYouStats();
        renderYouContent();
        renderVerseOfTheDay();
        if (bookSelect && chapterSelect) {
            applyChapterHighlights(bookSelect.value, Number(chapterSelect.value));
        }
    }
}

/* ========== VERSE ACTION BAR (HIGHLIGHT, BOOKMARK, NOTE, COPY) ========== */

function applyChapterHighlights(book, chapter) {
    if (!versesContainer) return;
    const verseEls = versesContainer.querySelectorAll(".verse");
    verseEls.forEach(el => {
        el.classList.remove("highlight-yellow", "highlight-green", "highlight-blue", "highlight-pink");
    });

    const chapterHighlights = studyItems.filter(
        item => item.item_type === "highlight" && item.book === book && Number(item.chapter) === Number(chapter)
    );

    chapterHighlights.forEach(item => {
        const target = versesContainer.querySelector(`.verse[data-verse="${item.verse}"]`);
        if (target && item.color) {
            target.classList.add(`highlight-${item.color}`);
        }
    });
}

function closeVerseActionBar() {
    selectedVerse = null;
    if (versesContainer) {
        versesContainer.querySelectorAll(".verse.selected").forEach(el => el.classList.remove("selected"));
    }
    if (verseActionBar) verseActionBar.classList.add("hidden");
    if (noteBox) noteBox.classList.add("hidden");
}

if (versesContainer) {
    versesContainer.addEventListener("click", (e) => {
        const verseEl = e.target.closest(".verse");
        if (!verseEl) return;

        versesContainer.querySelectorAll(".verse.selected").forEach(el => el.classList.remove("selected"));
        verseEl.classList.add("selected");

        const book = bookSelect ? bookSelect.value : "John";
        const chapter = chapterSelect ? Number(chapterSelect.value) : 1;
        const verseNum = Number(verseEl.dataset.verse);
        const verseText = verseEl.dataset.text || verseEl.textContent.replace(/^\d+\s*/, "").trim();

        selectedVerse = {
            book,
            chapter,
            verse: verseNum,
            reference: `${book} ${chapter}:${verseNum}`,
            text: verseText
        };

        if (selectedVerseRefEl) selectedVerseRefEl.textContent = selectedVerse.reference;
        if (verseActionBar) verseActionBar.classList.remove("hidden");
        if (noteBox) noteBox.classList.add("hidden");
        if (verseNoteInput) verseNoteInput.value = "";
    });
}

if (closeActionBarBtn) {
    closeActionBarBtn.addEventListener("click", closeVerseActionBar);
}

colorDots.forEach(dot => {
    dot.addEventListener("click", async () => {
        if (!selectedVerse) return;
        const color = dot.dataset.color;
        await saveStudyItem({
            item_type: "highlight",
            reference: selectedVerse.reference,
            book: selectedVerse.book,
            chapter: selectedVerse.chapter,
            verse: selectedVerse.verse,
            text: selectedVerse.text,
            color
        });
    });
});

if (bookmarkBtn) {
    bookmarkBtn.addEventListener("click", async () => {
        if (!selectedVerse) return;
        await saveStudyItem({
            item_type: "bookmark",
            reference: selectedVerse.reference,
            book: selectedVerse.book,
            chapter: selectedVerse.chapter,
            verse: selectedVerse.verse,
            text: selectedVerse.text
        });
        bookmarkBtn.innerHTML = '<i class="ri-bookmark-fill"></i> Saved!';
        setTimeout(() => {
            bookmarkBtn.innerHTML = '<i class="ri-bookmark-line"></i> Bookmark';
        }, 1200);
    });
}

if (noteToggleBtn) {
    noteToggleBtn.addEventListener("click", () => {
        if (!noteBox) return;
        noteBox.classList.toggle("hidden");
        if (!noteBox.classList.contains("hidden") && verseNoteInput) {
            verseNoteInput.focus();
        }
    });
}

if (saveNoteBtn) {
    saveNoteBtn.addEventListener("click", async () => {
        if (!selectedVerse || !verseNoteInput) return;
        const noteText = verseNoteInput.value.trim();
        if (!noteText) return;

        await saveStudyItem({
            item_type: "note",
            reference: selectedVerse.reference,
            book: selectedVerse.book,
            chapter: selectedVerse.chapter,
            verse: selectedVerse.verse,
            text: selectedVerse.text,
            note: noteText
        });

        verseNoteInput.value = "";
        if (noteBox) noteBox.classList.add("hidden");
        closeVerseActionBar();
    });
}

if (copyVerseBtn) {
    copyVerseBtn.addEventListener("click", async () => {
        if (!selectedVerse) return;
        try {
            await navigator.clipboard.writeText(`"${selectedVerse.text}" — ${selectedVerse.reference}`);
            copyVerseBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
            setTimeout(() => {
                copyVerseBtn.innerHTML = '<i class="ri-file-copy-line"></i> Copy';
            }, 1200);
        } catch (err) {
            console.error("Copy failed:", err);
        }
    });
}

/* ========== DISCOVER SEARCH & TOPIC PILLS ========== */

function normalizeBookName(apiBookName) {
    if (!apiBookName) return "John";
    if (apiBookName === "Psalm") return "Psalms";
    return BOOK_CHAPTER_COUNTS[apiBookName] ? apiBookName : "John";
}

async function searchScripture(queryText) {
    if (!discoverResultsEl || !queryText.trim()) return;
    if (!currentTranslationId) {
        discoverResultsEl.innerHTML = '<p class="empty-state">Please wait for your Kifuliiru, Swahili, or French Bible version to load first (check API_BIBLE_KEY in bible-app/.env).</p>';
        return;
    }

    discoverResultsEl.innerHTML = '<p class="empty-state">Searching scripture via API.Bible...</p>';

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/bibles/${encodeURIComponent(currentTranslationId)}/search?query=${encodeURIComponent(queryText.trim())}`
        );
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || `HTTP error: ${response.status}`);
        }
        const data = await response.json();
        const verses = data.verses || [];
        const passages = data.passages || [];
        const items = verses.length > 0 ? verses : passages;

        if (items.length === 0) {
            discoverResultsEl.innerHTML = '<p class="empty-state">No matching verses found in the active translation. Try another keyword or reference.</p>';
            return;
        }

        const badgeLabel = getVersionBadgeLabel(currentTranslationId);
        discoverResultsEl.innerHTML = "";

        items.forEach(item => {
            const rawBookCode = item.bookId || (item.chapterId ? item.chapterId.split(".")[0] : "JHN");
            const bookName = USFM_TO_CANONICAL[rawBookCode] || rawBookCode;
            const chapterNum = item.chapterId ? Number(item.chapterId.split(".")[1]) || 1 : 1;
            const verseNum = item.id && item.id.split(".").length >= 3 ? Number(item.id.split(".")[2]) || 1 : 1;

            let cleanText = item.text || "";
            if (!cleanText && item.content) {
                const parsed = new DOMParser().parseFromString(item.content, "text/html");
                cleanText = (parsed.body.textContent || "").replace(/\s+/g, " ").trim();
            }

            const card = document.createElement("div");
            card.className = "discover-card";

            const top = document.createElement("div");
            top.className = "discover-card-top";

            const title = document.createElement("h3");
            title.textContent = item.reference || queryText;

            const pill = document.createElement("span");
            pill.className = "version-pill";
            pill.textContent = badgeLabel;

            top.appendChild(title);
            top.appendChild(pill);

            const body = document.createElement("p");
            body.className = "discover-passage-text";
            body.textContent = cleanText;

            const actions = document.createElement("div");
            actions.className = "discover-card-actions";

            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "lesson-btn";
            openBtn.innerHTML = '<i class="ri-book-open-line"></i> Read Full Chapter';
            openBtn.addEventListener("click", () => {
                openPassageInReader(bookName, chapterNum);
            });

            const saveBtn = document.createElement("button");
            saveBtn.type = "button";
            saveBtn.className = "secondary-pill-btn";
            saveBtn.innerHTML = '<i class="ri-bookmark-line"></i> Bookmark';
            saveBtn.addEventListener("click", async () => {
                await saveStudyItem({
                    item_type: "bookmark",
                    reference: item.reference || `${bookName} ${chapterNum}:${verseNum}`,
                    book: bookName,
                    chapter: chapterNum,
                    verse: verseNum,
                    text: cleanText
                });
                saveBtn.innerHTML = '<i class="ri-bookmark-fill"></i> Saved!';
            });

            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "secondary-pill-btn";
            copyBtn.innerHTML = '<i class="ri-file-copy-line"></i> Copy';
            copyBtn.addEventListener("click", async () => {
                await navigator.clipboard.writeText(`"${cleanText}" — ${item.reference || queryText}`);
                copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="ri-file-copy-line"></i> Copy';
                }, 1200);
            });

            actions.appendChild(openBtn);
            actions.appendChild(saveBtn);
            actions.appendChild(copyBtn);

            card.appendChild(top);
            card.appendChild(body);
            card.appendChild(actions);
            discoverResultsEl.appendChild(card);
        });
    } catch (error) {
        console.error("Discover search failed:", error);
        discoverResultsEl.innerHTML = `<p class="empty-state">Search error: ${error.message}</p>`;
    }
}

if (discoverForm) {
    discoverForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (bibleSearchInput) {
            searchScripture(bibleSearchInput.value);
        }
    });
}

topicPills.forEach(pill => {
    pill.addEventListener("click", () => {
        const ref = pill.dataset.ref;
        if (bibleSearchInput) bibleSearchInput.value = ref;
        searchScripture(ref);
    });
});

/* ========== LESSONS PLAN SHORTCUTS ========== */

const LESSON_STARTS = {
    "peace-7": { book: "Psalms", chapter: 23 },
    "john-21": { book: "John", chapter: 1 },
    "proverbs-31": { book: "Proverbs", chapter: 1 }
};

lessonCards.forEach(card => {
    const btn = card.querySelector(".lesson-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
        const plan = LESSON_STARTS[card.dataset.planId] || { book: "John", chapter: 1 };
        openPassageInReader(plan.book, plan.chapter, translationSelect ? translationSelect.value : "web");
    });
});

/* ========== YOUR STUDY HUB (BOOKMARKS, NOTES, HIGHLIGHTS) ========== */

function updateYouStats() {
    const bookmarks = studyItems.filter(i => i.item_type === "bookmark").length;
    const notes = studyItems.filter(i => i.item_type === "note").length;
    const highlights = studyItems.filter(i => i.item_type === "highlight").length;

    if (bookmarksCountEl) bookmarksCountEl.textContent = String(bookmarks);
    if (notesCountEl) notesCountEl.textContent = String(notes);
    if (highlightsCountEl) highlightsCountEl.textContent = String(highlights);
}

function renderYouContent() {
    if (!youContentEl) return;

    const typeMap = {
        bookmarks: "bookmark",
        notes: "note",
        highlights: "highlight"
    };
    const targetType = typeMap[activeYouTab] || "bookmark";
    const filtered = studyItems.filter(item => item.item_type === targetType);

    youContentEl.innerHTML = "";

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = `No saved ${activeYouTab} yet. Click any verse in the Bible reader to add one!`;
        youContentEl.appendChild(empty);
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "study-item-card";

        const top = document.createElement("div");
        top.className = "study-item-top";

        const refWrap = document.createElement("div");
        refWrap.className = "study-item-ref";
        if (item.item_type === "highlight" && item.color) {
            const dot = document.createElement("span");
            dot.className = `study-color-swatch ${item.color}`;
            refWrap.appendChild(dot);
        }
        const refText = document.createElement("strong");
        refText.textContent = item.reference;
        refWrap.appendChild(refText);

        const time = document.createElement("small");
        time.className = "study-item-time";
        time.textContent = item.updated_at ? new Date(item.updated_at).toLocaleString() : "";

        top.appendChild(refWrap);
        top.appendChild(time);

        const verseQuote = document.createElement("p");
        verseQuote.className = "study-item-verse";
        verseQuote.textContent = `"${item.text}"`;

        card.appendChild(top);
        card.appendChild(verseQuote);

        if (item.item_type === "note" && item.note) {
            const noteEl = document.createElement("p");
            noteEl.className = "study-item-note";
            noteEl.textContent = item.note;
            card.appendChild(noteEl);
        }

        const actions = document.createElement("div");
        actions.className = "study-item-actions";

        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "secondary-pill-btn";
        openBtn.innerHTML = '<i class="ri-book-open-line"></i> Open';
        openBtn.addEventListener("click", () => {
            openPassageInReader(item.book, item.chapter, translationSelect ? translationSelect.value : "web");
        });
        actions.appendChild(openBtn);

        if (item.item_type === "note") {
            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "secondary-pill-btn";
            editBtn.innerHTML = '<i class="ri-edit-line"></i> Edit Note';
            editBtn.addEventListener("click", async () => {
                const updatedText = window.prompt("Edit your study note:", item.note || "");
                if (updatedText !== null && updatedText.trim()) {
                    await updateStudyItem(item.id, { note: updatedText.trim() });
                }
            });
            actions.appendChild(editBtn);
        }

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "delete-pill-btn";
        delBtn.innerHTML = '<i class="ri-delete-bin-line"></i> Delete';
        delBtn.addEventListener("click", () => deleteStudyItem(item.id));
        actions.appendChild(delBtn);

        card.appendChild(actions);
        youContentEl.appendChild(card);
    });
}

youTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        activeYouTab = tab.dataset.tab;
        youTabs.forEach(t => t.classList.toggle("active", t === tab));
        renderYouContent();
    });
});

populateBooks();
updateGreetingAndStreak();
renderVerseOfTheDay();
renderContinueReading();
const initialReading = getLastReading();
loadApiBibleCatalog().then((loaded) => {
    if (!loaded || !currentTranslationId) return;
    const startVersion = translationsById[initialReading.version]
        ? initialReading.version
        : currentTranslationId;
    return loadChapter(initialReading.book, initialReading.chapter, startVersion, false);
}).then(() => {
    fetchStudyItems();
});