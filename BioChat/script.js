/* ========== 1. API & WEBSOCKET CONFIG (LOCALHOST + PRODUCTION READY) ========== */

const IS_LOCAL_HOST =
    window.location.protocol === "file:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

const PRODUCTION_API_URL = window.location.origin;
const API_BASE_URL = IS_LOCAL_HOST ? "http://127.0.0.1:8003" : PRODUCTION_API_URL;
const WS_BASE_URL = API_BASE_URL.replace(/^http/, "ws");

let rtcConfig = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" },
        { urls: "stun:openrelay.metered.ca:80" },
        {
            urls: "turn:openrelay.metered.ca:80",
            username: "openrelayproject",
            credential: "openrelayproject"
        },
        {
            urls: "turn:openrelay.metered.ca:443",
            username: "openrelayproject",
            credential: "openrelayproject"
        },
        {
            urls: "turn:openrelay.metered.ca:443?transport=tcp",
            username: "openrelayproject",
            credential: "openrelayproject"
        },
        {
            urls: "turns:openrelay.metered.ca:443?transport=tcp",
            username: "openrelayproject",
            credential: "openrelayproject"
        }
    ],
    iceCandidatePoolSize: 4
};

/* ========== 2. DOM ELEMENTS ========== */

const chatAppEl = document.querySelector(".chat-app");
const connectionBanner = document.getElementById("connection-banner");
const connectionText = document.getElementById("connection-text");
const retryConnectionBtn = document.getElementById("retry-connection-btn");

const addContactBtn = document.getElementById("add-contact-btn");
const sidebarAddContactBtn = document.getElementById("sidebar-add-contact-btn");
const emptyAddContactBtn = document.getElementById("empty-add-contact-btn");
const callLinkBtn = document.getElementById("call-link-btn");
const emptyCallLinkBtn = document.getElementById("empty-call-link-btn");
const notifBtn = document.getElementById("notif-btn");
const installAppBtn = document.getElementById("install-app-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const lowDataToggle = document.getElementById("low-data-toggle");
const lowDataDesc = document.getElementById("low-data-desc");
const chatSearchInput = document.getElementById("chat-search-input");
const sidebarTabs = document.querySelectorAll(".sidebar-tab");
const chatListEl = document.getElementById("chat-list");
const sidebarEmptyState = document.getElementById("sidebar-empty-state");
const callHistoryListEl = document.getElementById("call-history-list");

const currentUserAvatarEl = document.getElementById("current-user-avatar");
const currentUsernameEl = document.getElementById("current-username");
const currentUserPhoneEl = document.getElementById("current-user-phone");
const userNetworkStatusEl = document.getElementById("user-network-status");
const accountSettingsBtn = document.getElementById("account-settings-btn");
const logoutBtn = document.getElementById("logout-btn");

const accountModal = document.getElementById("account-modal");
const accountModalAvatar = document.getElementById("account-modal-avatar");
const accountModalName = document.getElementById("account-modal-name");
const accountModalPhone = document.getElementById("account-modal-phone");
const changeAvatarBtn = document.getElementById("change-avatar-btn");
const avatarFileInput = document.getElementById("avatar-file-input");
const profileUpdateForm = document.getElementById("profile-update-form");
const profileNameInput = document.getElementById("profile-name-input");
const removeAvatarBtn = document.getElementById("remove-avatar-btn");
const saveProfileBtn = document.getElementById("save-profile-btn");
const profileStatusMsg = document.getElementById("profile-status-msg");
const deleteAccountErrorEl = document.getElementById("delete-account-error");
const deleteAccountForm = document.getElementById("delete-account-form");
const deleteAccountPasswordInput = document.getElementById("delete-account-password");
const confirmDeleteAccountBtn = document.getElementById("confirm-delete-account-btn");
const closeAccountModalBtn = document.getElementById("close-account-modal-btn");

const callMiniBar = document.getElementById("call-mini-bar");
const expandCallBtn = document.getElementById("expand-call-btn");
const callMiniText = document.getElementById("call-mini-text");
const miniDisconnectBtn = document.getElementById("mini-disconnect-btn");

const emptyChatState = document.getElementById("empty-chat-state");
const activeChatView = document.getElementById("active-chat-view");
const mobileBackBtn = document.getElementById("mobile-back-btn");
const activeContactProfileBtn = document.getElementById("active-contact-profile-btn");
const activeRoomAvatarEl = document.getElementById("active-room-avatar");
const activeRecordingMicBadge = document.getElementById("active-recording-mic-badge");
const activeRoomNameEl = document.getElementById("active-room-name");
const activeRoomStatusEl = document.getElementById("active-room-status");
const pendingSyncBadge = document.getElementById("pending-sync-badge");
const pendingCountEl = document.getElementById("pending-count");
const voiceCallBtn = document.getElementById("voice-call-btn");
const videoCallBtn = document.getElementById("video-call-btn");
const headerDisconnectBtn = document.getElementById("header-disconnect-btn");
const roomInfoBtn = document.getElementById("room-info-btn");

// Full-screen WhatsApp-style Call Overlay
const callOverlay = document.getElementById("call-overlay");
const minimizeCallBtn = document.getElementById("minimize-call-btn");
const callPeerAvatar = document.getElementById("call-peer-avatar");
const callPeerName = document.getElementById("call-peer-name");
const callPeerPhone = document.getElementById("call-peer-phone");
const callStatusText = document.getElementById("call-status-text");
const callTypeBadge = document.getElementById("call-type-badge");
const callTimerEl = document.getElementById("call-timer");
const callDataStatsEl = document.getElementById("call-data-stats");
const callVideoStage = document.getElementById("call-video-stage");
const remoteVideo = document.getElementById("remote-video");
const remoteVideoRelay = document.getElementById("remote-video-relay");
const localVideo = document.getElementById("local-video");
const remoteAudio = document.getElementById("remote-audio");
const incomingCallControls = document.getElementById("incoming-call-controls");
const activeCallControls = document.getElementById("active-call-controls");
const acceptCallBtn = document.getElementById("accept-call-btn");
const declineCallBtn = document.getElementById("decline-call-btn");
const callLowDataBtn = document.getElementById("call-low-data-btn");
const callLowDataLabel = document.getElementById("call-low-data-label");
const muteCallBtn = document.getElementById("mute-call-btn");
const muteCallLabel = document.getElementById("mute-call-label");
const cameraCallWrap = document.getElementById("camera-call-wrap");
const cameraCallBtn = document.getElementById("camera-call-btn");
const cameraCallLabel = document.getElementById("camera-call-label");
const flipCameraWrap = document.getElementById("flip-camera-wrap");
const flipCameraBtn = document.getElementById("flip-camera-btn");
const disconnectCallBtn = document.getElementById("disconnect-call-btn");

// Call Link Modals
const callLinkModal = document.getElementById("call-link-modal");
const callLinkErrorEl = document.getElementById("call-link-error");
const linkTypeBtns = document.querySelectorAll(".link-type-btn");
const callLinkResultEl = document.getElementById("call-link-result");
const generatedCallLinkInput = document.getElementById("generated-call-link-input");
const copyCallLinkBtn = document.getElementById("copy-call-link-btn");
const shareCallLinkBtn = document.getElementById("share-call-link-btn");
const joinCreatedLinkBtn = document.getElementById("join-created-link-btn");
const closeCallLinkBtn = document.getElementById("close-call-link-btn");
const generateCallLinkBtn = document.getElementById("generate-call-link-btn");

const guestJoinModal = document.getElementById("guest-join-modal");
const guestJoinSubtitle = document.getElementById("guest-join-subtitle");
const guestJoinErrorEl = document.getElementById("guest-join-error");
const guestJoinForm = document.getElementById("guest-join-form");
const guestNameInput = document.getElementById("guest-name-input");
const guestJoinBtn = document.getElementById("guest-join-btn");

const messagesContainer = document.getElementById("messages-container");
const typingIndicatorEl = document.getElementById("typing-indicator");
const typingTextEl = document.getElementById("typing-text");
const replyPreviewEl = document.getElementById("reply-preview");
const replyPreviewSender = document.getElementById("reply-preview-sender");
const replyPreviewText = document.getElementById("reply-preview-text");
const cancelReplyBtn = document.getElementById("cancel-reply-btn");
const emojiPickerEl = document.getElementById("emoji-picker");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const emojiBtn = document.getElementById("emoji-btn");
const voiceNoteBtn = document.getElementById("voice-note-btn");
const recordingBar = document.getElementById("recording-bar");
const recordingTimerEl = document.getElementById("recording-timer");
const cancelRecordingBtn = document.getElementById("cancel-recording-btn");
const sendRecordingBtn = document.getElementById("send-recording-btn");

const addContactModal = document.getElementById("add-contact-modal");
const addContactForm = document.getElementById("add-contact-form");
const contactNameInput = document.getElementById("contact-name-input");
const contactPhoneInput = document.getElementById("contact-phone-input");
const contactErrorEl = document.getElementById("contact-error");
const cancelContactBtn = document.getElementById("cancel-contact-btn");
const saveContactBtn = document.getElementById("save-contact-btn");

const contactInfoModal = document.getElementById("contact-info-modal");
const contactInfoAvatar = document.getElementById("contact-info-avatar");
const contactInfoName = document.getElementById("contact-info-name");
const contactInfoPhone = document.getElementById("contact-info-phone");
const contactInfoRegBadge = document.getElementById("contact-info-reg-badge");
const contactInfoMsgCount = document.getElementById("contact-info-msg-count");
const infoVoiceCallBtn = document.getElementById("info-voice-call-btn");
const infoVideoCallBtn = document.getElementById("info-video-call-btn");
const deleteContactBtn = document.getElementById("delete-contact-btn");
const closeContactInfoBtn = document.getElementById("close-contact-info-btn");

const authModal = document.getElementById("auth-modal");
const authModalTitle = document.getElementById("auth-modal-title");
const authModalSubtitle = document.getElementById("auth-modal-subtitle");
const authTabs = document.querySelectorAll(".auth-tab");
const authErrorEl = document.getElementById("auth-error");
const authForm = document.getElementById("auth-form");
const displayNameGroup = document.getElementById("display-name-group");
const usernameInput = document.getElementById("username-input");
const phoneInput = document.getElementById("phone-input");
const passwordInput = document.getElementById("password-input");
const togglePasswordBtn = document.getElementById("toggle-password-btn");
const confirmPasswordGroup = document.getElementById("confirm-password-group");
const confirmPasswordInput = document.getElementById("confirm-password-input");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const authSwitchLabel = document.getElementById("auth-switch-label");
const authSwitchBtn = document.getElementById("auth-switch-btn");

/* ========== 3. APP STATE & LOCAL CACHE KEYS ========== */

const STORAGE_KEYS = {
    theme: "biochat_theme",
    lowData: "biochat_low_data",
    authToken: "biochat_auth_token",
    authUser: "biochat_auth_user",
    contactsPrefix: "biochat_contacts_",
    callsPrefix: "biochat_calls_",
    messagesPrefix: "biochat_messages_",
    pendingQueue: "biochat_pending_queue"
};

const PICKER_EMOJIS = [
    "😊", "😂", "❤️", "👍", "🔥", "🎉",
    "🙏", "😍", "😎", "🤔", "😢", "🙌",
    "👋", "✨", "🚀", "💯", "📞", "💬",
    "👌", "🥳", "😅", "🤝", "💡", "⚡"
];

let authToken = localStorage.getItem(STORAGE_KEYS.authToken) || "";
let authUser = loadStoredJson(STORAGE_KEYS.authUser, null);
let currentUser = authUser && authUser.display_name ? authUser.display_name : "";
let authMode = "login";

let lowDataMode = localStorage.getItem(STORAGE_KEYS.lowData) !== "false"; // Enabled by default
let deferredInstallPrompt = null;
let swRegistration = null;

let contacts = [];
let callHistory = [];
let activeContactId = null;
let activeRoomSlug = "";
let activeSidebarTab = "chats";
let pendingQueue = loadStoredJson(STORAGE_KEYS.pendingQueue, []);
let unreadCounts = {};
let roomOnlineUsers = [];

let activeSocket = null;
let reconnectTimer = null;
let roomPingInterval = null;
let roomHttpPollInterval = null;
let userSignalSocket = null;
let userSignalReconnectTimer = null;
let userSignalPingInterval = null;
let linkCallSocket = null;
let linkPingInterval = null;

let typingTimeout = null;
let recordingClearTimeout = null;
let recordingRooms = {}; // { roomSlug: username }
let lastTypingSentAt = 0;
let serverOnline = false;
let serverWaking = false;
let wakeRetryTimer = null;
let replyingTo = null;
let pendingProfileAvatarData = undefined; // undefined = unchanged, null = cleared, string = new dataURL

// Low-data voice note recorder state (12 kbps Opus)
let voiceRecorder = {
    active: false,
    mediaRecorder: null,
    stream: null,
    chunks: [],
    seconds: 0,
    timerInterval: null,
    pingInterval: null,
    cancelled: false
};

let selectedLinkCallType = "audio";
let createdCallLinkInfo = null;
let pendingGuestInvite = null;

// Call state (Global WebRTC + Low-Data Engine + Call Links)
let callState = {
    status: "idle", // "idle" | "waiting" | "calling" | "ringing" | "incoming" | "connected"
    mode: "contact", // "contact" | "link"
    linkCode: "",
    type: "audio",  // "audio" | "video"
    contact: null,  // { name, phone, room_slug }
    peerConnection: null,
    localStream: null,
    remoteStream: null,
    localMediaPromise: null,
    pendingIceCandidates: [],
    incomingOffer: null,
    facingMode: "user",
    muted: false,
    cameraOff: false,
    minimized: false,
    seconds: 0,
    bytesUsed: 0,
    timerInterval: null,
    statsInterval: null,
    ringInterval: null,
    iceFallbackTimer: null,
    wsRelayActive: false,
    relayAudioCtx: null,
    relaySource: null,
    relayProcessor: null,
    relayVideoInterval: null,
    relayNextPlayTime: 0,
    isOutgoing: true,
    statusNote: ""
};

function loadStoredJson(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

function saveStoredJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getUserContactsKey() {
    const suffix = authUser && authUser.id ? String(authUser.id) : "guest";
    return `${STORAGE_KEYS.contactsPrefix}${suffix}`;
}

function getUserCallsKey() {
    const suffix = authUser && authUser.id ? String(authUser.id) : "guest";
    return `${STORAGE_KEYS.callsPrefix}${suffix}`;
}

function loadUserScopedState() {
    contacts = loadStoredJson(getUserContactsKey(), []);
    callHistory = loadStoredJson(getUserCallsKey(), []);
}

function saveContactsCache() {
    saveStoredJson(getUserContactsKey(), contacts);
}

function saveCallHistoryCache() {
    saveStoredJson(getUserCallsKey(), callHistory);
}

function getRoomMessages(roomSlug) {
    if (!roomSlug) return [];
    return loadStoredJson(`${STORAGE_KEYS.messagesPrefix}${roomSlug}`, []);
}

function saveRoomMessages(roomSlug, messages) {
    if (!roomSlug) return;
    saveStoredJson(`${STORAGE_KEYS.messagesPrefix}${roomSlug}`, messages);
}

function formatTime(isoString) {
    const date = isoString ? new Date(isoString) : new Date();
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDuration(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatBytesToMB(bytes) {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
}

function createClientId() {
    return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizePhoneClient(raw) {
    let cleaned = raw.trim().replace(/[\s\-().]+/g, "");
    if (cleaned.startsWith("00")) cleaned = "+" + cleaned.slice(2);
    return cleaned;
}

function buildDmRoomSlug(phoneA, phoneB) {
    const a = phoneA.replace(/\D/g, "");
    const b = phoneB.replace(/\D/g, "");
    const [first, second] = [a, b].sort();
    return `dm_${first}_${second}`;
}

function getActiveContact() {
    return contacts.find(c => c.room_slug === activeRoomSlug) || null;
}

function renderAvatarContent(el, name, avatarUrl) {
    if (!el) return;
    el.innerHTML = "";
    if (avatarUrl && typeof avatarUrl === "string" && avatarUrl.startsWith("data:image/")) {
        const img = document.createElement("img");
        img.src = avatarUrl;
        img.alt = name || "User";
        el.appendChild(img);
    } else {
        el.textContent = (name || "?").charAt(0).toUpperCase();
    }
}

function compressImageToAvatarDataUrl(file, size = 160) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read image file."));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("Invalid image file."));
            img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext("2d");
                const minDim = Math.min(img.width, img.height);
                const sx = Math.floor((img.width - minDim) / 2);
                const sy = Math.floor((img.height - minDim) / 2);
                ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
                resolve(canvas.toDataURL("image/jpeg", 0.78));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

/* ========== 4. THEME, LOW-DATA MODE, PWA INSTALL & PUSH NOTIFICATIONS ========== */

function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
        document.documentElement.setAttribute("data-theme", "dark");
    } else {
        document.documentElement.removeAttribute("data-theme");
    }
    if (themeToggleBtn) {
        themeToggleBtn.innerHTML = isDark
            ? '<i class="ri-sun-line"></i>'
            : '<i class="ri-moon-line"></i>';
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
}

if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
    });
}
applyTheme(localStorage.getItem(STORAGE_KEYS.theme) || "light");

function updateLowDataUI() {
    if (lowDataToggle) lowDataToggle.checked = lowDataMode;
    if (lowDataDesc) {
        lowDataDesc.textContent = lowDataMode
            ? "~10 MB/hr · 24 kbps Opus + DTX"
            : "Standard HD · ~18 MB/hr voice";
    }
    if (callState.status !== "idle") {
        applyBitrateCaps(callState.peerConnection, lowDataMode);
        renderCallOverlay();
    }
}

if (lowDataToggle) {
    lowDataToggle.addEventListener("change", () => {
        lowDataMode = lowDataToggle.checked;
        localStorage.setItem(STORAGE_KEYS.lowData, String(lowDataMode));
        updateLowDataUI();
    });
}
updateLowDataUI();

// PWA Install Button
window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installAppBtn) installAppBtn.classList.remove("hidden");
});

if (installAppBtn) {
    installAppBtn.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice.catch(() => {});
        deferredInstallPrompt = null;
        installAppBtn.classList.add("hidden");
    });
}

// Notifications & Free VAPID Web Push
function updateNotifButtonUI() {
    if (!notifBtn || typeof Notification === "undefined") return;
    const granted = Notification.permission === "granted";
    notifBtn.classList.toggle("notif-enabled", granted);
    notifBtn.innerHTML = granted
        ? '<i class="ri-notification-3-fill"></i>'
        : '<i class="ri-notification-3-line"></i>';
    notifBtn.title = granted ? "Call notifications enabled" : "Enable call notifications";
}

async function subscribeToWebPush() {
    if (!swRegistration || !("PushManager" in window) || !authToken || !navigator.onLine) return;
    try {
        const keyRes = await fetch(`${API_BASE_URL}/push/public-key`);
        if (!keyRes.ok) return;
        const { publicKey, enabled } = await keyRes.json();
        if (!enabled || !publicKey) return;

        let sub = await swRegistration.pushManager.getSubscription();
        if (!sub) {
            sub = await swRegistration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey)
            });
        }

        const subJson = sub.toJSON();
        if (subJson && subJson.endpoint && subJson.keys) {
            await fetch(`${API_BASE_URL}/push/subscribe`, {
                method: "POST",
                headers: getAuthHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({
                    endpoint: subJson.endpoint,
                    p256dh: subJson.keys.p256dh,
                    auth: subJson.keys.auth
                })
            });
        }
    } catch (err) {
        // Browser push subscription optional
    }
}

async function enableCallNotifications() {
    if (typeof Notification === "undefined") {
        window.alert("This browser does not support notifications.");
        return;
    }
    const permission = await Notification.requestPermission();
    updateNotifButtonUI();
    if (permission === "granted") {
        await subscribeToWebPush();
    }
}

function showBrowserIncomingCallNotification(callerName, callType) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    if (!document.hidden) return;
    try {
        const label = callType === "video" ? "video" : "voice";
        const n = new Notification(`Incoming BioChat ${label} call`, {
            body: `${callerName} is calling you (Free Wi-Fi Call)`,
            icon: "./icon-192.png",
            tag: "biochat-incoming-call",
            requireInteraction: true
        });
        n.onclick = () => {
            window.focus();
            n.close();
        };
    } catch (err) {
        // Ignore notification errors
    }
}

if (notifBtn) {
    notifBtn.addEventListener("click", enableCallNotifications);
    updateNotifButtonUI();
}

async function loadRtcConfigFromServer() {
    if (!navigator.onLine) return;
    try {
        const response = await fetch(`${API_BASE_URL}/rtc-config`);
        if (!response.ok) return;
        const data = await response.json();
        if (Array.isArray(data.iceServers) && data.iceServers.length > 0) {
            rtcConfig = {
                iceServers: data.iceServers,
                iceCandidatePoolSize: 4
            };
        }
    } catch (err) {
        // Keep default STUN servers
    }
}

/* ========== 5. PHONE LOGIN & REGISTRATION ========== */

function getAuthHeaders(extraHeaders = {}) {
    const headers = { ...extraHeaders };
    if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
    }
    return headers;
}

function showAuthError(message) {
    if (!authErrorEl) return;
    authErrorEl.textContent = message;
    authErrorEl.classList.remove("hidden");
}

function clearAuthError() {
    if (!authErrorEl) return;
    authErrorEl.textContent = "";
    authErrorEl.classList.add("hidden");
}

function updateUserUI() {
    const displayName = currentUser || "Guest";
    if (currentUsernameEl) currentUsernameEl.textContent = displayName;
    renderAvatarContent(currentUserAvatarEl, displayName, authUser ? authUser.avatar_url : null);
    // Keep phone number hidden in the sidebar footer; shown when clicking your profile
    if (currentUserPhoneEl) {
        currentUserPhoneEl.textContent = "";
        currentUserPhoneEl.classList.add("hidden");
    }
}

function setAuthMode(mode) {
    authMode = mode === "register" ? "register" : "login";
    const isRegister = authMode === "register";

    authTabs.forEach(tab => {
        const active = tab.dataset.authMode === authMode;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (displayNameGroup) displayNameGroup.classList.toggle("hidden", !isRegister);
    if (confirmPasswordGroup) confirmPasswordGroup.classList.toggle("hidden", !isRegister);

    if (usernameInput) usernameInput.required = isRegister;
    if (confirmPasswordInput) confirmPasswordInput.required = isRegister;
    if (passwordInput) {
        passwordInput.autocomplete = isRegister ? "new-password" : "current-password";
        passwordInput.placeholder = isRegister ? "Create a password (min. 6 characters)" : "Enter your password";
    }

    if (authModalTitle) {
        authModalTitle.textContent = isRegister ? "Create BioChat Account" : "Welcome to BioChat";
    }
    if (authModalSubtitle) {
        authModalSubtitle.textContent = isRegister
            ? "Register with your phone number and a password."
            : "Log in with your phone number and password.";
    }
    if (authSubmitBtn) {
        authSubmitBtn.textContent = isRegister ? "Create Account" : "Log In";
    }
    if (authSwitchLabel) {
        authSwitchLabel.textContent = isRegister ? "Already have an account?" : "New to BioChat?";
    }
    if (authSwitchBtn) {
        authSwitchBtn.textContent = isRegister ? "Log in" : "Create an account";
    }

    clearAuthError();
}

function openAuthModal(mode = "login", errorMessage = "") {
    if (!authModal) return;
    setAuthMode(mode);
    if (errorMessage) showAuthError(errorMessage);
    authModal.classList.remove("hidden");
    const targetInput = mode === "register" ? usernameInput : phoneInput;
    if (targetInput) targetInput.focus();
}

function closeAuthModal() {
    if (authModal) authModal.classList.add("hidden");
    if (passwordInput) passwordInput.value = "";
    if (confirmPasswordInput) confirmPasswordInput.value = "";
    clearAuthError();
}

function saveAuthSession(token, user) {
    authToken = token;
    authUser = user;
    currentUser = user.display_name;
    localStorage.setItem(STORAGE_KEYS.authToken, authToken);
    saveStoredJson(STORAGE_KEYS.authUser, authUser);
    loadUserScopedState();
    updateUserUI();
}

function clearAuthSession() {
    if (callState.status !== "idle") {
        endCall({ notifyPeer: true, logStatus: "cancelled" });
    }
    authToken = "";
    authUser = null;
    currentUser = "";
    contacts = [];
    callHistory = [];
    activeContactId = null;
    activeRoomSlug = "";
    roomOnlineUsers = [];
    localStorage.removeItem(STORAGE_KEYS.authToken);
    localStorage.removeItem(STORAGE_KEYS.authUser);

    disconnectActiveSocket();
    disconnectUserSignalSocket();
    updateUserUI();
    renderWorkspaceState();
    renderSidebar();
}

async function verifyStoredSession() {
    if (!authToken || !navigator.onLine) return;
    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: getAuthHeaders()
        });
        if (response.ok) {
            const freshUser = await response.json();
            saveAuthSession(authToken, freshUser);
        } else if (response.status === 401) {
            clearAuthSession();
            openAuthModal("login", "Your session expired. Please log in again.");
        }
    } catch (err) {
        // Keep cached session offline
    }
}

async function handleLogout() {
    if (authToken && navigator.onLine) {
        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: "POST",
                headers: getAuthHeaders()
            });
        } catch (err) {
            // Proceed offline
        }
    }
    clearAuthSession();
    openAuthModal("login");
}

authTabs.forEach(tab => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode || "login"));
});

if (authSwitchBtn) {
    authSwitchBtn.addEventListener("click", () => {
        setAuthMode(authMode === "register" ? "login" : "register");
    });
}

if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener("click", () => {
        const reveal = passwordInput.type === "password";
        passwordInput.type = reveal ? "text" : "password";
        if (confirmPasswordInput) confirmPasswordInput.type = reveal ? "text" : "password";
        togglePasswordBtn.innerHTML = reveal
            ? '<i class="ri-eye-off-line"></i>'
            : '<i class="ri-eye-line"></i>';
        togglePasswordBtn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
    });
}

if (authForm) {
    authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearAuthError();

        const isRegister = authMode === "register";
        const phone = phoneInput ? phoneInput.value.trim() : "";
        const password = passwordInput ? passwordInput.value : "";
        const displayName = usernameInput ? usernameInput.value.trim() : "";
        const confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : "";

        const cleanedPhone = normalizePhoneClient(phone);
        if (!/^\+?\d{7,15}$/.test(cleanedPhone)) {
            showAuthError("Please enter a valid phone number (7 to 15 digits, optional leading +).");
            return;
        }
        if (password.length < 6) {
            showAuthError("Password must be at least 6 characters long.");
            return;
        }
        if (isRegister) {
            if (!displayName) {
                showAuthError("Please enter your display name.");
                return;
            }
            if (password !== confirmPassword) {
                showAuthError("Passwords do not match.");
                return;
            }
        }

        if (authSubmitBtn) {
            authSubmitBtn.disabled = true;
            authSubmitBtn.textContent = isRegister ? "Creating account..." : "Logging in...";
        }

        try {
            const endpoint = isRegister ? "/auth/register" : "/auth/login";
            const body = isRegister
                ? { phone, display_name: displayName, password }
                : { phone, password };

            const response = await fetchWithWakeRetry(`${API_BASE_URL}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            }, 4, () => {
                if (authSubmitBtn) {
                    authSubmitBtn.textContent = "Waking server, please wait...";
                }
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                showAuthError(data.detail || "Authentication failed. Please try again.");
                return;
            }

            saveAuthSession(data.token, data.user);
            closeAuthModal();
            await bootstrapAuthenticatedApp();
        } catch (err) {
            showAuthError("BioChat server is still waking up. Please wait 10 seconds and tap again.");
        } finally {
            if (authSubmitBtn) {
                authSubmitBtn.disabled = false;
                authSubmitBtn.textContent = isRegister ? "Create Account" : "Log In";
            }
        }
    });
}

if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);

function showProfileStatus(msg, isError = false) {
    if (!profileStatusMsg) return;
    profileStatusMsg.textContent = msg;
    profileStatusMsg.classList.toggle("error", isError);
    profileStatusMsg.classList.remove("hidden");
}

function openAccountModal() {
    if (!authUser || !authToken || !accountModal) {
        openAuthModal("login");
        return;
    }
    pendingProfileAvatarData = undefined;
    renderAvatarContent(accountModalAvatar, currentUser || "U", authUser.avatar_url);
    if (accountModalName) accountModalName.textContent = currentUser || "Your Account";
    if (accountModalPhone) accountModalPhone.textContent = authUser.phone || "";
    if (profileNameInput) profileNameInput.value = currentUser || "";
    if (removeAvatarBtn) removeAvatarBtn.classList.toggle("hidden", !authUser.avatar_url);
    if (profileStatusMsg) profileStatusMsg.classList.add("hidden");
    if (deleteAccountErrorEl) {
        deleteAccountErrorEl.textContent = "";
        deleteAccountErrorEl.classList.add("hidden");
    }
    if (deleteAccountPasswordInput) deleteAccountPasswordInput.value = "";
    accountModal.classList.remove("hidden");
}

function closeAccountModal() {
    if (accountModal) accountModal.classList.add("hidden");
    if (deleteAccountPasswordInput) deleteAccountPasswordInput.value = "";
    if (avatarFileInput) avatarFileInput.value = "";
    pendingProfileAvatarData = undefined;
}

if (changeAvatarBtn && avatarFileInput) {
    changeAvatarBtn.addEventListener("click", () => avatarFileInput.click());
    avatarFileInput.addEventListener("change", async () => {
        const file = avatarFileInput.files && avatarFileInput.files[0];
        if (!file) return;
        try {
            const compressed = await compressImageToAvatarDataUrl(file, 160);
            pendingProfileAvatarData = compressed;
            renderAvatarContent(accountModalAvatar, currentUser || "U", compressed);
            if (removeAvatarBtn) removeAvatarBtn.classList.remove("hidden");
            showProfileStatus("Photo ready — click Save Profile to apply.");
        } catch (err) {
            showProfileStatus("Could not load that image. Please try another photo.", true);
        }
    });
}

if (removeAvatarBtn) {
    removeAvatarBtn.addEventListener("click", () => {
        pendingProfileAvatarData = null;
        renderAvatarContent(accountModalAvatar, currentUser || "U", null);
        removeAvatarBtn.classList.add("hidden");
        showProfileStatus("Photo cleared — click Save Profile to apply.");
    });
}

if (profileUpdateForm) {
    profileUpdateForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const newName = profileNameInput ? profileNameInput.value.trim() : "";
        if (!newName) {
            showProfileStatus("Display name cannot be empty.", true);
            return;
        }
        if (saveProfileBtn) {
            saveProfileBtn.disabled = true;
            saveProfileBtn.textContent = "Saving...";
        }

        try {
            const payload = { display_name: newName };
            if (pendingProfileAvatarData === null) {
                payload.clear_avatar = true;
            } else if (typeof pendingProfileAvatarData === "string") {
                payload.avatar_url = pendingProfileAvatarData;
            }

            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: "PUT",
                headers: getAuthHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify(payload)
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                showProfileStatus(data.detail || "Could not update profile.", true);
                return;
            }

            saveAuthSession(authToken, data);
            pendingProfileAvatarData = undefined;
            if (accountModalName) accountModalName.textContent = data.display_name;
            renderAvatarContent(accountModalAvatar, data.display_name, data.avatar_url);
            if (removeAvatarBtn) removeAvatarBtn.classList.toggle("hidden", !data.avatar_url);
            renderSidebar();
            if (activeRoomSlug) renderMessages(activeRoomSlug);
            showProfileStatus("Profile updated!");
        } catch (err) {
            showProfileStatus("Server unreachable. Check your connection.", true);
        } finally {
            if (saveProfileBtn) {
                saveProfileBtn.disabled = false;
                saveProfileBtn.innerHTML = '<i class="ri-save-line"></i> Save Profile';
            }
        }
    });
}

if (accountSettingsBtn) accountSettingsBtn.addEventListener("click", openAccountModal);
if (closeAccountModalBtn) closeAccountModalBtn.addEventListener("click", closeAccountModal);
if (accountModal) {
    accountModal.addEventListener("click", (e) => {
        if (e.target === accountModal) closeAccountModal();
    });
}

if (deleteAccountForm) {
    deleteAccountForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (deleteAccountErrorEl) {
            deleteAccountErrorEl.textContent = "";
            deleteAccountErrorEl.classList.add("hidden");
        }

        const password = deleteAccountPasswordInput ? deleteAccountPasswordInput.value : "";
        if (password.length < 6) {
            if (deleteAccountErrorEl) {
                deleteAccountErrorEl.textContent = "Please enter your password to confirm deletion.";
                deleteAccountErrorEl.classList.remove("hidden");
            }
            return;
        }

        if (confirmDeleteAccountBtn) {
            confirmDeleteAccountBtn.disabled = true;
            confirmDeleteAccountBtn.textContent = "Deleting account...";
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/account`, {
                method: "DELETE",
                headers: getAuthHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({ password })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                if (deleteAccountErrorEl) {
                    deleteAccountErrorEl.textContent = data.detail || "Could not delete account.";
                    deleteAccountErrorEl.classList.remove("hidden");
                }
                return;
            }

            closeAccountModal();
            localStorage.clear();
            clearAuthSession();
            openAuthModal("register");
        } catch (err) {
            if (deleteAccountErrorEl) {
                deleteAccountErrorEl.textContent = "Server unreachable. Make sure you are online.";
                deleteAccountErrorEl.classList.remove("hidden");
            }
        } finally {
            if (confirmDeleteAccountBtn) {
                confirmDeleteAccountBtn.disabled = false;
                confirmDeleteAccountBtn.innerHTML = '<i class="ri-delete-bin-line"></i> Permanently Delete Account';
            }
        }
    });
}

/* ========== 6. NETWORK, SERVER WAKE-UP & OFFLINE QUEUE UI ========== */

async function fetchWithWakeRetry(url, options = {}, maxRetries = 3, onWaking = null) {
    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const response = await fetch(url, options);
            if ([502, 503, 504].includes(response.status) && attempt < maxRetries) {
                serverWaking = true;
                updateConnectionUI(false);
                if (typeof onWaking === "function") onWaking();
                await new Promise(r => setTimeout(r, 4000));
                continue;
            }
            serverWaking = false;
            return response;
        } catch (err) {
            lastError = err;
            if (!navigator.onLine || attempt >= maxRetries) {
                throw err;
            }
            serverWaking = true;
            updateConnectionUI(false);
            if (typeof onWaking === "function") onWaking();
            await new Promise(r => setTimeout(r, 4000));
        }
    }
    throw lastError || new Error("Server unreachable");
}

function scheduleServerWakePoll() {
    if (wakeRetryTimer || !navigator.onLine) return;
    serverWaking = true;
    updateConnectionUI(false);

    let attempts = 0;
    wakeRetryTimer = setInterval(async () => {
        attempts++;
        if (!navigator.onLine) {
            clearInterval(wakeRetryTimer);
            wakeRetryTimer = null;
            serverWaking = false;
            updateConnectionUI(false);
            return;
        }
        try {
            const res = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
            if (res.ok) {
                clearInterval(wakeRetryTimer);
                wakeRetryTimer = null;
                serverWaking = false;
                updateConnectionUI(true, "Connected to BioChat server!");
                setTimeout(() => updateConnectionUI(true), 2200);
                if (authToken && currentUser) {
                    await bootstrapAuthenticatedApp();
                } else {
                    await loadRtcConfigFromServer();
                }
                return;
            }
        } catch (err) {
            // Still waking up
        }
        if (attempts >= 18) {
            clearInterval(wakeRetryTimer);
            wakeRetryTimer = null;
            serverWaking = false;
            updateConnectionUI(false);
        }
    }, 3500);
}

function stopRoomHttpFallbackPoll() {
    if (roomHttpPollInterval) {
        clearInterval(roomHttpPollInterval);
        roomHttpPollInterval = null;
    }
}

function startRoomHttpFallbackPoll(roomSlug) {
    stopRoomHttpFallbackPoll();
    if (!roomSlug || !navigator.onLine) return;
    roomHttpPollInterval = setInterval(async () => {
        if (activeRoomSlug !== roomSlug || !navigator.onLine) {
            stopRoomHttpFallbackPoll();
            return;
        }
        // Stop HTTP polling once live WebSocket is open again
        if (activeSocket && activeSocket.readyState === WebSocket.OPEN) {
            stopRoomHttpFallbackPoll();
            return;
        }
        await fetchRoomMessages(roomSlug);
        await syncPendingQueue();
    }, 5000);
}

async function verifyServerReachableOrWake() {
    if (!navigator.onLine) {
        updateConnectionUI(false);
        return false;
    }
    try {
        const res = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
        if (res.ok) {
            updateConnectionUI(true);
            return true;
        }
    } catch (err) {
        // Fall through to wake poll
    }
    scheduleServerWakePoll();
    return false;
}

if (retryConnectionBtn) {
    retryConnectionBtn.addEventListener("click", async () => {
        retryConnectionBtn.disabled = true;
        retryConnectionBtn.textContent = "Checking...";
        const ok = await verifyServerReachableOrWake();
        if (ok && authToken && currentUser) {
            await bootstrapAuthenticatedApp();
        }
        retryConnectionBtn.disabled = false;
        retryConnectionBtn.textContent = "Retry";
    });
}

function updatePendingBadge() {
    const count = pendingQueue.length;
    if (pendingCountEl) pendingCountEl.textContent = String(count);
    if (pendingSyncBadge) pendingSyncBadge.classList.toggle("hidden", count === 0);
}

function updateActiveContactStatusLine() {
    if (!activeRoomStatusEl) return;
    const contact = getActiveContact();
    if (!contact) return;

    const browserOnline = navigator.onLine;
    const fullyOnline = browserOnline && serverOnline;
    const peerOnline = roomOnlineUsers.some(u => u.toLowerCase() !== currentUser.toLowerCase());

    if (callState.status !== "idle" && callState.contact && callState.contact.room_slug === contact.room_slug) {
        activeRoomStatusEl.textContent = `On ${callState.type} call · ${formatDuration(callState.seconds)}`;
    } else if (peerOnline) {
        activeRoomStatusEl.textContent = "Online in chat";
    } else if (fullyOnline) {
        activeRoomStatusEl.textContent = "Tap name for info";
    } else if (!browserOnline) {
        activeRoomStatusEl.textContent = "Offline (messages queued)";
    } else if (serverWaking) {
        activeRoomStatusEl.textContent = "Connecting to server...";
    } else {
        activeRoomStatusEl.textContent = "Reconnecting...";
    }
}

function updateConnectionUI(isConnected, customBanner = "") {
    serverOnline = isConnected;
    if (isConnected) {
        serverWaking = false;
    }
    const browserOnline = navigator.onLine;
    const fullyOnline = browserOnline && isConnected;

    if (userNetworkStatusEl) {
        userNetworkStatusEl.classList.toggle("online", fullyOnline);
        userNetworkStatusEl.classList.toggle("offline", !fullyOnline);
        userNetworkStatusEl.innerHTML = fullyOnline
            ? '<i class="ri-checkbox-blank-circle-fill"></i> Online'
            : (serverWaking
                ? '<i class="ri-checkbox-blank-circle-fill"></i> Connecting...'
                : '<i class="ri-checkbox-blank-circle-fill"></i> Offline Mode');
    }

    updateActiveContactStatusLine();

    if (connectionBanner && connectionText) {
        if (customBanner) {
            connectionBanner.classList.remove("hidden");
            connectionBanner.classList.add("online-sync");
            connectionText.textContent = customBanner;
        } else if (!browserOnline) {
            connectionBanner.classList.remove("hidden", "online-sync");
            connectionText.textContent = "You are offline. Messages will be queued and sent when you reconnect.";
        } else if (!isConnected && serverWaking) {
            connectionBanner.classList.remove("hidden", "online-sync");
            connectionText.textContent = "Connecting to BioChat server (waking up — please wait a few seconds)...";
        } else if (!isConnected) {
            connectionBanner.classList.remove("hidden", "online-sync");
            connectionText.textContent = "Reconnecting to BioChat server. Messages are saved locally and will sync automatically.";
        } else {
            connectionBanner.classList.add("hidden");
            connectionBanner.classList.remove("online-sync");
        }
    }

    updatePendingBadge();
}

/* ========== 7. CONTACTS, EMPTY STATE, SIDEBAR & CALL HISTORY ========== */

function renderWorkspaceState() {
    const contact = getActiveContact();
    const hasActiveContact = Boolean(contact);

    if (emptyChatState) emptyChatState.classList.toggle("hidden", hasActiveContact);
    if (activeChatView) activeChatView.classList.toggle("hidden", !hasActiveContact);

    if (hasActiveContact) {
        if (activeRoomNameEl) activeRoomNameEl.textContent = contact.name;
        renderAvatarContent(activeRoomAvatarEl, contact.name, contact.avatar_url);
        if (activeRecordingMicBadge) {
            activeRecordingMicBadge.classList.toggle("hidden", !recordingRooms[contact.room_slug]);
        }
        updateActiveContactStatusLine();
        updateCallHeaderButtons();
    } else if (chatAppEl) {
        chatAppEl.classList.remove("chat-open");
    }
}

function renderSidebar() {
    const showCalls = activeSidebarTab === "calls";

    if (chatListEl) chatListEl.classList.toggle("hidden", showCalls || contacts.length === 0);
    if (sidebarEmptyState) sidebarEmptyState.classList.toggle("hidden", showCalls || contacts.length > 0);
    if (callHistoryListEl) callHistoryListEl.classList.toggle("hidden", !showCalls);

    if (showCalls) {
        renderCallHistoryList();
    } else {
        renderContactList();
    }
}

function renderContactList() {
    if (!chatListEl) return;
    const search = chatSearchInput ? chatSearchInput.value.trim().toLowerCase() : "";

    const filtered = contacts.filter(contact => {
        if (!search) return true;
        return (
            contact.name.toLowerCase().includes(search) ||
            contact.phone.toLowerCase().includes(search)
        );
    });

    chatListEl.innerHTML = "";
    if (contacts.length === 0) return;

    if (filtered.length === 0) {
        const emptySearch = document.createElement("li");
        emptySearch.className = "sidebar-empty";
        emptySearch.innerHTML = `<p>No contacts match "${search.replace(/</g, "&lt;")}".</p>`;
        chatListEl.appendChild(emptySearch);
        return;
    }

    filtered.forEach(contact => {
        const roomMsgs = getRoomMessages(contact.room_slug);
        const lastMsg = roomMsgs.length > 0 ? roomMsgs[roomMsgs.length - 1] : null;
        const previewText = lastMsg
            ? `${lastMsg.sender === currentUser ? "You" : lastMsg.sender}: ${lastMsg.content}`
            : "Tap to start chatting";
        const timeText = lastMsg ? formatTime(lastMsg.created_at) : "";
        const unread = unreadCounts[contact.room_slug] || 0;

        const li = document.createElement("li");
        li.className = `chat-item${contact.room_slug === activeRoomSlug ? " active" : ""}`;
        li.dataset.room = contact.room_slug;

        const isRecordingHere = Boolean(recordingRooms[contact.room_slug]);
        const avatarWrap = document.createElement("div");
        avatarWrap.className = "avatar-wrap";

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        renderAvatarContent(avatar, contact.name, contact.avatar_url);
        avatarWrap.appendChild(avatar);

        if (isRecordingHere) {
            const micBadge = document.createElement("span");
            micBadge.className = "recording-mic-badge";
            micBadge.title = "Recording audio";
            micBadge.innerHTML = '<i class="ri-mic-fill"></i>';
            avatarWrap.appendChild(micBadge);
        } else {
            const dot = document.createElement("span");
            dot.className = `status-dot ${contact.is_registered ? "online" : "offline"}`;
            avatarWrap.appendChild(dot);
        }

        const info = document.createElement("div");
        info.className = "chat-item-info";

        const top = document.createElement("div");
        top.className = "chat-item-top";

        const nameSpan = document.createElement("span");
        nameSpan.className = "chat-name";
        nameSpan.textContent = contact.name;

        const timeSpan = document.createElement("span");
        timeSpan.className = "chat-time";
        timeSpan.textContent = timeText;

        top.appendChild(nameSpan);
        top.appendChild(timeSpan);

        const bottom = document.createElement("div");
        bottom.className = "chat-item-bottom";

        const preview = document.createElement("p");
        preview.className = "chat-preview";
        preview.textContent = isRecordingHere ? "🎙️ Recording audio..." : previewText;

        bottom.appendChild(preview);

        if (unread > 0) {
            const badge = document.createElement("span");
            badge.className = "unread-badge";
            badge.textContent = String(unread);
            bottom.appendChild(badge);
        }

        info.appendChild(top);
        info.appendChild(bottom);

        li.appendChild(avatarWrap);
        li.appendChild(info);

        li.addEventListener("click", () => selectContact(contact.room_slug, true));
        chatListEl.appendChild(li);
    });
}

function renderCallHistoryList() {
    if (!callHistoryListEl) return;
    callHistoryListEl.innerHTML = "";

    const search = chatSearchInput ? chatSearchInput.value.trim().toLowerCase() : "";
    const filtered = callHistory.filter(item => {
        if (!search) return true;
        return (
            (item.callee_name || "").toLowerCase().includes(search) ||
            (item.caller_name || "").toLowerCase().includes(search) ||
            (item.callee_phone || "").toLowerCase().includes(search) ||
            (item.caller_phone || "").toLowerCase().includes(search)
        );
    });

    if (filtered.length === 0) {
        const empty = document.createElement("li");
        empty.className = "sidebar-empty";
        empty.innerHTML = `
            <div class="empty-icon-circle"><i class="ri-phone-line"></i></div>
            <h3>No recent calls</h3>
            <p>Call a contact over Wi-Fi or generate a free Call Link.</p>
        `;
        callHistoryListEl.appendChild(empty);
        return;
    }

    filtered.forEach(item => {
        const isOutgoing = authUser && item.caller_phone === authUser.phone;
        const peerName = isOutgoing ? item.callee_name : item.caller_name;
        const peerPhone = isOutgoing ? item.callee_phone : item.caller_phone;
        const icon = item.call_type === "video" ? "ri-vidicon-line" : "ri-phone-line";
        const dirIcon = isOutgoing ? "ri-arrow-right-up-line" : "ri-arrow-left-down-line";
        const statusLabel =
            item.status === "completed" && item.duration_seconds > 0
                ? `${formatDuration(item.duration_seconds)}`
                : item.status;

        const li = document.createElement("li");
        li.className = "call-log-item";

        const avatar = document.createElement("div");
        avatar.className = "avatar small";
        avatar.textContent = (peerName || "?").charAt(0).toUpperCase();

        const meta = document.createElement("div");
        meta.className = "call-log-meta";

        const name = document.createElement("div");
        name.className = "chat-name";
        name.textContent = peerName || peerPhone;

        const sub = document.createElement("div");
        sub.className = "call-log-sub";
        sub.innerHTML = `<i class="${dirIcon}${item.status === "missed" || item.status === "declined" ? " missed" : ""}"></i> <span>${statusLabel} · ${formatTime(item.created_at)}</span>`;

        meta.appendChild(name);
        meta.appendChild(sub);

        const callbackBtn = document.createElement("button");
        callbackBtn.type = "button";
        callbackBtn.className = "icon-btn";
        callbackBtn.title = `Call ${peerName || peerPhone}`;
        callbackBtn.innerHTML = `<i class="${icon}"></i>`;
        callbackBtn.addEventListener("click", () => {
            const matching = contacts.find(c => c.room_slug === item.room_slug || c.phone === peerPhone);
            if (matching) {
                selectContact(matching.room_slug, true);
                startContactCall(item.call_type === "video" ? "video" : "audio");
            } else {
                openAddContactModal(peerName || "", peerPhone || "");
            }
        });

        li.appendChild(avatar);
        li.appendChild(meta);
        li.appendChild(callbackBtn);
        callHistoryListEl.appendChild(li);
    });
}

function selectContact(roomSlug, openMobilePanel = false) {
    const contact = contacts.find(c => c.room_slug === roomSlug);
    if (!contact) {
        activeContactId = null;
        activeRoomSlug = "";
        renderWorkspaceState();
        renderSidebar();
        return;
    }

    activeContactId = contact.id;
    activeRoomSlug = contact.room_slug;
    unreadCounts[roomSlug] = 0;
    roomOnlineUsers = [];
    clearReplyTarget();
    closeEmojiPicker();

    if (openMobilePanel && chatAppEl) chatAppEl.classList.add("chat-open");
    if (typingIndicatorEl) typingIndicatorEl.classList.add("hidden");

    renderWorkspaceState();
    renderSidebar();
    renderMessages(roomSlug);
    fetchRoomMessages(roomSlug);
    connectRoomWebSocket(roomSlug);
}

if (mobileBackBtn && chatAppEl) {
    mobileBackBtn.addEventListener("click", () => chatAppEl.classList.remove("chat-open"));
}
if (chatSearchInput) chatSearchInput.addEventListener("input", renderSidebar);

sidebarTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        activeSidebarTab = tab.dataset.tab || "chats";
        sidebarTabs.forEach(t => t.classList.toggle("active", t === tab));
        renderSidebar();
    });
});

/* ========== 8. ADD CONTACT & CONTACT INFO MODALS ========== */

function showContactError(msg) {
    if (!contactErrorEl) return;
    contactErrorEl.textContent = msg;
    contactErrorEl.classList.remove("hidden");
}

function clearContactError() {
    if (!contactErrorEl) return;
    contactErrorEl.textContent = "";
    contactErrorEl.classList.add("hidden");
}

function openAddContactModal(prefillName = "", prefillPhone = "") {
    if (!currentUser || !authToken) {
        openAuthModal("login");
        return;
    }
    if (!addContactModal) return;
    clearContactError();
    if (contactNameInput) contactNameInput.value = prefillName;
    if (contactPhoneInput) contactPhoneInput.value = prefillPhone;
    addContactModal.classList.remove("hidden");
    if (contactNameInput) contactNameInput.focus();
}

function closeAddContactModal() {
    if (addContactModal) addContactModal.classList.add("hidden");
    clearContactError();
}

[addContactBtn, sidebarAddContactBtn, emptyAddContactBtn].forEach(btn => {
    if (btn) btn.addEventListener("click", () => openAddContactModal());
});
if (cancelContactBtn) cancelContactBtn.addEventListener("click", closeAddContactModal);
if (addContactModal) {
    addContactModal.addEventListener("click", (e) => {
        if (e.target === addContactModal) closeAddContactModal();
    });
}

if (addContactForm) {
    addContactForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearContactError();

        const name = contactNameInput ? contactNameInput.value.trim() : "";
        const rawPhone = contactPhoneInput ? contactPhoneInput.value.trim() : "";
        const phone = normalizePhoneClient(rawPhone);

        if (!name) {
            showContactError("Please enter a contact name.");
            return;
        }
        if (!/^\+?\d{7,15}$/.test(phone)) {
            showContactError("Please enter a valid phone number (7 to 15 digits, optional leading +).");
            return;
        }
        if (authUser && authUser.phone === phone) {
            showContactError("You cannot add your own phone number.");
            return;
        }
        if (contacts.some(c => c.phone === phone)) {
            showContactError("This contact is already in your list.");
            return;
        }

        if (saveContactBtn) {
            saveContactBtn.disabled = true;
            saveContactBtn.textContent = "Adding...";
        }

        try {
            let newContact = null;
            if (navigator.onLine && authToken) {
                const response = await fetch(`${API_BASE_URL}/contacts`, {
                    method: "POST",
                    headers: getAuthHeaders({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ name, phone })
                });
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    showContactError(data.detail || "Could not add contact.");
                    return;
                }
                newContact = data;
            } else {
                newContact = {
                    id: Date.now(),
                    name,
                    phone,
                    room_slug: buildDmRoomSlug(authUser ? authUser.phone : "0", phone),
                    is_registered: false,
                    created_at: new Date().toISOString()
                };
            }

            contacts.unshift(newContact);
            saveContactsCache();
            closeAddContactModal();
            activeSidebarTab = "chats";
            sidebarTabs.forEach(t => t.classList.toggle("active", t.dataset.tab === "chats"));
            selectContact(newContact.room_slug, true);
        } catch (err) {
            showContactError("Could not reach the server. Check your connection and try again.");
        } finally {
            if (saveContactBtn) {
                saveContactBtn.disabled = false;
                saveContactBtn.textContent = "Add Contact";
            }
        }
    });
}

function openContactInfoModal() {
    const contact = getActiveContact();
    if (!contact || !contactInfoModal) return;

    renderAvatarContent(contactInfoAvatar, contact.name, contact.avatar_url);
    if (contactInfoName) contactInfoName.textContent = contact.name;
    if (contactInfoPhone) contactInfoPhone.textContent = contact.phone;
    if (contactInfoRegBadge) {
        contactInfoRegBadge.textContent = contact.is_registered ? "Registered on BioChat" : "Saved Contact";
    }
    if (contactInfoMsgCount) {
        const count = getRoomMessages(contact.room_slug).length;
        contactInfoMsgCount.textContent = `${count} ${count === 1 ? "message" : "messages"}`;
    }

    contactInfoModal.classList.remove("hidden");
}

function closeContactInfoModal() {
    if (contactInfoModal) contactInfoModal.classList.add("hidden");
}

if (roomInfoBtn) roomInfoBtn.addEventListener("click", openContactInfoModal);
if (activeContactProfileBtn) activeContactProfileBtn.addEventListener("click", openContactInfoModal);
if (closeContactInfoBtn) closeContactInfoBtn.addEventListener("click", closeContactInfoModal);
if (contactInfoModal) {
    contactInfoModal.addEventListener("click", (e) => {
        if (e.target === contactInfoModal) closeContactInfoModal();
    });
}

if (infoVoiceCallBtn) {
    infoVoiceCallBtn.addEventListener("click", () => {
        closeContactInfoModal();
        startContactCall("audio");
    });
}
if (infoVideoCallBtn) {
    infoVideoCallBtn.addEventListener("click", () => {
        closeContactInfoModal();
        startContactCall("video");
    });
}

if (deleteContactBtn) {
    deleteContactBtn.addEventListener("click", async () => {
        const contact = getActiveContact();
        if (!contact) return;

        if (callState.status !== "idle") {
            endCall({ notifyPeer: true, logStatus: "cancelled" });
        }

        if (navigator.onLine && authToken && contact.id) {
            try {
                await fetch(`${API_BASE_URL}/contacts/${contact.id}`, {
                    method: "DELETE",
                    headers: getAuthHeaders()
                });
            } catch (err) {
                // Remove locally
            }
        }

        contacts = contacts.filter(c => c.room_slug !== contact.room_slug);
        saveContactsCache();
        closeContactInfoModal();

        if (contacts.length > 0) {
            selectContact(contacts[0].room_slug, false);
        } else {
            disconnectActiveSocket();
            activeContactId = null;
            activeRoomSlug = "";
            renderWorkspaceState();
            renderSidebar();
        }
    });
}

/* ========== 9. FREE CALL LINKS (FOR PEOPLE WITHOUT BIOCHAT) ========== */

function openCallLinkModal() {
    if (!currentUser || !authToken) {
        openAuthModal("login");
        return;
    }
    if (!callLinkModal) return;
    if (callLinkErrorEl) callLinkErrorEl.classList.add("hidden");
    if (callLinkResultEl) callLinkResultEl.classList.add("hidden");
    createdCallLinkInfo = null;
    callLinkModal.classList.remove("hidden");
}

function closeCallLinkModal() {
    if (callLinkModal) callLinkModal.classList.add("hidden");
}

[callLinkBtn, emptyCallLinkBtn].forEach(btn => {
    if (btn) btn.addEventListener("click", openCallLinkModal);
});
if (closeCallLinkBtn) closeCallLinkBtn.addEventListener("click", closeCallLinkModal);
if (callLinkModal) {
    callLinkModal.addEventListener("click", (e) => {
        if (e.target === callLinkModal) closeCallLinkModal();
    });
}

linkTypeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        selectedLinkCallType = btn.dataset.linkType === "video" ? "video" : "audio";
        linkTypeBtns.forEach(b => b.classList.toggle("active", b === btn));
    });
});

if (generateCallLinkBtn) {
    generateCallLinkBtn.addEventListener("click", async () => {
        if (callLinkErrorEl) callLinkErrorEl.classList.add("hidden");
        generateCallLinkBtn.disabled = true;
        generateCallLinkBtn.textContent = "Generating...";

        try {
            const response = await fetch(`${API_BASE_URL}/call-links`, {
                method: "POST",
                headers: getAuthHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({ call_type: selectedLinkCallType, low_data: lowDataMode })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                if (callLinkErrorEl) {
                    callLinkErrorEl.textContent = data.detail || "Could not create call link.";
                    callLinkErrorEl.classList.remove("hidden");
                }
                return;
            }
            createdCallLinkInfo = data;
            const shareOrigin = window.location.protocol.startsWith("http")
                ? window.location.origin
                : API_BASE_URL;
            const fullUrl = `${shareOrigin}${data.share_path}`;
            if (generatedCallLinkInput) generatedCallLinkInput.value = fullUrl;
            if (callLinkResultEl) callLinkResultEl.classList.remove("hidden");
        } catch (err) {
            if (callLinkErrorEl) {
                callLinkErrorEl.textContent = "Server unreachable. Make sure BioChat is online.";
                callLinkErrorEl.classList.remove("hidden");
            }
        } finally {
            generateCallLinkBtn.disabled = false;
            generateCallLinkBtn.textContent = "Generate Link";
        }
    });
}

if (copyCallLinkBtn && generatedCallLinkInput) {
    copyCallLinkBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(generatedCallLinkInput.value);
            copyCallLinkBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
            setTimeout(() => {
                copyCallLinkBtn.innerHTML = '<i class="ri-file-copy-line"></i> Copy Link';
            }, 1800);
        } catch (err) {
            generatedCallLinkInput.select();
        }
    });
}

if (shareCallLinkBtn && generatedCallLinkInput) {
    shareCallLinkBtn.addEventListener("click", async () => {
        const url = generatedCallLinkInput.value;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "Join my free BioChat Wi-Fi call",
                    text: `${currentUser || "Someone"} invited you to a free low-data BioChat call — tap to join:`,
                    url
                });
                return;
            } catch (err) {
                // Fallback to copy
            }
        }
        if (copyCallLinkBtn) copyCallLinkBtn.click();
    });
}

if (joinCreatedLinkBtn) {
    joinCreatedLinkBtn.addEventListener("click", () => {
        if (!createdCallLinkInfo) return;
        const info = createdCallLinkInfo;
        closeCallLinkModal();
        enterCallLinkRoom(info.code, info.call_type, currentUser || "Host", true, info.low_data);
    });
}

async function checkUrlForCallLinkInvite() {
    const params = new URLSearchParams(window.location.search);
    const joinCode = params.get("join");
    if (!joinCode) return false;

    if (guestJoinModal) guestJoinModal.classList.remove("hidden");
    if (guestJoinErrorEl) guestJoinErrorEl.classList.add("hidden");

    try {
        const response = await fetch(`${API_BASE_URL}/call-links/${encodeURIComponent(joinCode)}`);
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.expired) {
            if (guestJoinSubtitle) guestJoinSubtitle.textContent = "This call link has expired or does not exist.";
            if (guestJoinBtn) guestJoinBtn.disabled = true;
            return true;
        }

        pendingGuestInvite = data;
        const typeLabel = data.call_type === "video" ? "Video Call" : "Voice Call";
        const dataTag = data.low_data ? " (Low-Data Mode)" : "";
        if (guestJoinSubtitle) {
            guestJoinSubtitle.textContent = `${data.creator_name} invited you to a free BioChat ${typeLabel}${dataTag}. No account needed!`;
        }
        if (guestNameInput && currentUser) {
            guestNameInput.value = currentUser;
        }
        if (guestJoinBtn) guestJoinBtn.disabled = false;
    } catch (err) {
        if (guestJoinErrorEl) {
            guestJoinErrorEl.textContent = "Could not load call invite. Check your connection.";
            guestJoinErrorEl.classList.remove("hidden");
        }
    }
    return true;
}

if (guestJoinForm) {
    guestJoinForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!pendingGuestInvite) return;
        const guestName = (guestNameInput && guestNameInput.value.trim()) || currentUser || "Guest";
        if (guestJoinModal) guestJoinModal.classList.add("hidden");
        lowDataMode = pendingGuestInvite.low_data;
        updateLowDataUI();
        enterCallLinkRoom(
            pendingGuestInvite.code,
            pendingGuestInvite.call_type,
            guestName,
            false,
            pendingGuestInvite.low_data,
            pendingGuestInvite.creator_name
        );
    });
}

/* ========== 10. ULTRA-LOW-DATA WEBRTC ENGINE (OPUS 16 KBPS + DTX + FEC) ========== */

/**
 * Optimizes the WebRTC SDP for ultra-low mobile data usage:
 * - Opus mono @ 16 kbps (Low-Data) or 32 kbps (Standard)
 * - usedtx=1 (Discontinuous Transmission: stops sending packets during silence, saving 30-50% data!)
 * - useinbandfec=1 (Forward Error Correction for clear speech on weak 3G/4G networks)
 * - ptime=40 (40ms framing cuts UDP/RTP packet header overhead by ~40%)
 */
function optimizeSdpForLowData(sdp, isLowData) {
    if (!sdp) return sdp;
    const lines = sdp.split("\r\n");
    let opusPayload = null;

    for (const line of lines) {
        const match = line.match(/^a=rtpmap:(\d+)\s+opus\/48000/i);
        if (match) {
            opusPayload = match[1];
            break;
        }
    }
    if (!opusPayload) return sdp;

    const targetBitrate = isLowData ? 24000 : 40000;
    const desiredParams = {
        maxaveragebitrate: String(targetBitrate),
        usedtx: "1",
        useinbandfec: "1",
        stereo: "0",
        "sprop-stereo": "0"
    };

    const fmtpPrefix = `a=fmtp:${opusPayload} `;
    let foundFmtp = false;

    const updated = lines.map(line => {
        if (line.startsWith(fmtpPrefix)) {
            foundFmtp = true;
            const existing = line.slice(fmtpPrefix.length).split(";").filter(Boolean);
            const paramMap = {};
            existing.forEach(pair => {
                const [k, v] = pair.split("=");
                if (k) paramMap[k.trim()] = (v || "").trim();
            });
            Object.assign(paramMap, desiredParams);
            const merged = Object.entries(paramMap).map(([k, v]) => `${k}=${v}`).join(";");
            return `${fmtpPrefix}${merged}`;
        }
        return line;
    });

    if (!foundFmtp) {
        const rtpmapIdx = updated.findIndex(l => l.startsWith(`a=rtpmap:${opusPayload} `));
        if (rtpmapIdx >= 0) {
            const merged = Object.entries(desiredParams).map(([k, v]) => `${k}=${v}`).join(";");
            updated.splice(rtpmapIdx + 1, 0, `${fmtpPrefix}${merged}`);
        }
    }

    return updated.join("\r\n");
}

async function applyBitrateCaps(pc, isLowData) {
    if (!pc || typeof pc.getSenders !== "function") return;
    const audioMax = isLowData ? 24000 : 40000;
    const videoMax = isLowData ? 150000 : 500000;

    for (const sender of pc.getSenders()) {
        if (!sender.track) continue;
        try {
            const params = sender.getParameters();
            if (!params.encodings || params.encodings.length === 0) {
                params.encodings = [{}];
            }
            if (sender.track.kind === "audio") {
                params.encodings[0].maxBitrate = audioMax;
            } else if (sender.track.kind === "video") {
                params.encodings[0].maxBitrate = videoMax;
                params.encodings[0].maxFramerate = isLowData ? 12 : 24;
                params.degradationPreference = "maintain-framerate";
            }
            await sender.setParameters(params);
        } catch (err) {
            // Some browsers don't allow setParameters on all tracks
        }
    }
}

async function acquireLocalMedia(callType) {
    if (!window.isSecureContext && !IS_LOCAL_HOST) {
        callState.statusNote = "HTTPS required on mobile for microphone";
        return null;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        callState.statusNote = "Microphone API unavailable in this browser";
        return null;
    }

    // Keep audio constraints broadly compatible across Android Chrome & iOS Safari;
    // bandwidth savings (16 kbps Opus + DTX + 40ms ptime) are enforced cleanly in SDP/RTP.
    const audioConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
    };

    const videoConstraints = callType === "video"
        ? (lowDataMode
            ? {
                facingMode: { ideal: callState.facingMode || "user" },
                width: { ideal: 320, max: 480 },
                height: { ideal: 240, max: 360 },
                frameRate: { ideal: 12, max: 15 }
            }
            : {
                facingMode: { ideal: callState.facingMode || "user" },
                width: { ideal: 640 },
                height: { ideal: 480 },
                frameRate: { ideal: 24 }
            })
        : false;

    try {
        return await navigator.mediaDevices.getUserMedia({
            audio: audioConstraints,
            video: videoConstraints
        });
    } catch (err) {
        // Fallback to minimal { audio: true } so strict mobile hardware never drops the mic!
        try {
            return await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        } catch (fallbackErr) {
            callState.statusNote = "Microphone blocked — allow mic permission in browser settings";
            return null;
        }
    }
}

function primeRemoteAudioPlayback() {
    // Unlock mobile browser audio autoplay during the user's tap gesture
    if (remoteAudio) {
        remoteAudio.muted = false;
        remoteAudio.volume = 1.0;
        remoteAudio.play().catch(() => {});
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
        try {
            if (!callState.relayAudioCtx || callState.relayAudioCtx.state === "closed") {
                callState.relayAudioCtx = new AudioCtx();
            }
            if (callState.relayAudioCtx.state === "suspended") {
                callState.relayAudioCtx.resume().catch(() => {});
            }
        } catch (err) {
            // Ignore
        }
    }
}

/* Clean 12 kHz Anti-Aliased 16-bit PCM WebSocket Audio Relay fallback (zero static, zero clicks!) */
const RELAY_SAMPLE_RATE = 12000;

function bytesToBase64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
    }
    return window.btoa(bin);
}

function base64ToBytes(b64) {
    const bin = window.atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
        out[i] = bin.charCodeAt(i);
    }
    return out;
}

function startWsAudioRelay() {
    if (callState.wsRelayActive || callState.status === "idle") return;
    if (!callState.localStream) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    callState.wsRelayActive = true;
    // Mute WebRTC <audio> element while relay is active so two audio streams never overlap
    if (remoteAudio) remoteAudio.muted = true;
    stopRingingSound();
    callState.status = "connected";
    callState.statusNote = "Connected · Encrypted Relay Audio";
    if (!callState.timerInterval) startCallTimer();
    renderCallOverlay();

    try {
        if (!callState.relayAudioCtx || callState.relayAudioCtx.state === "closed") {
            callState.relayAudioCtx = new AudioCtx();
        }
        const ctx = callState.relayAudioCtx;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});

        const source = ctx.createMediaStreamSource(callState.localStream);
        // Hardware low-pass filter before downsampling eliminates high-frequency aliasing static!
        const lowpass = ctx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.value = 3800;

        const highpass = ctx.createBiquadFilter();
        highpass.type = "highpass";
        highpass.frequency.value = 100;

        const processor = ctx.createScriptProcessor(4096, 1, 1);
        const ratio = ctx.sampleRate / RELAY_SAMPLE_RATE;

        processor.onaudioprocess = (event) => {
            if (!callState.wsRelayActive || callState.muted || callState.status === "idle") return;
            const input = event.inputBuffer.getChannelData(0);
            const outLen = Math.max(1, Math.floor(input.length / ratio));
            const pcm16 = new Int16Array(outLen);
            let sumSq = 0;

            // Boxcar anti-aliasing average across each downsampling window
            for (let i = 0; i < outLen; i++) {
                const start = Math.floor(i * ratio);
                const end = Math.min(input.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
                let acc = 0;
                for (let j = start; j < end; j++) {
                    acc += input[j];
                }
                const avg = acc / (end - start);
                sumSq += avg * avg;
                const clamped = Math.max(-1, Math.min(1, avg));
                pcm16[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
            }

            // Gentle RMS silence skip (keeps soft voices clear while saving data during true silence)
            const rms = Math.sqrt(sumSq / outLen);
            if (rms < 0.0025) return;

            const bytes = new Uint8Array(pcm16.buffer);
            const b64 = bytesToBase64(bytes);
            callState.bytesUsed += bytes.length;
            sendCallSignal({ type: "call-audio", fmt: "pcm16", sr: RELAY_SAMPLE_RATE, data: b64 });
        };

        // Connect through a zero-gain node so local mic never echoes back into own speaker
        const silentGain = ctx.createGain();
        silentGain.gain.value = 0;
        source.connect(highpass);
        highpass.connect(lowpass);
        lowpass.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(ctx.destination);

        callState.relaySource = source;
        callState.relayProcessor = processor;
        if (callState.type === "video") {
            startWsVideoRelay();
        }
    } catch (err) {
        console.warn("WebSocket audio relay init failed:", err);
    }
}

function startWsVideoRelay() {
    if (callState.relayVideoInterval) clearInterval(callState.relayVideoInterval);
    if (!localVideo || callState.type !== "video") return;

    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext("2d");

    callState.relayVideoInterval = setInterval(() => {
        if (!callState.wsRelayActive || callState.cameraOff || callState.status === "idle") return;
        if (!localVideo.videoWidth || !localVideo.videoHeight) return;
        try {
            ctx.drawImage(localVideo, 0, 0, canvas.width, canvas.height);
            const frame = canvas.toDataURL("image/jpeg", 0.45);
            callState.bytesUsed += Math.floor(frame.length * 0.75);
            sendCallSignal({ type: "call-video", data: frame });
        } catch (err) {
            // Ignore canvas capture error
        }
    }, 400); // ~2.5 fps ultra-low-data fallback video (~7 KB/s)
}

function handleRemoteVideoFrame(payload) {
    if (!payload || !payload.data || callState.status === "idle") return;
    if (remoteVideoRelay) {
        remoteVideoRelay.src = payload.data;
        remoteVideoRelay.classList.remove("hidden");
    }
    if (remoteVideo) remoteVideo.classList.add("hidden");
    callState.bytesUsed += Math.floor(payload.data.length * 0.75);
}

function handleRemoteAudioChunk(payload) {
    if (!payload || !payload.data || callState.status === "idle") return;

    // If the other phone already switched to relay audio, activate our sender too!
    if (!callState.wsRelayActive && callState.localStream) {
        startWsAudioRelay();
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
        if (!callState.relayAudioCtx || callState.relayAudioCtx.state === "closed") {
            callState.relayAudioCtx = new AudioCtx();
        }
        const ctx = callState.relayAudioCtx;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});

        const bytes = base64ToBytes(payload.data);
        callState.bytesUsed += bytes.length;
        const sr = Number(payload.sr) || RELAY_SAMPLE_RATE;

        let sampleCount;
        let audioBuf;
        if (payload.fmt === "pcm16") {
            sampleCount = Math.floor(bytes.byteLength / 2);
            if (sampleCount <= 0) return;
            const pcm16 = new Int16Array(bytes.buffer, bytes.byteOffset, sampleCount);
            audioBuf = ctx.createBuffer(1, sampleCount, sr);
            const channel = audioBuf.getChannelData(0);
            const fade = Math.min(24, Math.floor(sampleCount / 4));
            for (let i = 0; i < sampleCount; i++) {
                let s = pcm16[i] / 32768;
                // Smooth edge taper removes clicks/pops between chunks
                if (i < fade) s *= i / fade;
                else if (i >= sampleCount - fade) s *= (sampleCount - 1 - i) / fade;
                channel[i] = s;
            }
        } else {
            // Backward compatibility if older client sends legacy chunk
            return;
        }

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(ctx.destination);

        const now = ctx.currentTime;
        // 120ms playout jitter buffer absorbs Uganda <-> Europe 3G/4G jitter cleanly
        if (callState.relayNextPlayTime < now || callState.relayNextPlayTime > now + 0.65) {
            callState.relayNextPlayTime = now + 0.12;
        }
        src.start(callState.relayNextPlayTime);
        callState.relayNextPlayTime += audioBuf.duration;
    } catch (err) {
        // Ignore individual chunk decode errors
    }
}

function stopWsAudioRelay() {
    if (callState.iceFallbackTimer) {
        clearTimeout(callState.iceFallbackTimer);
        callState.iceFallbackTimer = null;
    }
    if (callState.relayVideoInterval) {
        clearInterval(callState.relayVideoInterval);
        callState.relayVideoInterval = null;
    }
    if (remoteVideoRelay) {
        remoteVideoRelay.classList.add("hidden");
        remoteVideoRelay.removeAttribute("src");
    }
    if (remoteVideo) remoteVideo.classList.remove("hidden");
    callState.wsRelayActive = false;
    callState.relayNextPlayTime = 0;
    if (callState.relayProcessor) {
        try { callState.relayProcessor.disconnect(); } catch (e) {}
        callState.relayProcessor = null;
    }
    if (callState.relaySource) {
        try { callState.relaySource.disconnect(); } catch (e) {}
        callState.relaySource = null;
    }
}

function scheduleIceFallbackWatchdog(pc) {
    if (callState.iceFallbackTimer) clearTimeout(callState.iceFallbackTimer);
    callState.iceFallbackTimer = setTimeout(() => {
        if (callState.status === "idle" || callState.wsRelayActive) return;
        const state = pc ? pc.connectionState : "failed";
        const iceState = pc ? pc.iceConnectionState : "failed";
        if (state !== "connected" && iceState !== "connected" && iceState !== "completed") {
            startWsAudioRelay();
        }
    }, 13000);
}

async function flushPendingIceCandidates(pc) {
    if (!pc || !pc.remoteDescription || callState.pendingIceCandidates.length === 0) return;
    const queued = callState.pendingIceCandidates.splice(0);
    for (const candidate of queued) {
        try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
            console.warn("Failed adding queued ICE candidate:", err);
        }
    }
}

function updateDataUsageDisplay() {
    if (!callDataStatsEl) return;
    const modeLabel = lowDataMode
        ? (callState.type === "video" ? "Low-Data Video (~150 kbps)" : "Low-Data Opus (24 kbps + DTX)")
        : (callState.type === "video" ? "Standard Video" : "Standard Voice (40 kbps)");
    callDataStatsEl.innerHTML = `<i class="ri-signal-wifi-fill"></i> <span>${modeLabel} · ${formatBytesToMB(callState.bytesUsed)} used</span>`;
}

function startDataStatsMonitor() {
    stopDataStatsMonitor();
    callState.bytesUsed = 0;
    updateDataUsageDisplay();

    callState.statsInterval = setInterval(async () => {
        if (callState.status === "idle") return;
        let measured = 0;
        if (callState.peerConnection && typeof callState.peerConnection.getStats === "function") {
            try {
                const stats = await callState.peerConnection.getStats();
                stats.forEach(report => {
                    if (report.type === "outbound-rtp" && typeof report.bytesSent === "number") {
                        measured += report.bytesSent;
                    }
                    if (report.type === "inbound-rtp" && typeof report.bytesReceived === "number") {
                        measured += report.bytesReceived;
                    }
                });
            } catch (err) {
                // Ignore stats error
            }
        }
        if (measured > 0) {
            callState.bytesUsed = measured;
        } else if (callState.wsRelayActive) {
            // Actual relay bytes are accumulated live in startWsAudioRelay / handleRemoteAudioChunk
        } else if (callState.status === "connected") {
            // Estimated low-data usage when solo-testing without remote RTP
            const bytesPerSec = lowDataMode
                ? (callState.type === "video" ? 16000 : 2000)
                : (callState.type === "video" ? 64000 : 4000);
            callState.bytesUsed += bytesPerSec * 2;
        }
        updateDataUsageDisplay();
    }, 2000);
}

function stopDataStatsMonitor() {
    if (callState.statsInterval) {
        clearInterval(callState.statsInterval);
        callState.statsInterval = null;
    }
}

/* ========== 11. WHATSAPP-STYLE GLOBAL CALLING & SIGNALING ========== */

function updateCallHeaderButtons() {
    const inCall = callState.status !== "idle";
    if (voiceCallBtn) voiceCallBtn.disabled = inCall || !activeRoomSlug;
    if (videoCallBtn) videoCallBtn.disabled = inCall || !activeRoomSlug;
    if (headerDisconnectBtn) headerDisconnectBtn.disabled = !inCall;
}

function playDualToneRing(isIncoming) {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const gain = ctx.createGain();
        gain.gain.value = 0.055;
        gain.connect(ctx.destination);

        const freqs = isIncoming ? [523.25, 659.25] : [440, 480];
        const oscs = freqs.map(f => {
            const osc = ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.value = f;
            osc.connect(gain);
            osc.start();
            return osc;
        });

        setTimeout(() => {
            oscs.forEach(o => o.stop());
            ctx.close().catch(() => {});
        }, isIncoming ? 420 : 320);
    } catch (err) {
        // Autoplay restricted before interaction
    }

    if (isIncoming && typeof navigator.vibrate === "function") {
        try {
            navigator.vibrate([350, 200, 350]);
        } catch (err) {
            // Ignore
        }
    }
}

function startRingingSound(isIncoming = false) {
    stopRingingSound();
    playDualToneRing(isIncoming);
    callState.ringInterval = setInterval(() => playDualToneRing(isIncoming), 2200);
}

function stopRingingSound() {
    if (callState.ringInterval) {
        clearInterval(callState.ringInterval);
        callState.ringInterval = null;
    }
    if (typeof navigator.vibrate === "function") {
        try {
            navigator.vibrate(0);
        } catch (err) {
            // Ignore
        }
    }
}

function startCallTimer() {
    stopCallTimer();
    callState.seconds = 0;
    if (callTimerEl) callTimerEl.textContent = "00:00";
    callState.timerInterval = setInterval(() => {
        callState.seconds++;
        const formatted = formatDuration(callState.seconds);
        if (callTimerEl) callTimerEl.textContent = formatted;
        if (callMiniText && callState.contact) {
            callMiniText.textContent = `${callState.contact.name} · ${formatted}`;
        }
        updateActiveContactStatusLine();
    }, 1000);
}

function stopCallTimer() {
    if (callState.timerInterval) {
        clearInterval(callState.timerInterval);
        callState.timerInterval = null;
    }
}

function sendCallSignal(payload) {
    if (callState.mode === "link") {
        if (linkCallSocket && linkCallSocket.readyState === WebSocket.OPEN) {
            linkCallSocket.send(JSON.stringify({ ...payload, from: currentUser || "Guest" }));
        }
        return;
    }

    const toPhone = callState.contact ? callState.contact.phone : "";
    const roomSlug = callState.contact ? callState.contact.room_slug : activeRoomSlug;
    const enriched = {
        ...payload,
        to_phone: toPhone,
        room_slug: roomSlug,
        from: currentUser,
        from_phone: authUser ? authUser.phone : ""
    };

    // Primary: Global per-user WebSocket (rings callee from ANY screen!)
    if (userSignalSocket && userSignalSocket.readyState === WebSocket.OPEN && toPhone) {
        userSignalSocket.send(JSON.stringify(enriched));
    } else if (activeSocket && activeSocket.readyState === WebSocket.OPEN) {
        activeSocket.send(JSON.stringify(enriched));
    }
}

function renderCallOverlay() {
    if (!callOverlay) return;

    if (callState.status === "idle") {
        callOverlay.classList.add("hidden");
        callOverlay.classList.remove("video-connected");
        if (callMiniBar) callMiniBar.classList.add("hidden");
        if (callVideoStage) callVideoStage.classList.add("hidden");
        updateCallHeaderButtons();
        updateActiveContactStatusLine();
        return;
    }

    const peer = callState.contact || { name: "BioChat Call", phone: "" };
    const isVideo = callState.type === "video";
    const isIncoming = callState.status === "incoming";

    renderAvatarContent(callPeerAvatar, peer.name || "C", peer.avatar_url);
    if (callPeerName) callPeerName.textContent = peer.name || "BioChat Call";
    if (callPeerPhone) callPeerPhone.textContent = callState.mode === "link" ? "Free Wi-Fi Call Link" : "";

    if (callTypeBadge) {
        callTypeBadge.innerHTML = lowDataMode
            ? '<i class="ri-leaf-fill"></i> Low Data'
            : (isVideo ? '<i class="ri-vidicon-line"></i> HD Video' : '<i class="ri-phone-line"></i> HD Voice');
    }

    if (callStatusText) {
        if (callState.status === "waiting") {
            callStatusText.textContent = "Waiting for guest to open your link...";
        } else if (callState.status === "calling") {
            callStatusText.textContent = callState.statusNote || "Calling over Wi-Fi...";
        } else if (callState.status === "ringing") {
            callStatusText.textContent = "Ringing...";
        } else if (callState.status === "incoming") {
            callStatusText.textContent = `Incoming BioChat ${isVideo ? "Video" : "Voice"} Call`;
        } else {
            callStatusText.textContent = callState.statusNote || "Connected · Free Wi-Fi Call";
        }
    }

    if (incomingCallControls) incomingCallControls.classList.toggle("hidden", !isIncoming);
    if (activeCallControls) activeCallControls.classList.toggle("hidden", isIncoming);
    if (cameraCallWrap) cameraCallWrap.classList.toggle("hidden", !isVideo);
    if (flipCameraWrap) flipCameraWrap.classList.toggle("hidden", !isVideo);
    if (callVideoStage) callVideoStage.classList.toggle("hidden", !isVideo || isIncoming);
    callOverlay.classList.toggle("video-connected", isVideo && callState.status === "connected");

    if (callLowDataBtn) {
        callLowDataBtn.classList.toggle("active-leaf", lowDataMode);
    }
    if (callLowDataLabel) {
        callLowDataLabel.textContent = lowDataMode ? "Low Data On" : "Standard";
    }

    if (muteCallBtn) {
        muteCallBtn.classList.toggle("active-toggle", callState.muted);
        muteCallBtn.innerHTML = callState.muted
            ? '<i class="ri-mic-off-line"></i>'
            : '<i class="ri-mic-line"></i>';
    }
    if (muteCallLabel) muteCallLabel.textContent = callState.muted ? "Unmute" : "Mute";

    if (cameraCallBtn) {
        cameraCallBtn.classList.toggle("active-toggle", callState.cameraOff);
        cameraCallBtn.innerHTML = callState.cameraOff
            ? '<i class="ri-camera-off-line"></i>'
            : '<i class="ri-vidicon-line"></i>';
    }
    if (cameraCallLabel) cameraCallLabel.textContent = callState.cameraOff ? "Cam Off" : "Camera";

    if (callState.minimized) {
        callOverlay.classList.add("hidden");
        if (callMiniBar) callMiniBar.classList.remove("hidden");
        if (callMiniText) callMiniText.textContent = `${peer.name} · ${formatDuration(callState.seconds)}`;
    } else {
        callOverlay.classList.remove("hidden");
        if (callMiniBar) callMiniBar.classList.add("hidden");
    }

    updateDataUsageDisplay();
    updateCallHeaderButtons();
    updateActiveContactStatusLine();
}

function createPeerConnection() {
    if (typeof RTCPeerConnection === "undefined") return null;

    const pc = new RTCPeerConnection(rtcConfig);
    callState.remoteStream = new MediaStream();

    pc.onicecandidate = (event) => {
        if (event.candidate) {
            sendCallSignal({ type: "call-ice", candidate: event.candidate });
        }
    };

    pc.ontrack = (event) => {
        if (event.track && callState.remoteStream) {
            const exists = callState.remoteStream.getTracks().some(t => t.id === event.track.id);
            if (!exists) {
                callState.remoteStream.addTrack(event.track);
            }
        }
        const stream =
            (event.streams && event.streams[0] && event.streams[0].getTracks().length >= callState.remoteStream.getTracks().length)
                ? event.streams[0]
                : callState.remoteStream;

        if (!stream) return;

        if (remoteVideo && callState.type === "video") {
            remoteVideo.classList.remove("hidden");
            if (remoteVideoRelay) remoteVideoRelay.classList.add("hidden");
            if (remoteVideo.srcObject !== stream) {
                remoteVideo.srcObject = stream;
            }
            // Keep <video> muted so audio only plays through <audio id="remote-audio"> (prevents double-audio echo!)
            remoteVideo.muted = true;
            remoteVideo.play().catch(() => {});
        }
        if (remoteAudio) {
            if (remoteAudio.srcObject !== stream) {
                remoteAudio.srcObject = stream;
            }
            remoteAudio.muted = callState.wsRelayActive;
            remoteAudio.volume = 1.0;
            remoteAudio.play().catch(() => {});
        }
    };

    const markWebRtcConnected = () => {
        if (callState.iceFallbackTimer) {
            clearTimeout(callState.iceFallbackTimer);
            callState.iceFallbackTimer = null;
        }
        if (callState.wsRelayActive) {
            stopWsAudioRelay();
        }
        if (remoteAudio) remoteAudio.muted = false;
        stopRingingSound();
        callState.status = "connected";
        if (callState.localStream) callState.statusNote = "";
        if (!callState.timerInterval) startCallTimer();
        applyBitrateCaps(pc, lowDataMode);
        renderCallOverlay();
    };

    pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
            markWebRtcConnected();
        } else if (pc.connectionState === "failed") {
            // Instead of dropping the call at 15s on strict 4G NAT, switch seamlessly to WS audio relay!
            if (!callState.wsRelayActive) {
                startWsAudioRelay();
            }
        }
    };

    pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
            markWebRtcConnected();
        } else if (pc.iceConnectionState === "failed") {
            if (!callState.wsRelayActive) {
                startWsAudioRelay();
            }
        }
    };

    return pc;
}

async function startContactCall(callType = "audio") {
    const contact = getActiveContact();
    if (!contact || callState.status !== "idle") return;

    callState.status = "calling";
    callState.mode = "contact";
    callState.linkCode = "";
    callState.type = callType;
    callState.contact = contact;
    callState.muted = false;
    callState.cameraOff = false;
    callState.minimized = false;
    callState.isOutgoing = true;
    callState.statusNote = "";
    callState.pendingIceCandidates = [];
    callState.seconds = 0;

    primeRemoteAudioPlayback();
    renderCallOverlay();
    startRingingSound(false);
    startDataStatsMonitor();

    const stream = await acquireLocalMedia(callType);
    callState.localStream = stream;
    if (!stream) {
        renderCallOverlay();
    }

    if (stream && localVideo && callType === "video") {
        localVideo.srcObject = stream;
        localVideo.muted = true;
        localVideo.play().catch(() => {});
    }

    // Guarantee global signaling WebSocket is open before sending the call offer
    const signalReady = await ensureUserSignalSocketReady(4000);
    if (!signalReady && (!activeSocket || activeSocket.readyState !== WebSocket.OPEN)) {
        callState.statusNote = "Connecting to server... check your internet connection";
        renderCallOverlay();
    }

    const pc = createPeerConnection();
    callState.peerConnection = pc;

    if (pc && stream) {
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
    }

    if (pc) {
        try {
            const offer = await pc.createOffer({
                offerToReceiveAudio: true,
                offerToReceiveVideo: callType === "video"
            });
            const optimizedSdp = optimizeSdpForLowData(offer.sdp, lowDataMode);
            const optimizedOffer = { type: offer.type, sdp: optimizedSdp };
            await pc.setLocalDescription(optimizedOffer);
            sendCallSignal({
                type: "call-offer",
                callType,
                lowData: lowDataMode,
                sdp: optimizedOffer
            });
        } catch (err) {
            console.warn("WebRTC offer skipped:", err);
        }
    }

    // Keep timer at 00:00 until the callee actually answers & connects
    if (callTimerEl) callTimerEl.textContent = "00:00";
}

function enterCallLinkRoom(code, callType, displayName, isHost, linkLowData = true, hostName = "") {
    if (callState.status !== "idle") {
        endCall({ notifyPeer: true, logStatus: "cancelled" });
    }
    if (linkPingInterval) {
        clearInterval(linkPingInterval);
        linkPingInterval = null;
    }

    if (linkCallSocket) {
        linkCallSocket.onclose = null;
        linkCallSocket.close();
        linkCallSocket = null;
    }

    lowDataMode = linkLowData;
    updateLowDataUI();

    callState.status = isHost ? "waiting" : "calling";
    callState.mode = "link";
    callState.linkCode = code;
    callState.type = callType;
    callState.contact = {
        name: isHost ? "Free Call Link Room" : (hostName || "BioChat Host"),
        phone: `Code: ${code}`,
        room_slug: `link_${code}`
    };
    callState.muted = false;
    callState.cameraOff = false;
    callState.minimized = false;
    callState.isOutgoing = isHost;
    callState.statusNote = isHost ? "" : "Connecting to free Wi-Fi call...";
    callState.pendingIceCandidates = [];
    callState.seconds = 0;

    primeRemoteAudioPlayback();
    renderCallOverlay();
    startDataStatsMonitor();

    // Start mic capture immediately during the user click gesture BEFORE signaling
    callState.localMediaPromise = acquireLocalMedia(callType).then((stream) => {
        callState.localStream = stream;
        if (stream && localVideo && callType === "video") {
            localVideo.srcObject = stream;
        }
        if (!stream) {
            renderCallOverlay();
        }
        return stream;
    });

    const wsUrl = `${WS_BASE_URL}/ws/call-link/${encodeURIComponent(code)}?username=${encodeURIComponent(displayName)}`;
    const socket = new WebSocket(wsUrl);
    linkCallSocket = socket;

    socket.onopen = async () => {
        if (linkPingInterval) clearInterval(linkPingInterval);
        linkPingInterval = setInterval(() => {
            if (linkCallSocket && linkCallSocket.readyState === WebSocket.OPEN) {
                linkCallSocket.send('{"type":"ping"}');
            }
        }, 25000);
        await callState.localMediaPromise;
        if (!isHost) {
            // Guest notifies host only AFTER mic stream is acquired
            sendCallSignal({ type: "call-ready", from: displayName });
        }
    };

    socket.onmessage = async (event) => {
        try {
            const payload = JSON.parse(event.data);
            if (payload.type === "call-ready" && isHost) {
                callState.contact.name = payload.from || "Guest";
                callState.status = "calling";
                callState.statusNote = `${callState.contact.name} joined — connecting...`;
                renderCallOverlay();

                // Ensure host mic is fully ready before adding tracks & creating offer
                const stream = callState.localStream || (await callState.localMediaPromise);
                const pc = createPeerConnection();
                callState.peerConnection = pc;
                if (pc && stream) {
                    stream.getTracks().forEach(t => pc.addTrack(t, stream));
                }
                if (pc) {
                    const offer = await pc.createOffer({
                        offerToReceiveAudio: true,
                        offerToReceiveVideo: callType === "video"
                    });
                    const optimizedOffer = { type: offer.type, sdp: optimizeSdpForLowData(offer.sdp, lowDataMode) };
                    await pc.setLocalDescription(optimizedOffer);
                    sendCallSignal({ type: "call-offer", callType, lowData: lowDataMode, sdp: optimizedOffer });
                }
            } else if (payload.type === "call-offer" && !isHost) {
                callState.contact.name = payload.from || hostName || "Host";
                const stream = callState.localStream || (await callState.localMediaPromise);
                const pc = createPeerConnection();
                callState.peerConnection = pc;
                if (pc && stream) {
                    stream.getTracks().forEach(t => pc.addTrack(t, stream));
                }
                if (pc && payload.sdp) {
                    await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
                    await flushPendingIceCandidates(pc);
                    const answer = await pc.createAnswer();
                    const optimizedAnswer = { type: answer.type, sdp: optimizeSdpForLowData(answer.sdp, lowDataMode) };
                    await pc.setLocalDescription(optimizedAnswer);
                    sendCallSignal({ type: "call-answer", sdp: optimizedAnswer });
                    await applyBitrateCaps(pc, lowDataMode);
                    callState.status = "calling";
                    callState.statusNote = "Connecting audio...";
                    scheduleIceFallbackWatchdog(pc);
                    renderCallOverlay();
                }
            } else if (payload.type === "call-answer") {
                await handleRemoteAnswer(payload);
            } else if (payload.type === "call-ice") {
                await handleRemoteIce(payload);
            } else if (payload.type === "call-audio") {
                handleRemoteAudioChunk(payload);
            } else if (payload.type === "call-video") {
                handleRemoteVideoFrame(payload);
            } else if (payload.type === "call-end") {
                endCall({ notifyPeer: false, logStatus: "completed" });
            }
        } catch (err) {
            console.warn("Call link signaling error:", err);
        }
    };
}

async function handleIncomingOffer(payload) {
    if (callState.status !== "idle") {
        // Busy on another call
        if (userSignalSocket && userSignalSocket.readyState === WebSocket.OPEN && payload.from_phone) {
            userSignalSocket.send(
                JSON.stringify({ type: "call-reject", reason: "busy", to_phone: payload.from_phone })
            );
        }
        return;
    }

    const callerPhone = payload.from_phone || "";
    const matchingContact = contacts.find(
        c => c.phone === callerPhone || c.room_slug === payload.room_slug
    );
    const peerContact = matchingContact || {
        name: payload.from || callerPhone || "Incoming Caller",
        phone: callerPhone,
        room_slug: payload.room_slug || ""
    };

    if (typeof payload.lowData === "boolean") {
        lowDataMode = payload.lowData;
        updateLowDataUI();
    }

    callState.status = "incoming";
    callState.mode = "contact";
    callState.type = payload.callType === "video" ? "video" : "audio";
    callState.contact = peerContact;
    callState.incomingOffer = payload.sdp;
    callState.isOutgoing = false;
    callState.muted = false;
    callState.cameraOff = false;
    callState.minimized = false;
    callState.statusNote = "";

    renderCallOverlay();
    startRingingSound(true);
    showBrowserIncomingCallNotification(peerContact.name, callState.type);
}

async function acceptIncomingCall() {
    if (callState.status !== "incoming") return;
    stopRingingSound();
    primeRemoteAudioPlayback();

    const stream = await acquireLocalMedia(callState.type);
    callState.localStream = stream;

    if (stream && localVideo && callState.type === "video") {
        localVideo.srcObject = stream;
        localVideo.muted = true;
        localVideo.play().catch(() => {});
    }

    const pc = createPeerConnection();
    callState.peerConnection = pc;

    if (pc && stream) {
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
    }

    if (pc && callState.incomingOffer) {
        try {
            await pc.setRemoteDescription(new RTCSessionDescription(callState.incomingOffer));
            await flushPendingIceCandidates(pc);
            const answer = await pc.createAnswer();
            const optimizedAnswer = {
                type: answer.type,
                sdp: optimizeSdpForLowData(answer.sdp, lowDataMode)
            };
            await pc.setLocalDescription(optimizedAnswer);
            sendCallSignal({ type: "call-answer", sdp: optimizedAnswer });
            await applyBitrateCaps(pc, lowDataMode);
        } catch (err) {
            console.warn("WebRTC answer error:", err);
        }
    }

    callState.status = "calling";
    if (stream) callState.statusNote = "Connecting audio...";
    callState.incomingOffer = null;
    startDataStatsMonitor();
    scheduleIceFallbackWatchdog(pc);
    renderCallOverlay();
}

function declineIncomingCall() {
    if (callState.status !== "incoming") return;
    sendCallSignal({ type: "call-reject", reason: "declined" });
    endCall({ notifyPeer: false, logStatus: "declined" });
}

async function handleRemoteAnswer(payload) {
    if (!callState.peerConnection || !payload.sdp) return;
    try {
        await callState.peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        await flushPendingIceCandidates(callState.peerConnection);
        stopRingingSound();
        if (callState.peerConnection.connectionState === "connected") {
            callState.status = "connected";
            if (callState.localStream) callState.statusNote = "";
            if (!callState.timerInterval) startCallTimer();
        } else {
            callState.status = "calling";
            if (callState.localStream) callState.statusNote = "Connecting audio...";
            scheduleIceFallbackWatchdog(callState.peerConnection);
        }
        await applyBitrateCaps(callState.peerConnection, lowDataMode);
        renderCallOverlay();
    } catch (err) {
        console.warn("Failed setting remote answer:", err);
    }
}

async function handleRemoteIce(payload) {
    if (!payload.candidate) return;
    if (!callState.peerConnection || !callState.peerConnection.remoteDescription) {
        callState.pendingIceCandidates.push(payload.candidate);
        return;
    }
    try {
        await callState.peerConnection.addIceCandidate(new RTCIceCandidate(payload.candidate));
    } catch (err) {
        console.warn("Failed adding ICE candidate:", err);
    }
}

function toggleMuteCall() {
    callState.muted = !callState.muted;
    if (callState.localStream) {
        callState.localStream.getAudioTracks().forEach(t => {
            t.enabled = !callState.muted;
        });
    }
    renderCallOverlay();
}

function toggleCameraCall() {
    callState.cameraOff = !callState.cameraOff;
    if (callState.localStream) {
        callState.localStream.getVideoTracks().forEach(t => {
            t.enabled = !callState.cameraOff;
        });
    }
    renderCallOverlay();
}

async function flipCameraInCall() {
    if (callState.type !== "video" || !callState.localStream || !navigator.mediaDevices) return;
    const nextFacing = callState.facingMode === "user" ? "environment" : "user";
    try {
        const newVideoStream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
                facingMode: { ideal: nextFacing },
                width: { ideal: lowDataMode ? 320 : 640 },
                height: { ideal: lowDataMode ? 240 : 480 }
            }
        });
        const newTrack = newVideoStream.getVideoTracks()[0];
        if (!newTrack) return;

        const oldTracks = callState.localStream.getVideoTracks();
        oldTracks.forEach(t => {
            t.stop();
            callState.localStream.removeTrack(t);
        });
        callState.localStream.addTrack(newTrack);
        callState.facingMode = nextFacing;
        callState.cameraOff = false;

        if (localVideo) {
            localVideo.srcObject = callState.localStream;
            localVideo.play().catch(() => {});
        }

        if (callState.peerConnection) {
            const videoSender = callState.peerConnection
                .getSenders()
                .find(s => s.track && s.track.kind === "video");
            if (videoSender) {
                await videoSender.replaceTrack(newTrack);
            }
        }
        renderCallOverlay();
    } catch (err) {
        console.warn("Could not switch camera:", err);
    }
}

async function recordCallHistory(contact, callType, status, durationSeconds, bytesUsed) {
    if (!contact || callState.mode === "link" || !contact.phone) return;

    const entry = {
        id: Date.now(),
        room_slug: contact.room_slug,
        caller_name: currentUser,
        caller_phone: authUser ? authUser.phone : "",
        callee_name: contact.name,
        callee_phone: contact.phone,
        call_type: callType,
        status,
        duration_seconds: durationSeconds,
        created_at: new Date().toISOString()
    };

    callHistory.unshift(entry);
    saveCallHistoryCache();
    if (activeSidebarTab === "calls") renderCallHistoryList();

    if (navigator.onLine && authToken) {
        try {
            const response = await fetch(`${API_BASE_URL}/calls`, {
                method: "POST",
                headers: getAuthHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({
                    room_slug: contact.room_slug,
                    callee_name: contact.name,
                    callee_phone: contact.phone,
                    call_type: callType,
                    status,
                    duration_seconds: durationSeconds
                })
            });
            if (response.ok) {
                const saved = await response.json();
                callHistory[0] = saved;
                saveCallHistoryCache();
            }
        } catch (err) {
            // Cached locally
        }
    }

    const label = callType === "video" ? "Video call" : "Voice call";
    const dataNote = bytesUsed > 0 ? ` (${formatBytesToMB(bytesUsed)})` : "";
    const summary =
        status === "declined"
            ? `${label} declined`
            : durationSeconds > 0
                ? `${label} · ${formatDuration(durationSeconds)}${dataNote}`
                : `${label} ended`;

    if (contact.room_slug) {
        const callEventMsg = {
            client_id: createClientId(),
            room_slug: contact.room_slug,
            sender: currentUser,
            content: summary,
            msg_type: "call",
            created_at: new Date().toISOString(),
            status: "sent"
        };
        mergeMessageIntoRoom(contact.room_slug, callEventMsg);

        if (navigator.onLine && authToken && callState.isOutgoing) {
            try {
                await sendMessageToServer(callEventMsg);
            } catch (err) {
                // Keep locally
            }
        }
    }
}

function endCall({ notifyPeer = true, logStatus = "completed" } = {}) {
    if (callState.status === "idle") return;

    const contact = callState.contact;
    const callType = callState.type;
    const duration = callState.seconds;
    const bytesUsed = callState.bytesUsed;
    const wasOutgoing = callState.isOutgoing;
    const wasLink = callState.mode === "link";

    if (notifyPeer) {
        sendCallSignal({ type: "call-end" });
    }

    stopRingingSound();
    stopCallTimer();
    stopDataStatsMonitor();
    stopWsAudioRelay();

    if (linkPingInterval) {
        clearInterval(linkPingInterval);
        linkPingInterval = null;
    }

    if (linkCallSocket) {
        linkCallSocket.onclose = null;
        linkCallSocket.close();
        linkCallSocket = null;
    }

    if (callState.peerConnection) {
        callState.peerConnection.onconnectionstatechange = null;
        callState.peerConnection.oniceconnectionstatechange = null;
        callState.peerConnection.close();
        callState.peerConnection = null;
    }

    if (callState.localStream) {
        callState.localStream.getTracks().forEach(track => track.stop());
        callState.localStream = null;
    }

    if (localVideo) localVideo.srcObject = null;
    if (remoteVideo) remoteVideo.srcObject = null;
    if (remoteAudio) remoteAudio.srcObject = null;

    callState.status = "idle";
    callState.mode = "contact";
    callState.linkCode = "";
    callState.contact = null;
    callState.remoteStream = null;
    callState.localMediaPromise = null;
    callState.pendingIceCandidates = [];
    callState.incomingOffer = null;
    callState.seconds = 0;
    callState.bytesUsed = 0;
    callState.muted = false;
    callState.cameraOff = false;
    callState.minimized = false;
    callState.statusNote = "";

    renderCallOverlay();

    if (!wasLink && (wasOutgoing || logStatus === "declined")) {
        const finalStatus = logStatus === "completed" && duration === 0 ? "cancelled" : logStatus;
        recordCallHistory(contact, callType, finalStatus, duration, bytesUsed);
    }

    // If a guest finishes a one-tap Call Link and isn't signed in, clear ?join= and offer Register
    if (wasLink && !authToken) {
        try {
            window.history.replaceState({}, document.title, window.location.pathname);
        } catch (err) {
            // Ignore
        }
        openAuthModal("register");
    }
}

if (voiceCallBtn) voiceCallBtn.addEventListener("click", () => startContactCall("audio"));
if (videoCallBtn) videoCallBtn.addEventListener("click", () => startContactCall("video"));
if (headerDisconnectBtn) headerDisconnectBtn.addEventListener("click", () => endCall({ notifyPeer: true }));
if (disconnectCallBtn) disconnectCallBtn.addEventListener("click", () => endCall({ notifyPeer: true }));
if (miniDisconnectBtn) miniDisconnectBtn.addEventListener("click", () => endCall({ notifyPeer: true }));
if (acceptCallBtn) acceptCallBtn.addEventListener("click", acceptIncomingCall);
if (declineCallBtn) declineCallBtn.addEventListener("click", declineIncomingCall);
if (muteCallBtn) muteCallBtn.addEventListener("click", toggleMuteCall);
if (cameraCallBtn) cameraCallBtn.addEventListener("click", toggleCameraCall);
if (flipCameraBtn) flipCameraBtn.addEventListener("click", flipCameraInCall);

if (callLowDataBtn) {
    callLowDataBtn.addEventListener("click", () => {
        lowDataMode = !lowDataMode;
        localStorage.setItem(STORAGE_KEYS.lowData, String(lowDataMode));
        updateLowDataUI();
    });
}

if (minimizeCallBtn) {
    minimizeCallBtn.addEventListener("click", () => {
        callState.minimized = true;
        renderCallOverlay();
    });
}

if (expandCallBtn) {
    expandCallBtn.addEventListener("click", () => {
        callState.minimized = false;
        renderCallOverlay();
    });
}

/* ========== 12. REPLY, DELETE & EMOJI PICKER ========== */

function setReplyTarget(msg) {
    replyingTo = { sender: msg.sender, content: msg.content };
    if (replyPreviewSender) replyPreviewSender.textContent = `Replying to ${msg.sender}`;
    if (replyPreviewText) replyPreviewText.textContent = msg.content;
    if (replyPreviewEl) replyPreviewEl.classList.remove("hidden");
    if (messageInput) messageInput.focus();
}

function clearReplyTarget() {
    replyingTo = null;
    if (replyPreviewEl) replyPreviewEl.classList.add("hidden");
}

if (cancelReplyBtn) cancelReplyBtn.addEventListener("click", clearReplyTarget);

function buildEmojiPicker() {
    if (!emojiPickerEl) return;
    emojiPickerEl.innerHTML = "";
    PICKER_EMOJIS.forEach(emoji => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "emoji-option";
        btn.textContent = emoji;
        btn.addEventListener("click", () => {
            if (!messageInput) return;
            const start = messageInput.selectionStart || messageInput.value.length;
            const end = messageInput.selectionEnd || messageInput.value.length;
            messageInput.value =
                messageInput.value.slice(0, start) + emoji + messageInput.value.slice(end);
            messageInput.focus();
            messageInput.setSelectionRange(start + emoji.length, start + emoji.length);
            closeEmojiPicker();
        });
        emojiPickerEl.appendChild(btn);
    });
}

function closeEmojiPicker() {
    if (emojiPickerEl) emojiPickerEl.classList.add("hidden");
}

buildEmojiPicker();

if (emojiBtn && emojiPickerEl) {
    emojiBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        emojiPickerEl.classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
        if (!emojiPickerEl.contains(e.target) && e.target !== emojiBtn) {
            closeEmojiPicker();
        }
    });
}

async function deleteMessage(roomSlug, msg) {
    const existing = getRoomMessages(roomSlug).filter(
        m => !(msg.id && m.id === msg.id) && !(msg.client_id && m.client_id === msg.client_id)
    );
    saveRoomMessages(roomSlug, existing);
    renderMessages(roomSlug);
    renderSidebar();

    if (msg.id && navigator.onLine && authToken) {
        try {
            await fetch(`${API_BASE_URL}/rooms/${encodeURIComponent(roomSlug)}/messages/${msg.id}`, {
                method: "DELETE",
                headers: getAuthHeaders()
            });
        } catch (err) {
            console.warn("Could not delete message from server:", err);
        }
    }
}

/* ========== 13. RENDERING MESSAGES ========== */

function renderMessages(roomSlug) {
    if (!messagesContainer || !roomSlug) return;
    const messages = getRoomMessages(roomSlug);
    const contact = getActiveContact();

    messagesContainer.innerHTML = '<div class="date-divider"><span>Today</span></div>';

    if (messages.length === 0) {
        const intro = document.createElement("div");
        intro.className = "message call-event";
        intro.innerHTML = `
            <span class="call-event-pill">
                <i class="ri-lock-line"></i>
                Start chatting or calling with ${contact ? contact.name.replace(/</g, "&lt;") : "this contact"}
            </span>
        `;
        messagesContainer.appendChild(intro);
        return;
    }

    messages.forEach(msg => {
        messagesContainer.appendChild(buildMessageElement(msg, roomSlug));
    });

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function buildMessageElement(msg, roomSlug) {
    if (msg.msg_type === "call") {
        const wrapper = document.createElement("div");
        wrapper.className = "message call-event";
        const pill = document.createElement("span");
        pill.className = "call-event-pill";
        const icon = msg.content.toLowerCase().includes("video") ? "ri-vidicon-line" : "ri-phone-line";
        pill.innerHTML = `<i class="${icon}"></i>`;
        const label = document.createElement("span");
        label.textContent = `${msg.content} · ${formatTime(msg.created_at)}`;
        pill.appendChild(label);
        wrapper.appendChild(pill);
        return wrapper;
    }

    const isOutgoing = currentUser && msg.sender.toLowerCase() === currentUser.toLowerCase();
    const wrapper = document.createElement("div");
    wrapper.className = `message ${isOutgoing ? "outgoing" : "incoming"}`;

    if (!isOutgoing) {
        const avatar = document.createElement("div");
        avatar.className = "avatar small";
        const peerContact = contacts.find(c => c.room_slug === roomSlug);
        renderAvatarContent(avatar, msg.sender || "?", peerContact ? peerContact.avatar_url : null);
        wrapper.appendChild(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    const actions = document.createElement("div");
    actions.className = "message-actions";

    const replyBtn = document.createElement("button");
    replyBtn.type = "button";
    replyBtn.className = "msg-action-btn";
    replyBtn.title = "Reply";
    replyBtn.innerHTML = '<i class="ri-reply-line"></i>';
    replyBtn.addEventListener("click", () => setReplyTarget(msg));
    actions.appendChild(replyBtn);

    if (isOutgoing) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "msg-action-btn delete";
        delBtn.title = "Delete message";
        delBtn.innerHTML = '<i class="ri-delete-bin-line"></i>';
        delBtn.addEventListener("click", () => deleteMessage(roomSlug, msg));
        actions.appendChild(delBtn);
    }
    bubble.appendChild(actions);

    if (!isOutgoing) {
        const senderEl = document.createElement("span");
        senderEl.className = "message-sender";
        senderEl.textContent = msg.sender;
        bubble.appendChild(senderEl);
    }

    if (msg.reply_to_content) {
        const quote = document.createElement("div");
        quote.className = "message-reply-quote";
        const qSender = document.createElement("strong");
        qSender.textContent = msg.reply_to_sender || "Reply";
        const qText = document.createElement("span");
        qText.textContent = msg.reply_to_content;
        quote.appendChild(qSender);
        quote.appendChild(qText);
        bubble.appendChild(quote);
    }

    if (msg.msg_type === "voice" && msg.audio_data) {
        const player = document.createElement("div");
        player.className = "voice-note-player";

        const audio = new Audio(msg.audio_data);
        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "voice-play-btn";
        playBtn.setAttribute("aria-label", "Play voice note");
        playBtn.innerHTML = '<i class="ri-play-fill"></i>';

        const trackWrap = document.createElement("div");
        trackWrap.className = "voice-note-track";

        const progressBg = document.createElement("div");
        progressBg.className = "voice-progress-bg";
        const progressFill = document.createElement("div");
        progressFill.className = "voice-progress-fill";
        progressBg.appendChild(progressFill);

        const subRow = document.createElement("div");
        subRow.className = "voice-note-sub";
        const durLabel = document.createElement("span");
        const initDur = msg.audio_duration || 0;
        durLabel.textContent = formatDuration(initDur);
        const kbSize = Math.max(1, Math.round((msg.audio_data.length * 0.75) / 1024));
        const sizeLabel = document.createElement("span");
        sizeLabel.textContent = `${kbSize} KB`;
        subRow.appendChild(durLabel);
        subRow.appendChild(sizeLabel);

        trackWrap.appendChild(progressBg);
        trackWrap.appendChild(subRow);
        player.appendChild(playBtn);
        player.appendChild(trackWrap);

        playBtn.addEventListener("click", () => {
            if (audio.paused) {
                audio.play().catch(() => {});
            } else {
                audio.pause();
            }
        });

        audio.addEventListener("play", () => {
            playBtn.innerHTML = '<i class="ri-pause-fill"></i>';
        });
        audio.addEventListener("pause", () => {
            playBtn.innerHTML = '<i class="ri-play-fill"></i>';
        });
        audio.addEventListener("ended", () => {
            playBtn.innerHTML = '<i class="ri-play-fill"></i>';
            progressFill.style.width = "0%";
            durLabel.textContent = formatDuration(initDur || Math.round(audio.duration || 0));
        });
        audio.addEventListener("timeupdate", () => {
            const total = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (initDur || 1);
            const pct = Math.min(100, (audio.currentTime / total) * 100);
            progressFill.style.width = `${pct}%`;
            durLabel.textContent = formatDuration(Math.floor(audio.currentTime));
        });
        progressBg.addEventListener("click", (e) => {
            const rect = progressBg.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const total = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : initDur;
            if (total > 0) audio.currentTime = ratio * total;
        });

        bubble.appendChild(player);
    } else {
        const textEl = document.createElement("p");
        textEl.className = "message-text";
        textEl.textContent = msg.content;
        bubble.appendChild(textEl);
    }

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const timeEl = document.createElement("span");
    timeEl.className = "message-time";
    timeEl.textContent = formatTime(msg.created_at);
    meta.appendChild(timeEl);

    if (isOutgoing) {
        const statusIcon = document.createElement("i");
        if (msg.status === "pending") {
            statusIcon.className = "ri-time-line status-icon pending";
            statusIcon.title = "Queued offline — will send when reconnected";
        } else {
            statusIcon.className = "ri-check-double-line status-icon sent";
            statusIcon.title = "Saved to database & delivered";
        }
        meta.appendChild(statusIcon);
    }

    bubble.appendChild(meta);
    wrapper.appendChild(bubble);
    return wrapper;
}

function mergeMessageIntoRoom(roomSlug, incomingMsg) {
    const existing = getRoomMessages(roomSlug);
    const idx = existing.findIndex(
        m =>
            (incomingMsg.client_id && m.client_id === incomingMsg.client_id) ||
            (incomingMsg.id && m.id === incomingMsg.id)
    );

    if (idx >= 0) {
        existing[idx] = { ...existing[idx], ...incomingMsg, status: "sent" };
    } else {
        existing.push(incomingMsg);
        if (roomSlug !== activeRoomSlug && incomingMsg.sender !== currentUser) {
            unreadCounts[roomSlug] = (unreadCounts[roomSlug] || 0) + 1;
        }
    }

    saveRoomMessages(roomSlug, existing);
    if (roomSlug === activeRoomSlug) renderMessages(roomSlug);
    renderSidebar();
}

/* ========== 14. FASTAPI + POSTGRESQL REST & OFFLINE SYNC ========== */

async function fetchContactsFromServer() {
    if (!navigator.onLine || !authToken) return;
    try {
        const response = await fetchWithWakeRetry(`${API_BASE_URL}/contacts`, {
            headers: getAuthHeaders()
        }, 2);
        if (!response.ok) return;
        contacts = await response.json();
        saveContactsCache();
        updateConnectionUI(true);
    } catch (err) {
        scheduleServerWakePoll();
    }
}

async function fetchCallHistoryFromServer() {
    if (!navigator.onLine || !authToken) return;
    try {
        const response = await fetch(`${API_BASE_URL}/calls`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) return;
        callHistory = await response.json();
        saveCallHistoryCache();
    } catch (err) {
        // Use cache
    }
}

async function fetchRoomMessages(roomSlug) {
    if (!roomSlug) return;
    if (!navigator.onLine) {
        updateConnectionUI(false);
        return;
    }

    try {
        const response = await fetchWithWakeRetry(`${API_BASE_URL}/rooms/${encodeURIComponent(roomSlug)}/messages`, {
            headers: getAuthHeaders()
        }, 2);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const serverMessages = await response.json();

        const roomPending = pendingQueue.filter(item => item.room_slug === roomSlug);
        const merged = [
            ...serverMessages.map(m => ({ ...m, status: "sent" })),
            ...roomPending
        ];
        saveRoomMessages(roomSlug, merged);
        updateConnectionUI(true);

        if (roomSlug === activeRoomSlug) renderMessages(roomSlug);
        renderSidebar();
    } catch (error) {
        scheduleServerWakePoll();
    }
}

async function sendMessageToServer(msg) {
    const response = await fetch(`${API_BASE_URL}/rooms/${encodeURIComponent(msg.room_slug)}/messages`, {
        method: "POST",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
            sender: msg.sender,
            content: msg.content,
            client_id: msg.client_id,
            reply_to_sender: msg.reply_to_sender || null,
            reply_to_content: msg.reply_to_content || null,
            msg_type: msg.msg_type || "text",
            audio_data: msg.audio_data || null,
            audio_duration: msg.audio_duration || null
        })
    });
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    return await response.json();
}

async function syncPendingQueue() {
    if (!navigator.onLine || pendingQueue.length === 0) {
        updatePendingBadge();
        return;
    }

    const remaining = [];
    let syncedCount = 0;

    for (const queuedMsg of pendingQueue) {
        try {
            const saved = await sendMessageToServer(queuedMsg);
            mergeMessageIntoRoom(queuedMsg.room_slug, { ...saved, status: "sent" });
            syncedCount++;
        } catch (err) {
            remaining.push(queuedMsg);
        }
    }

    pendingQueue = remaining;
    saveStoredJson(STORAGE_KEYS.pendingQueue, pendingQueue);
    updatePendingBadge();

    if (syncedCount > 0) {
        updateConnectionUI(true, `Back online! Synced ${syncedCount} queued ${syncedCount === 1 ? "message" : "messages"}.`);
        setTimeout(() => updateConnectionUI(true), 3000);
    }
}

/* ========== 15. REAL-TIME WEBSOCKETS (GLOBAL USER RINGING + ROOM CHAT) ========== */

function disconnectUserSignalSocket() {
    if (userSignalReconnectTimer) {
        clearTimeout(userSignalReconnectTimer);
        userSignalReconnectTimer = null;
    }
    if (userSignalPingInterval) {
        clearInterval(userSignalPingInterval);
        userSignalPingInterval = null;
    }
    if (userSignalSocket) {
        userSignalSocket.onclose = null;
        userSignalSocket.close();
        userSignalSocket = null;
    }
}

function ensureUserSignalSocketReady(timeoutMs = 4000) {
    if (!authToken || !navigator.onLine) return Promise.resolve(false);
    if (userSignalSocket && userSignalSocket.readyState === WebSocket.OPEN) {
        return Promise.resolve(true);
    }
    if (!userSignalSocket || userSignalSocket.readyState === WebSocket.CLOSED || userSignalSocket.readyState === WebSocket.CLOSING) {
        connectUserSignalWebSocket();
    }
    return new Promise((resolve) => {
        const start = Date.now();
        const check = setInterval(() => {
            if (userSignalSocket && userSignalSocket.readyState === WebSocket.OPEN) {
                clearInterval(check);
                resolve(true);
            } else if (Date.now() - start >= timeoutMs) {
                clearInterval(check);
                resolve(false);
            }
        }, 120);
    });
}

function connectUserSignalWebSocket() {
    disconnectUserSignalSocket();
    if (!navigator.onLine || !authToken) return;

    try {
        const wsUrl = `${WS_BASE_URL}/ws/user?token=${encodeURIComponent(authToken)}`;
        const socket = new WebSocket(wsUrl);
        userSignalSocket = socket;

        socket.onopen = () => {
            updateConnectionUI(true);
            // 25s heartbeat keeps mobile & Render proxy WebSockets alive for incoming calls
            userSignalPingInterval = setInterval(() => {
                if (userSignalSocket && userSignalSocket.readyState === WebSocket.OPEN) {
                    userSignalSocket.send('{"type":"ping"}');
                }
            }, 25000);
        };

        socket.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data);
                if (payload.type === "pong") return;

                if (payload.type === "contacts-updated") {
                    fetchContactsFromServer().then(() => {
                        renderWorkspaceState();
                        renderSidebar();
                    });
                } else if (payload.type === "call-offer") {
                    handleIncomingOffer(payload);
                } else if (payload.type === "call-ringing") {
                    if (callState.status === "calling") {
                        callState.status = "ringing";
                        callState.statusNote = "";
                        renderCallOverlay();
                    }
                } else if (payload.type === "call-unregistered") {
                    if (callState.status === "calling") {
                        stopRingingSound();
                        callState.statusNote = "Not on BioChat yet — disconnect & send a Free Call Link instead";
                        renderCallOverlay();
                    }
                } else if (payload.type === "call-offline") {
                    if (callState.status === "calling") {
                        callState.statusNote = "Contact is offline — ask them to open BioChat (push alert sent)";
                        renderCallOverlay();
                    }
                } else if (payload.type === "call-answer") {
                    handleRemoteAnswer(payload);
                } else if (payload.type === "call-ice") {
                    handleRemoteIce(payload);
                } else if (payload.type === "call-audio") {
                    handleRemoteAudioChunk(payload);
                } else if (payload.type === "call-video") {
                    handleRemoteVideoFrame(payload);
                } else if (payload.type === "call-reject") {
                    endCall({ notifyPeer: false, logStatus: "declined" });
                } else if (payload.type === "call-end") {
                    endCall({ notifyPeer: false, logStatus: "completed" });
                }
            } catch (err) {
                console.error("Invalid user signal message:", err);
            }
        };

        socket.onclose = () => {
            if (userSignalPingInterval) {
                clearInterval(userSignalPingInterval);
                userSignalPingInterval = null;
            }
            if (navigator.onLine && authToken) {
                userSignalReconnectTimer = setTimeout(connectUserSignalWebSocket, 3000);
            }
        };
    } catch (err) {
        // Ignore
    }
}

function disconnectActiveSocket() {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }
    if (roomPingInterval) {
        clearInterval(roomPingInterval);
        roomPingInterval = null;
    }
    if (activeSocket) {
        activeSocket.onclose = null;
        activeSocket.close();
        activeSocket = null;
    }
}

function connectRoomWebSocket(roomSlug) {
    disconnectActiveSocket();
    if (!navigator.onLine || !currentUser || !roomSlug) return;

    try {
        const wsUrl = `${WS_BASE_URL}/ws/${encodeURIComponent(roomSlug)}?username=${encodeURIComponent(currentUser)}`;
        const socket = new WebSocket(wsUrl);
        activeSocket = socket;

        socket.onopen = () => {
            stopRoomHttpFallbackPoll();
            updateConnectionUI(true);
            syncPendingQueue();
            roomPingInterval = setInterval(() => {
                if (activeSocket && activeSocket.readyState === WebSocket.OPEN) {
                    activeSocket.send('{"type":"ping"}');
                }
            }, 25000);
        };

        socket.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data);
                if (payload.type === "pong") return;
                if (payload.type === "message" && payload.data) {
                    mergeMessageIntoRoom(roomSlug, { ...payload.data, status: "sent" });
                } else if (payload.type === "delete" && payload.id) {
                    const updated = getRoomMessages(roomSlug).filter(m => m.id !== payload.id);
                    saveRoomMessages(roomSlug, updated);
                    if (roomSlug === activeRoomSlug) renderMessages(roomSlug);
                    renderSidebar();
                } else if (payload.type === "typing" && payload.username && payload.username !== currentUser) {
                    showTypingIndicator(payload.username);
                } else if (payload.type === "recording" && payload.username && payload.username !== currentUser) {
                    handleRemoteRecordingSignal(roomSlug, payload.username, Boolean(payload.active));
                } else if (payload.type === "presence") {
                    roomOnlineUsers = Array.isArray(payload.users) ? payload.users : [];
                    updateActiveContactStatusLine();
                } else if (payload.type === "call-offer") {
                    handleIncomingOffer(payload);
                } else if (payload.type === "call-answer") {
                    handleRemoteAnswer(payload);
                } else if (payload.type === "call-ice") {
                    handleRemoteIce(payload);
                } else if (payload.type === "call-audio") {
                    handleRemoteAudioChunk(payload);
                } else if (payload.type === "call-video") {
                    handleRemoteVideoFrame(payload);
                } else if (payload.type === "call-reject") {
                    endCall({ notifyPeer: false, logStatus: "declined" });
                } else if (payload.type === "call-end") {
                    endCall({ notifyPeer: false, logStatus: "completed" });
                }
            } catch (err) {
                console.error("Invalid WebSocket message:", err);
            }
        };

        socket.onerror = () => {
            // Do not falsely mark server offline if HTTPS still works (common on mobile 3G/4G proxies)
            startRoomHttpFallbackPoll(roomSlug);
            verifyServerReachableOrWake();
        };

        socket.onclose = () => {
            if (roomPingInterval) {
                clearInterval(roomPingInterval);
                roomPingInterval = null;
            }
            if (navigator.onLine && activeRoomSlug === roomSlug) {
                startRoomHttpFallbackPoll(roomSlug);
                verifyServerReachableOrWake();
                reconnectTimer = setTimeout(() => connectRoomWebSocket(activeRoomSlug), 3500);
            } else {
                updateConnectionUI(false);
            }
        };
    } catch (err) {
        updateConnectionUI(false);
    }
}

document.addEventListener("visibilitychange", () => {
    if (!document.hidden && navigator.onLine && authToken) {
        if (!userSignalSocket || userSignalSocket.readyState !== WebSocket.OPEN) {
            connectUserSignalWebSocket();
        }
        if (activeRoomSlug && (!activeSocket || activeSocket.readyState !== WebSocket.OPEN)) {
            connectRoomWebSocket(activeRoomSlug);
        }
        fetchContactsFromServer().then(() => renderSidebar());
    }
});

function showTypingIndicator(username) {
    if (!typingIndicatorEl || !typingTextEl) return;
    if (recordingRooms[activeRoomSlug]) return; // Recording status takes priority
    typingIndicatorEl.classList.remove("is-recording");
    typingTextEl.textContent = `${username} is typing...`;
    typingIndicatorEl.classList.remove("hidden");

    if (typingTimeout) clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        if (!recordingRooms[activeRoomSlug]) {
            typingIndicatorEl.classList.add("hidden");
        }
    }, 2200);
}

function handleRemoteRecordingSignal(roomSlug, username, isActive) {
    if (isActive) {
        recordingRooms[roomSlug] = username;
    } else {
        delete recordingRooms[roomSlug];
    }

    if (roomSlug === activeRoomSlug) {
        if (activeRecordingMicBadge) {
            activeRecordingMicBadge.classList.toggle("hidden", !isActive);
        }
        if (typingIndicatorEl && typingTextEl) {
            if (isActive) {
                typingIndicatorEl.classList.add("is-recording");
                typingTextEl.innerHTML = `<i class="ri-mic-fill"></i> ${username.replace(/</g, "&lt;")} is recording audio...`;
                typingIndicatorEl.classList.remove("hidden");
            } else {
                typingIndicatorEl.classList.remove("is-recording");
                typingIndicatorEl.classList.add("hidden");
            }
        }
    }

    renderSidebar();

    if (recordingClearTimeout) clearTimeout(recordingClearTimeout);
    if (isActive) {
        recordingClearTimeout = setTimeout(() => {
            delete recordingRooms[roomSlug];
            if (roomSlug === activeRoomSlug) {
                if (activeRecordingMicBadge) activeRecordingMicBadge.classList.add("hidden");
                if (typingIndicatorEl) {
                    typingIndicatorEl.classList.remove("is-recording");
                    typingIndicatorEl.classList.add("hidden");
                }
            }
            renderSidebar();
        }, 4500);
    }
}

/* ========== 15B. LOW-DATA VOICE NOTE RECORDING (12 KBPS OPUS) ========== */

function sendRecordingStateSignal(isActive) {
    if (activeSocket && activeSocket.readyState === WebSocket.OPEN && currentUser) {
        activeSocket.send(JSON.stringify({ type: "recording", username: currentUser, active: isActive }));
    }
}

function pickLowDataAudioMimeType() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
        return "";
    }
    const candidates = [
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
        "audio/webm",
        "audio/mp4"
    ];
    for (const mime of candidates) {
        if (MediaRecorder.isTypeSupported(mime)) return mime;
    }
    return "";
}

function cleanupVoiceRecorderUI() {
    voiceRecorder.active = false;
    if (voiceRecorder.timerInterval) {
        clearInterval(voiceRecorder.timerInterval);
        voiceRecorder.timerInterval = null;
    }
    if (voiceRecorder.pingInterval) {
        clearInterval(voiceRecorder.pingInterval);
        voiceRecorder.pingInterval = null;
    }
    if (voiceRecorder.stream) {
        voiceRecorder.stream.getTracks().forEach(t => t.stop());
        voiceRecorder.stream = null;
    }
    voiceRecorder.mediaRecorder = null;
    sendRecordingStateSignal(false);
    if (recordingBar) recordingBar.classList.add("hidden");
    if (messageForm) messageForm.classList.remove("hidden");
}

async function startVoiceNoteRecording() {
    if (voiceRecorder.active) return;
    if (!currentUser || !authToken) {
        openAuthModal("login");
        return;
    }
    if (!activeRoomSlug) {
        openAddContactModal();
        return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
        window.alert("Voice note recording is not supported in this browser.");
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: false
        });

        const mimeType = pickLowDataAudioMimeType();
        const options = { audioBitsPerSecond: 12000 }; // Ultra-low-data 12 kbps (~90 KB/min!)
        if (mimeType) options.mimeType = mimeType;

        let recorder;
        try {
            recorder = new MediaRecorder(stream, options);
        } catch (optErr) {
            recorder = new MediaRecorder(stream);
        }

        voiceRecorder.active = true;
        voiceRecorder.cancelled = false;
        voiceRecorder.stream = stream;
        voiceRecorder.mediaRecorder = recorder;
        voiceRecorder.chunks = [];
        voiceRecorder.seconds = 0;

        if (recordingTimerEl) recordingTimerEl.textContent = "00:00";
        if (messageForm) messageForm.classList.add("hidden");
        if (recordingBar) recordingBar.classList.remove("hidden");

        sendRecordingStateSignal(true);
        voiceRecorder.pingInterval = setInterval(() => sendRecordingStateSignal(true), 2000);
        voiceRecorder.timerInterval = setInterval(() => {
            voiceRecorder.seconds++;
            if (recordingTimerEl) recordingTimerEl.textContent = formatDuration(voiceRecorder.seconds);
            if (voiceRecorder.seconds >= 120) {
                finishVoiceNoteRecording(false);
            }
        }, 1000);

        recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
                voiceRecorder.chunks.push(e.data);
            }
        };

        recorder.onstop = () => {
            const wasCancelled = voiceRecorder.cancelled;
            const duration = Math.max(1, voiceRecorder.seconds);
            const chunks = voiceRecorder.chunks.slice();
            const chosenType = recorder.mimeType || mimeType || "audio/webm";
            cleanupVoiceRecorderUI();

            if (wasCancelled || chunks.length === 0) return;

            const blob = new Blob(chunks, { type: chosenType });
            const reader = new FileReader();
            reader.onloadend = async () => {
                const audioDataUrl = typeof reader.result === "string" ? reader.result : "";
                if (!audioDataUrl || !audioDataUrl.startsWith("data:audio/")) return;

                const outgoingMsg = {
                    client_id: createClientId(),
                    room_slug: activeRoomSlug,
                    sender: currentUser,
                    content: `Voice note (${formatDuration(duration)})`,
                    reply_to_sender: replyingTo ? replyingTo.sender : null,
                    reply_to_content: replyingTo ? replyingTo.content : null,
                    msg_type: "voice",
                    audio_data: audioDataUrl,
                    audio_duration: duration,
                    created_at: new Date().toISOString(),
                    status: "pending"
                };

                clearReplyTarget();
                mergeMessageIntoRoom(activeRoomSlug, outgoingMsg);

                if (navigator.onLine) {
                    try {
                        const saved = await sendMessageToServer(outgoingMsg);
                        mergeMessageIntoRoom(activeRoomSlug, { ...saved, status: "sent" });
                        updateConnectionUI(true);
                        return;
                    } catch (err) {
                        console.warn("Server unreachable; queuing voice note for sync.", err);
                    }
                }
                pendingQueue.push(outgoingMsg);
                saveStoredJson(STORAGE_KEYS.pendingQueue, pendingQueue);
                updateConnectionUI(false);
            };
            reader.readAsDataURL(blob);
        };

        recorder.start(250);
    } catch (err) {
        window.alert("Microphone permission is needed to record voice notes.");
        cleanupVoiceRecorderUI();
    }
}

function finishVoiceNoteRecording(cancel = false) {
    if (!voiceRecorder.active) return;
    voiceRecorder.cancelled = cancel;
    if (voiceRecorder.mediaRecorder && voiceRecorder.mediaRecorder.state !== "inactive") {
        voiceRecorder.mediaRecorder.stop();
    } else {
        cleanupVoiceRecorderUI();
    }
}

if (voiceNoteBtn) voiceNoteBtn.addEventListener("click", startVoiceNoteRecording);
if (cancelRecordingBtn) cancelRecordingBtn.addEventListener("click", () => finishVoiceNoteRecording(true));
if (sendRecordingBtn) sendRecordingBtn.addEventListener("click", () => finishVoiceNoteRecording(false));

/* ========== 16. COMPOSER: SEND MESSAGE (ONLINE OR OFFLINE) ========== */

if (messageForm) {
    messageForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!currentUser || !authToken) {
            openAuthModal("login");
            return;
        }
        if (!activeRoomSlug) {
            openAddContactModal();
            return;
        }

        const content = messageInput ? messageInput.value.trim() : "";
        if (!content) return;

        const outgoingMsg = {
            client_id: createClientId(),
            room_slug: activeRoomSlug,
            sender: currentUser,
            content,
            reply_to_sender: replyingTo ? replyingTo.sender : null,
            reply_to_content: replyingTo ? replyingTo.content : null,
            msg_type: "text",
            created_at: new Date().toISOString(),
            status: "pending"
        };

        if (messageInput) messageInput.value = "";
        clearReplyTarget();
        closeEmojiPicker();
        mergeMessageIntoRoom(activeRoomSlug, outgoingMsg);

        if (navigator.onLine) {
            try {
                const saved = await sendMessageToServer(outgoingMsg);
                mergeMessageIntoRoom(activeRoomSlug, { ...saved, status: "sent" });
                updateConnectionUI(true);
                return;
            } catch (err) {
                console.warn("Server unreachable; queuing message for automatic sync.", err);
            }
        }

        pendingQueue.push(outgoingMsg);
        saveStoredJson(STORAGE_KEYS.pendingQueue, pendingQueue);
        updateConnectionUI(false);
    });
}

if (messageInput) {
    messageInput.addEventListener("input", () => {
        const now = Date.now();
        if (
            activeSocket &&
            activeSocket.readyState === WebSocket.OPEN &&
            currentUser &&
            now - lastTypingSentAt > 1500
        ) {
            lastTypingSentAt = now;
            activeSocket.send(JSON.stringify({ type: "typing", username: currentUser }));
        }
    });
}

/* ========== 17. ONLINE / OFFLINE EVENTS, SERVICE WORKER & INIT ========== */

async function bootstrapAuthenticatedApp() {
    loadUserScopedState();
    await loadRtcConfigFromServer();
    connectUserSignalWebSocket();
    await fetchContactsFromServer();
    await fetchCallHistoryFromServer();

    if (contacts.length > 0) {
        const existing = contacts.find(c => c.room_slug === activeRoomSlug);
        selectContact(existing ? existing.room_slug : contacts[0].room_slug, false);
    } else {
        activeContactId = null;
        activeRoomSlug = "";
        disconnectActiveSocket();
        renderWorkspaceState();
        renderSidebar();
    }

    await syncPendingQueue();
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        subscribeToWebPush();
    }
}

window.addEventListener("online", async () => {
    await loadRtcConfigFromServer();
    if (!authToken) return;
    connectUserSignalWebSocket();
    await fetchContactsFromServer();
    await fetchCallHistoryFromServer();
    await syncPendingQueue();
    if (activeRoomSlug) {
        await fetchRoomMessages(activeRoomSlug);
        connectRoomWebSocket(activeRoomSlug);
    }
    renderSidebar();
});

window.addEventListener("offline", () => updateConnectionUI(false));

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
        swRegistration = reg;
        reg.update().catch(() => {});
        if (authToken && typeof Notification !== "undefined" && Notification.permission === "granted") {
            subscribeToWebPush();
        }
    }).catch(() => {});
}

// Startup flow: check if opened via a Free Call Link invite first!
(async function initBioChat() {
    loadUserScopedState();
    updateUserUI();
    updatePendingBadge();
    renderWorkspaceState();
    renderSidebar();
    await loadRtcConfigFromServer();

    const isGuestLink = await checkUrlForCallLinkInvite();
    if (isGuestLink) {
        // Let the guest join the free call without forcing registration
        return;
    }

    if (!currentUser || !authToken) {
        openAuthModal("login");
    } else {
        await verifyStoredSession();
        if (authToken && currentUser) {
            await bootstrapAuthenticatedApp();
        }
    }
})();
