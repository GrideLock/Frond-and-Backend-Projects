/* ========== 1. API & WEBSOCKET CONFIG (LOCALHOST + PRODUCTION READY) ========== */

const IS_LOCAL_HOST =
    window.location.protocol === "file:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

const PRODUCTION_API_URL = window.location.origin;
const API_BASE_URL = IS_LOCAL_HOST ? "http://127.0.0.1:8003" : PRODUCTION_API_URL;
const WS_BASE_URL = API_BASE_URL.replace(/^http/, "ws");

const RTC_CONFIG = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" }
    ]
};

/* ========== 2. DOM ELEMENTS ========== */

const chatAppEl = document.querySelector(".chat-app");
const connectionBanner = document.getElementById("connection-banner");
const connectionText = document.getElementById("connection-text");

const addContactBtn = document.getElementById("add-contact-btn");
const sidebarAddContactBtn = document.getElementById("sidebar-add-contact-btn");
const emptyAddContactBtn = document.getElementById("empty-add-contact-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const chatSearchInput = document.getElementById("chat-search-input");
const sidebarTabs = document.querySelectorAll(".sidebar-tab");
const chatListEl = document.getElementById("chat-list");
const sidebarEmptyState = document.getElementById("sidebar-empty-state");
const callHistoryListEl = document.getElementById("call-history-list");

const currentUserAvatarEl = document.getElementById("current-user-avatar");
const currentUsernameEl = document.getElementById("current-username");
const currentUserPhoneEl = document.getElementById("current-user-phone");
const userNetworkStatusEl = document.getElementById("user-network-status");
const logoutBtn = document.getElementById("logout-btn");

const emptyChatState = document.getElementById("empty-chat-state");
const activeChatView = document.getElementById("active-chat-view");
const mobileBackBtn = document.getElementById("mobile-back-btn");
const activeRoomAvatarEl = document.getElementById("active-room-avatar");
const activeRoomNameEl = document.getElementById("active-room-name");
const activeRoomStatusEl = document.getElementById("active-room-status");
const pendingSyncBadge = document.getElementById("pending-sync-badge");
const pendingCountEl = document.getElementById("pending-count");
const voiceCallBtn = document.getElementById("voice-call-btn");
const videoCallBtn = document.getElementById("video-call-btn");
const headerDisconnectBtn = document.getElementById("header-disconnect-btn");
const roomInfoBtn = document.getElementById("room-info-btn");

const callPanel = document.getElementById("call-panel");
const callPeerAvatar = document.getElementById("call-peer-avatar");
const callPeerName = document.getElementById("call-peer-name");
const callStatusText = document.getElementById("call-status-text");
const callTypeBadge = document.getElementById("call-type-badge");
const callTimerEl = document.getElementById("call-timer");
const callVideoStage = document.getElementById("call-video-stage");
const remoteVideo = document.getElementById("remote-video");
const localVideo = document.getElementById("local-video");
const remoteAudio = document.getElementById("remote-audio");
const incomingCallControls = document.getElementById("incoming-call-controls");
const activeCallControls = document.getElementById("active-call-controls");
const acceptCallBtn = document.getElementById("accept-call-btn");
const declineCallBtn = document.getElementById("decline-call-btn");
const muteCallBtn = document.getElementById("mute-call-btn");
const cameraCallBtn = document.getElementById("camera-call-btn");
const disconnectCallBtn = document.getElementById("disconnect-call-btn");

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
let typingTimeout = null;
let lastTypingSentAt = 0;
let serverOnline = false;
let replyingTo = null;

// Call state (WebRTC + UI)
let callState = {
    status: "idle", // "idle" | "calling" | "incoming" | "connected"
    type: "audio",  // "audio" | "video"
    contact: null,
    peerConnection: null,
    localStream: null,
    incomingOffer: null,
    muted: false,
    cameraOff: false,
    seconds: 0,
    timerInterval: null,
    ringInterval: null,
    isOutgoing: true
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

/* ========== 4. THEME TOGGLE (LIGHT <-> MIDNIGHT NAVY DARK) ========== */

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
    if (currentUserAvatarEl) currentUserAvatarEl.textContent = displayName.charAt(0).toUpperCase();
    if (currentUserPhoneEl) {
        if (authUser && authUser.phone) {
            currentUserPhoneEl.textContent = authUser.phone;
            currentUserPhoneEl.classList.remove("hidden");
        } else {
            currentUserPhoneEl.textContent = "";
            currentUserPhoneEl.classList.add("hidden");
        }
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
        // Offline or server unavailable — keep cached session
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
            // Proceed with local logout even if offline
        }
    }
    clearAuthSession();
    openAuthModal("login");
}

authTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        setAuthMode(tab.dataset.authMode || "login");
    });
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
        if (confirmPasswordInput) {
            confirmPasswordInput.type = reveal ? "text" : "password";
        }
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

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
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
            showAuthError("Could not reach the BioChat server. Make sure FastAPI is running and you are online.");
        } finally {
            if (authSubmitBtn) {
                authSubmitBtn.disabled = false;
                authSubmitBtn.textContent = isRegister ? "Create Account" : "Log In";
            }
        }
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
}

/* ========== 6. NETWORK & OFFLINE QUEUE STATUS UI ========== */

function updatePendingBadge() {
    const count = pendingQueue.length;
    if (pendingCountEl) pendingCountEl.textContent = String(count);
    if (pendingSyncBadge) {
        pendingSyncBadge.classList.toggle("hidden", count === 0);
    }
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
        activeRoomStatusEl.textContent = `${contact.phone} · Online in chat`;
    } else if (fullyOnline) {
        activeRoomStatusEl.textContent = `${contact.phone} · Connected`;
    } else if (!browserOnline) {
        activeRoomStatusEl.textContent = `${contact.phone} · Offline (messages queued)`;
    } else {
        activeRoomStatusEl.textContent = `${contact.phone} · Offline cache`;
    }
}

function updateConnectionUI(isConnected, customBanner = "") {
    serverOnline = isConnected;
    const browserOnline = navigator.onLine;
    const fullyOnline = browserOnline && isConnected;

    if (userNetworkStatusEl) {
        userNetworkStatusEl.classList.toggle("online", fullyOnline);
        userNetworkStatusEl.classList.toggle("offline", !fullyOnline);
        userNetworkStatusEl.innerHTML = fullyOnline
            ? '<i class="ri-checkbox-blank-circle-fill"></i> Online'
            : '<i class="ri-checkbox-blank-circle-fill"></i> Offline Mode';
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
        } else if (!isConnected) {
            connectionBanner.classList.remove("hidden", "online-sync");
            connectionText.textContent = "Server offline. Messages are saved locally and will sync automatically.";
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

    if (emptyChatState) {
        emptyChatState.classList.toggle("hidden", hasActiveContact);
    }
    if (activeChatView) {
        activeChatView.classList.toggle("hidden", !hasActiveContact);
    }

    if (hasActiveContact) {
        if (activeRoomNameEl) activeRoomNameEl.textContent = contact.name;
        if (activeRoomAvatarEl) activeRoomAvatarEl.textContent = contact.name.charAt(0).toUpperCase();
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

    if (contacts.length === 0) {
        return;
    }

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
            : contact.phone;
        const timeText = lastMsg ? formatTime(lastMsg.created_at) : "";
        const unread = unreadCounts[contact.room_slug] || 0;

        const li = document.createElement("li");
        li.className = `chat-item${contact.room_slug === activeRoomSlug ? " active" : ""}`;
        li.dataset.room = contact.room_slug;

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = contact.name.charAt(0).toUpperCase();

        const dot = document.createElement("span");
        dot.className = `status-dot ${contact.is_registered ? "online" : "offline"}`;
        avatar.appendChild(dot);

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
        preview.textContent = previewText;

        bottom.appendChild(preview);

        if (unread > 0) {
            const badge = document.createElement("span");
            badge.className = "unread-badge";
            badge.textContent = String(unread);
            bottom.appendChild(badge);
        }

        info.appendChild(top);
        info.appendChild(bottom);

        li.appendChild(avatar);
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
            <p>Select a contact and click Call to start a voice or video call.</p>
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
                startCall(item.call_type === "video" ? "video" : "audio");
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

    if (openMobilePanel && chatAppEl) {
        chatAppEl.classList.add("chat-open");
    }
    if (typingIndicatorEl) typingIndicatorEl.classList.add("hidden");

    renderWorkspaceState();
    renderSidebar();
    renderMessages(roomSlug);
    fetchRoomMessages(roomSlug);
    connectWebSocket(roomSlug);
}

if (mobileBackBtn && chatAppEl) {
    mobileBackBtn.addEventListener("click", () => {
        chatAppEl.classList.remove("chat-open");
    });
}

if (chatSearchInput) {
    chatSearchInput.addEventListener("input", renderSidebar);
}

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

if (cancelContactBtn) {
    cancelContactBtn.addEventListener("click", closeAddContactModal);
}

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
                // Offline fallback contact creation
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

    if (contactInfoAvatar) contactInfoAvatar.textContent = contact.name.charAt(0).toUpperCase();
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
if (closeContactInfoBtn) closeContactInfoBtn.addEventListener("click", closeContactInfoModal);
if (contactInfoModal) {
    contactInfoModal.addEventListener("click", (e) => {
        if (e.target === contactInfoModal) closeContactInfoModal();
    });
}

if (infoVoiceCallBtn) {
    infoVoiceCallBtn.addEventListener("click", () => {
        closeContactInfoModal();
        startCall("audio");
    });
}

if (infoVideoCallBtn) {
    infoVideoCallBtn.addEventListener("click", () => {
        closeContactInfoModal();
        startCall("video");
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
                // Remove locally even if offline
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

/* ========== 9. VOICE & VIDEO CALLING (WEBRTC + DISCONNECT + CALL LOGS) ========== */

function updateCallHeaderButtons() {
    const inCall = callState.status !== "idle";
    if (voiceCallBtn) voiceCallBtn.disabled = inCall || !activeRoomSlug;
    if (videoCallBtn) videoCallBtn.disabled = inCall || !activeRoomSlug;
    if (headerDisconnectBtn) headerDisconnectBtn.disabled = !inCall;
}

function playRingTonePulse() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 440;
        gain.gain.value = 0.06;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
            osc.stop();
            ctx.close().catch(() => {});
        }, 280);
    } catch (err) {
        // Ignore browser autoplay restrictions
    }
}

function startRingingSound() {
    stopRingingSound();
    playRingTonePulse();
    callState.ringInterval = setInterval(playRingTonePulse, 2000);
}

function stopRingingSound() {
    if (callState.ringInterval) {
        clearInterval(callState.ringInterval);
        callState.ringInterval = null;
    }
}

function startCallTimer() {
    stopCallTimer();
    callState.seconds = 0;
    if (callTimerEl) callTimerEl.textContent = "00:00";
    callState.timerInterval = setInterval(() => {
        callState.seconds++;
        if (callTimerEl) callTimerEl.textContent = formatDuration(callState.seconds);
        updateActiveContactStatusLine();
    }, 1000);
}

function stopCallTimer() {
    if (callState.timerInterval) {
        clearInterval(callState.timerInterval);
        callState.timerInterval = null;
    }
}

function sendSignal(payload) {
    if (activeSocket && activeSocket.readyState === WebSocket.OPEN) {
        activeSocket.send(JSON.stringify({ ...payload, from: currentUser }));
    }
}

function renderCallPanel() {
    if (!callPanel) return;

    if (callState.status === "idle") {
        callPanel.classList.add("hidden");
        if (callVideoStage) callVideoStage.classList.add("hidden");
        updateCallHeaderButtons();
        updateActiveContactStatusLine();
        return;
    }

    const peer = callState.contact || getActiveContact();
    const peerName = peer ? peer.name : "Contact";
    const isVideo = callState.type === "video";
    const isIncoming = callState.status === "incoming";

    if (callPeerAvatar) callPeerAvatar.textContent = peerName.charAt(0).toUpperCase();
    if (callPeerName) callPeerName.textContent = peerName;
    if (callTypeBadge) {
        callTypeBadge.innerHTML = isVideo
            ? '<i class="ri-vidicon-line"></i> Video'
            : '<i class="ri-phone-line"></i> Voice';
    }

    if (callStatusText) {
        if (callState.status === "calling") callStatusText.textContent = "Calling...";
        else if (callState.status === "incoming") callStatusText.textContent = `Incoming ${callState.type} call...`;
        else callStatusText.textContent = callState.localStream ? "Connected" : "Connected (audio unavailable on device)";
    }

    if (incomingCallControls) incomingCallControls.classList.toggle("hidden", !isIncoming);
    if (activeCallControls) activeCallControls.classList.toggle("hidden", isIncoming);
    if (cameraCallBtn) cameraCallBtn.classList.toggle("hidden", !isVideo);
    if (callVideoStage) callVideoStage.classList.toggle("hidden", !isVideo || isIncoming);

    if (muteCallBtn) {
        muteCallBtn.classList.toggle("active-toggle", callState.muted);
        muteCallBtn.innerHTML = callState.muted
            ? '<i class="ri-mic-off-line"></i> <span>Unmute</span>'
            : '<i class="ri-mic-line"></i> <span>Mute</span>';
    }

    if (cameraCallBtn) {
        cameraCallBtn.classList.toggle("active-toggle", callState.cameraOff);
        cameraCallBtn.innerHTML = callState.cameraOff
            ? '<i class="ri-vidicon-off-line"></i> <span>Cam Off</span>'
            : '<i class="ri-vidicon-line"></i> <span>Camera</span>';
    }

    callPanel.classList.remove("hidden");
    updateCallHeaderButtons();
    updateActiveContactStatusLine();
}

async function acquireLocalMedia(callType) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return null;
    }
    try {
        return await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: callType === "video"
        });
    } catch (err) {
        // Fallback to audio-only if camera failed on a video call
        if (callType === "video") {
            try {
                return await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            } catch (audioErr) {
                return null;
            }
        }
        return null;
    }
}

function createPeerConnection() {
    if (typeof RTCPeerConnection === "undefined") return null;

    const pc = new RTCPeerConnection(RTC_CONFIG);

    pc.onicecandidate = (event) => {
        if (event.candidate) {
            sendSignal({ type: "call-ice", candidate: event.candidate });
        }
    };

    pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (!stream) return;
        if (remoteVideo && callState.type === "video") {
            remoteVideo.srcObject = stream;
        }
        if (remoteAudio) {
            remoteAudio.srcObject = stream;
        }
    };

    pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
            stopRingingSound();
            callState.status = "connected";
            if (!callState.timerInterval) startCallTimer();
            renderCallPanel();
        } else if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
            endCall({ notifyPeer: false, logStatus: "completed" });
        }
    };

    return pc;
}

async function startCall(callType = "audio") {
    const contact = getActiveContact();
    if (!contact || callState.status !== "idle") return;

    callState.status = "calling";
    callState.type = callType;
    callState.contact = contact;
    callState.muted = false;
    callState.cameraOff = false;
    callState.isOutgoing = true;
    callState.seconds = 0;

    renderCallPanel();
    startRingingSound();

    const stream = await acquireLocalMedia(callType);
    callState.localStream = stream;

    if (stream && localVideo && callType === "video") {
        localVideo.srcObject = stream;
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
            await pc.setLocalDescription(offer);
            sendSignal({
                type: "call-offer",
                callType,
                sdp: offer,
                callerPhone: authUser ? authUser.phone : ""
            });
        } catch (err) {
            console.warn("WebRTC offer skipped:", err);
        }
    }

    // Start live timer cleanly even if testing solo on a single device
    startCallTimer();
}

async function handleIncomingOffer(payload) {
    const contact = getActiveContact();
    if (!contact) return;

    if (callState.status !== "idle") {
        sendSignal({ type: "call-reject", reason: "busy" });
        return;
    }

    callState.status = "incoming";
    callState.type = payload.callType === "video" ? "video" : "audio";
    callState.contact = contact;
    callState.incomingOffer = payload.sdp;
    callState.isOutgoing = false;
    callState.muted = false;
    callState.cameraOff = false;

    renderCallPanel();
    startRingingSound();
}

async function acceptIncomingCall() {
    if (callState.status !== "incoming") return;
    stopRingingSound();

    const stream = await acquireLocalMedia(callState.type);
    callState.localStream = stream;

    if (stream && localVideo && callState.type === "video") {
        localVideo.srcObject = stream;
    }

    const pc = createPeerConnection();
    callState.peerConnection = pc;

    if (pc && stream) {
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
    }

    if (pc && callState.incomingOffer) {
        try {
            await pc.setRemoteDescription(new RTCSessionDescription(callState.incomingOffer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendSignal({ type: "call-answer", sdp: answer });
        } catch (err) {
            console.warn("WebRTC answer error:", err);
        }
    }

    callState.status = "connected";
    callState.incomingOffer = null;
    startCallTimer();
    renderCallPanel();
}

function declineIncomingCall() {
    if (callState.status !== "incoming") return;
    sendSignal({ type: "call-reject", reason: "declined" });
    endCall({ notifyPeer: false, logStatus: "declined" });
}

async function handleRemoteAnswer(payload) {
    if (!callState.peerConnection || !payload.sdp) return;
    try {
        await callState.peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        stopRingingSound();
        callState.status = "connected";
        renderCallPanel();
    } catch (err) {
        console.warn("Failed setting remote answer:", err);
    }
}

async function handleRemoteIce(payload) {
    if (!callState.peerConnection || !payload.candidate) return;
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
    renderCallPanel();
}

function toggleCameraCall() {
    callState.cameraOff = !callState.cameraOff;
    if (callState.localStream) {
        callState.localStream.getVideoTracks().forEach(t => {
            t.enabled = !callState.cameraOff;
        });
    }
    renderCallPanel();
}

async function recordCallHistory(contact, callType, status, durationSeconds) {
    if (!contact) return;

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
    if (activeSidebarTab === "calls") {
        renderCallHistoryList();
    }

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

    // Also add a call event pill to the conversation feed
    const label = callType === "video" ? "Video call" : "Voice call";
    const summary =
        status === "declined"
            ? `${label} declined`
            : durationSeconds > 0
                ? `${label} · ${formatDuration(durationSeconds)}`
                : `${label} ended`;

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
            // Keep locally in feed
        }
    }
}

function endCall({ notifyPeer = true, logStatus = "completed" } = {}) {
    if (callState.status === "idle") return;

    const contact = callState.contact;
    const callType = callState.type;
    const duration = callState.seconds;
    const wasOutgoing = callState.isOutgoing;

    if (notifyPeer) {
        sendSignal({ type: "call-end" });
    }

    stopRingingSound();
    stopCallTimer();

    if (callState.peerConnection) {
        callState.peerConnection.onconnectionstatechange = null;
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
    callState.contact = null;
    callState.incomingOffer = null;
    callState.seconds = 0;
    callState.muted = false;
    callState.cameraOff = false;

    renderCallPanel();

    if (wasOutgoing || logStatus === "declined") {
        const finalStatus = logStatus === "completed" && duration === 0 ? "cancelled" : logStatus;
        recordCallHistory(contact, callType, finalStatus, duration);
    }
}

if (voiceCallBtn) voiceCallBtn.addEventListener("click", () => startCall("audio"));
if (videoCallBtn) videoCallBtn.addEventListener("click", () => startCall("video"));
if (headerDisconnectBtn) {
    headerDisconnectBtn.addEventListener("click", () => endCall({ notifyPeer: true, logStatus: "completed" }));
}
if (disconnectCallBtn) {
    disconnectCallBtn.addEventListener("click", () => endCall({ notifyPeer: true, logStatus: "completed" }));
}
if (acceptCallBtn) acceptCallBtn.addEventListener("click", acceptIncomingCall);
if (declineCallBtn) declineCallBtn.addEventListener("click", declineIncomingCall);
if (muteCallBtn) muteCallBtn.addEventListener("click", toggleMuteCall);
if (cameraCallBtn) cameraCallBtn.addEventListener("click", toggleCameraCall);

/* ========== 10. REPLY, DELETE & EMOJI PICKER ========== */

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

if (cancelReplyBtn) {
    cancelReplyBtn.addEventListener("click", clearReplyTarget);
}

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

/* ========== 11. RENDERING MESSAGES ========== */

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
        avatar.textContent = (msg.sender || "?").charAt(0).toUpperCase();
        wrapper.appendChild(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    // Hover action bar (Reply & Delete)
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

    const textEl = document.createElement("p");
    textEl.className = "message-text";
    textEl.textContent = msg.content;
    bubble.appendChild(textEl);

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
    if (roomSlug === activeRoomSlug) {
        renderMessages(roomSlug);
    }
    renderSidebar();
}

/* ========== 12. FASTAPI + POSTGRESQL REST & OFFLINE SYNC ========== */

async function fetchContactsFromServer() {
    if (!navigator.onLine || !authToken) return;
    try {
        const response = await fetch(`${API_BASE_URL}/contacts`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) return;
        const serverContacts = await response.json();
        contacts = serverContacts;
        saveContactsCache();
        updateConnectionUI(true);
    } catch (err) {
        updateConnectionUI(false);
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
        // Use local cache
    }
}

async function fetchRoomMessages(roomSlug) {
    if (!roomSlug) return;
    if (!navigator.onLine) {
        updateConnectionUI(false);
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/rooms/${encodeURIComponent(roomSlug)}/messages`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const serverMessages = await response.json();

        const roomPending = pendingQueue.filter(item => item.room_slug === roomSlug);
        const merged = [
            ...serverMessages.map(m => ({ ...m, status: "sent" })),
            ...roomPending
        ];
        saveRoomMessages(roomSlug, merged);
        updateConnectionUI(true);

        if (roomSlug === activeRoomSlug) {
            renderMessages(roomSlug);
        }
        renderSidebar();
    } catch (error) {
        updateConnectionUI(false);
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
            msg_type: msg.msg_type || "text"
        })
    });
    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }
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

/* ========== 13. REAL-TIME WEBSOCKETS (CHAT, PRESENCE & CALL SIGNALING) ========== */

function disconnectActiveSocket() {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }
    if (activeSocket) {
        activeSocket.onclose = null;
        activeSocket.close();
        activeSocket = null;
    }
}

function connectWebSocket(roomSlug) {
    disconnectActiveSocket();
    if (!navigator.onLine || !currentUser || !roomSlug) return;

    try {
        const wsUrl = `${WS_BASE_URL}/ws/${encodeURIComponent(roomSlug)}?username=${encodeURIComponent(currentUser)}`;
        const socket = new WebSocket(wsUrl);
        activeSocket = socket;

        socket.onopen = () => {
            updateConnectionUI(true);
            syncPendingQueue();
        };

        socket.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data);
                if (payload.type === "message" && payload.data) {
                    mergeMessageIntoRoom(roomSlug, { ...payload.data, status: "sent" });
                } else if (payload.type === "delete" && payload.id) {
                    const updated = getRoomMessages(roomSlug).filter(m => m.id !== payload.id);
                    saveRoomMessages(roomSlug, updated);
                    if (roomSlug === activeRoomSlug) renderMessages(roomSlug);
                    renderSidebar();
                } else if (payload.type === "typing" && payload.username && payload.username !== currentUser) {
                    showTypingIndicator(payload.username);
                } else if (payload.type === "presence") {
                    roomOnlineUsers = Array.isArray(payload.users) ? payload.users : [];
                    updateActiveContactStatusLine();
                } else if (payload.type === "call-offer") {
                    handleIncomingOffer(payload);
                } else if (payload.type === "call-answer") {
                    handleRemoteAnswer(payload);
                } else if (payload.type === "call-ice") {
                    handleRemoteIce(payload);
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
            updateConnectionUI(false);
        };

        socket.onclose = () => {
            updateConnectionUI(false);
            if (navigator.onLine && activeRoomSlug === roomSlug) {
                reconnectTimer = setTimeout(() => connectWebSocket(activeRoomSlug), 4000);
            }
        };
    } catch (err) {
        updateConnectionUI(false);
    }
}

function showTypingIndicator(username) {
    if (!typingIndicatorEl || !typingTextEl) return;
    typingTextEl.textContent = `${username} is typing...`;
    typingIndicatorEl.classList.remove("hidden");

    if (typingTimeout) clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        typingIndicatorEl.classList.add("hidden");
    }, 2200);
}

/* ========== 14. COMPOSER: SEND MESSAGE (ONLINE OR OFFLINE) ========== */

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

/* ========== 15. ONLINE / OFFLINE EVENTS, SERVICE WORKER & INIT ========== */

async function bootstrapAuthenticatedApp() {
    loadUserScopedState();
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
}

window.addEventListener("online", async () => {
    if (!authToken) return;
    await fetchContactsFromServer();
    await fetchCallHistoryFromServer();
    await syncPendingQueue();
    if (activeRoomSlug) {
        await fetchRoomMessages(activeRoomSlug);
        connectWebSocket(activeRoomSlug);
    }
    renderSidebar();
});

window.addEventListener("offline", () => {
    updateConnectionUI(false);
});

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
}

// Initial startup
loadUserScopedState();
updateUserUI();
updatePendingBadge();
renderWorkspaceState();
renderSidebar();

if (!currentUser || !authToken) {
    openAuthModal("login");
} else {
    verifyStoredSession().then(() => {
        if (authToken && currentUser) {
            bootstrapAuthenticatedApp();
        }
    });
}
