/* ========== 1. API & WEBSOCKET CONFIG (LOCALHOST + PRODUCTION READY) ========== */

const IS_LOCAL_HOST =
    window.location.protocol === "file:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

// When deployed online later (e.g. Render/Railway connected to Supabase),
// set PRODUCTION_API_URL to your live FastAPI URL if frontend & backend are hosted separately.
const PRODUCTION_API_URL = window.location.origin;

const API_BASE_URL = IS_LOCAL_HOST ? "http://127.0.0.1:8003" : PRODUCTION_API_URL;
const WS_BASE_URL = API_BASE_URL.replace(/^http/, "ws");

/* ========== 2. DOM ELEMENTS ========== */

const chatAppEl = document.querySelector(".chat-app");
const connectionBanner = document.getElementById("connection-banner");
const connectionText = document.getElementById("connection-text");

const themeToggleBtn = document.getElementById("theme-toggle-btn");
const newRoomBtn = document.getElementById("new-room-btn");
const chatSearchInput = document.getElementById("chat-search-input");
const sidebarTabs = document.querySelectorAll(".sidebar-tab");
const chatListEl = document.getElementById("chat-list");

const currentUserAvatarEl = document.getElementById("current-user-avatar");
const currentUsernameEl = document.getElementById("current-username");
const currentUserPhoneEl = document.getElementById("current-user-phone");
const userNetworkStatusEl = document.getElementById("user-network-status");
const logoutBtn = document.getElementById("logout-btn");

const mobileBackBtn = document.getElementById("mobile-back-btn");
const activeRoomAvatarEl = document.getElementById("active-room-avatar");
const activeRoomNameEl = document.getElementById("active-room-name");
const activeRoomStatusEl = document.getElementById("active-room-status");
const pendingSyncBadge = document.getElementById("pending-sync-badge");
const pendingCountEl = document.getElementById("pending-count");
const roomInfoBtn = document.getElementById("room-info-btn");

const messagesContainer = document.getElementById("messages-container");
const typingIndicatorEl = document.getElementById("typing-indicator");
const typingTextEl = document.getElementById("typing-text");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const emojiBtn = document.getElementById("emoji-btn");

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
    rooms: "biochat_rooms",
    messagesPrefix: "biochat_messages_",
    pendingQueue: "biochat_pending_queue"
};

const DEFAULT_ROOMS = [
    { slug: "general", name: "General Lounge", type: "rooms", icon: "ri-hashtag", preview: "Welcome to BioChat!" },
    { slug: "developers", name: "Dev & FastAPI", type: "rooms", icon: "ri-code-s-slash-line", preview: "Share code and project ideas" }
];

const QUICK_EMOJIS = ["😊", "👍", "🔥", "🚀", "🙌", "❤️", "😂", "💡"];

let authToken = localStorage.getItem(STORAGE_KEYS.authToken) || "";
let authUser = loadStoredJson(STORAGE_KEYS.authUser, null);
let currentUser = authUser && authUser.display_name ? authUser.display_name : "";
let authMode = "login";
let rooms = loadStoredJson(STORAGE_KEYS.rooms, DEFAULT_ROOMS);
let activeRoomSlug = rooms[0] ? rooms[0].slug : "general";
let activeFilter = "all";
let pendingQueue = loadStoredJson(STORAGE_KEYS.pendingQueue, []);
let activeSocket = null;
let reconnectTimer = null;
let typingTimeout = null;
let lastTypingSentAt = 0;
let serverOnline = false;
let emojiIndex = 0;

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

function getRoomMessages(roomSlug) {
    return loadStoredJson(`${STORAGE_KEYS.messagesPrefix}${roomSlug}`, []);
}

function saveRoomMessages(roomSlug, messages) {
    saveStoredJson(`${STORAGE_KEYS.messagesPrefix}${roomSlug}`, messages);
}

function formatTime(isoString) {
    const date = isoString ? new Date(isoString) : new Date();
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createClientId() {
    return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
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
    updateUserUI();
}

function clearAuthSession() {
    authToken = "";
    authUser = null;
    currentUser = "";
    localStorage.removeItem(STORAGE_KEYS.authToken);
    localStorage.removeItem(STORAGE_KEYS.authUser);

    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }
    if (activeSocket) {
        activeSocket.onclose = null;
        activeSocket.close();
        activeSocket = null;
    }

    updateUserUI();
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
        // Offline or server unavailable — keep cached session until reconnected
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
    renderMessages(activeRoomSlug);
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

        const cleanedPhone = phone.replace(/[\s\-().]+/g, "");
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
            renderMessages(activeRoomSlug);
            await fetchRoomsFromServer();
            await fetchRoomMessages(activeRoomSlug);
            await syncPendingQueue();
            connectWebSocket(activeRoomSlug);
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

    if (activeRoomStatusEl) {
        if (fullyOnline) {
            activeRoomStatusEl.textContent = "Connected · Real-time PostgreSQL sync";
        } else if (!browserOnline) {
            activeRoomStatusEl.textContent = "No internet · Messages will queue & auto-sync";
        } else {
            activeRoomStatusEl.textContent = "Offline cache · Waiting for FastAPI server";
        }
    }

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

/* ========== 7. SIDEBAR: ROOMS, SEARCH, FILTER & MOBILE NAV ========== */

function renderRoomList() {
    if (!chatListEl) return;
    const search = chatSearchInput ? chatSearchInput.value.trim().toLowerCase() : "";

    const filtered = rooms.filter(room => {
        const matchesFilter = activeFilter === "all" || room.type === activeFilter;
        const matchesSearch =
            !search ||
            room.name.toLowerCase().includes(search) ||
            room.slug.toLowerCase().includes(search);
        return matchesFilter && matchesSearch;
    });

    chatListEl.innerHTML = "";

    filtered.forEach(room => {
        const roomMsgs = getRoomMessages(room.slug);
        const lastMsg = roomMsgs.length > 0 ? roomMsgs[roomMsgs.length - 1] : null;
        const previewText = lastMsg ? `${lastMsg.sender}: ${lastMsg.content}` : (room.preview || "No messages yet");
        const timeText = lastMsg ? formatTime(lastMsg.created_at) : "Now";

        const li = document.createElement("li");
        li.className = `chat-item${room.slug === activeRoomSlug ? " active" : ""}`;
        li.dataset.room = room.slug;

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.innerHTML = `<i class="${room.icon || "ri-hashtag"}"></i><span class="status-dot ${serverOnline ? "online" : "offline"}"></span>`;

        const info = document.createElement("div");
        info.className = "chat-item-info";

        const top = document.createElement("div");
        top.className = "chat-item-top";

        const nameSpan = document.createElement("span");
        nameSpan.className = "chat-name";
        nameSpan.textContent = room.name;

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
        info.appendChild(top);
        info.appendChild(bottom);

        li.appendChild(avatar);
        li.appendChild(info);

        li.addEventListener("click", () => selectRoom(room.slug, true));
        chatListEl.appendChild(li);
    });
}

function selectRoom(roomSlug, openMobilePanel = false) {
    activeRoomSlug = roomSlug;
    const room = rooms.find(r => r.slug === roomSlug) || rooms[0];

    if (room) {
        if (activeRoomNameEl) activeRoomNameEl.textContent = room.name;
        if (activeRoomAvatarEl) {
            activeRoomAvatarEl.innerHTML = `<i class="${room.icon || "ri-hashtag"}"></i>`;
        }
    }

    if (openMobilePanel && chatAppEl) {
        chatAppEl.classList.add("chat-open");
    }

    if (typingIndicatorEl) typingIndicatorEl.classList.add("hidden");

    renderRoomList();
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
    chatSearchInput.addEventListener("input", renderRoomList);
}

sidebarTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        activeFilter = tab.dataset.filter || "all";
        sidebarTabs.forEach(t => t.classList.toggle("active", t === tab));
        renderRoomList();
    });
});

if (newRoomBtn) {
    newRoomBtn.addEventListener("click", async () => {
        const roomName = window.prompt("Enter a new chat room name (e.g. Study Group):");
        if (!roomName || !roomName.trim()) return;

        const cleanName = roomName.trim();
        const slug = cleanName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || `room-${Date.now()}`;

        if (!rooms.some(r => r.slug === slug)) {
            const newRoom = {
                slug,
                name: cleanName,
                type: "rooms",
                icon: "ri-chat-3-line",
                preview: "New room created"
            };
            rooms.push(newRoom);
            saveStoredJson(STORAGE_KEYS.rooms, rooms);

            // Also persist room to FastAPI + PostgreSQL when online
            if (navigator.onLine) {
                try {
                    await fetch(`${API_BASE_URL}/rooms`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ slug, name: cleanName, room_type: "rooms" })
                    });
                } catch (err) {
                    console.warn("Room saved locally; will appear on server once connected.", err);
                }
            }
        }

        selectRoom(slug, true);
    });
}

if (roomInfoBtn) {
    roomInfoBtn.addEventListener("click", () => {
        const room = rooms.find(r => r.slug === activeRoomSlug);
        const count = getRoomMessages(activeRoomSlug).length;
        const mode = serverOnline ? "Online (PostgreSQL + WebSocket)" : "Offline (Local cache & sync queue)";
        window.alert(
            `Room: ${room ? room.name : activeRoomSlug}\nMessages cached: ${count}\nPending offline queue: ${pendingQueue.length}\nStatus: ${mode}`
        );
    });
}

/* ========== 8. RENDERING MESSAGES ========== */

function renderMessages(roomSlug) {
    if (!messagesContainer) return;
    const messages = getRoomMessages(roomSlug);

    messagesContainer.innerHTML = '<div class="date-divider"><span>Today</span></div>';

    if (messages.length === 0) {
        const welcome = {
            sender: "BioChat Bot",
            content: "Welcome to BioChat! Messages sync live online via FastAPI + PostgreSQL and queue automatically when offline.",
            created_at: new Date().toISOString(),
            status: "sent"
        };
        messagesContainer.appendChild(buildMessageElement(welcome));
        return;
    }

    messages.forEach(msg => {
        messagesContainer.appendChild(buildMessageElement(msg));
    });

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function buildMessageElement(msg) {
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

    if (!isOutgoing) {
        const senderEl = document.createElement("span");
        senderEl.className = "message-sender";
        senderEl.textContent = msg.sender;
        bubble.appendChild(senderEl);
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
    }

    saveRoomMessages(roomSlug, existing);
    if (roomSlug === activeRoomSlug) {
        renderMessages(roomSlug);
    }
    renderRoomList();
}

/* ========== 9. FASTAPI + POSTGRESQL REST & OFFLINE SYNC ========== */

async function fetchRoomsFromServer() {
    if (!navigator.onLine) return;
    try {
        const response = await fetch(`${API_BASE_URL}/rooms`);
        if (!response.ok) return;
        const serverRooms = await response.json();
        serverRooms.forEach(sr => {
            if (!rooms.some(r => r.slug === sr.slug)) {
                rooms.push({
                    slug: sr.slug,
                    name: sr.name,
                    type: sr.room_type || "rooms",
                    icon: "ri-chat-3-line",
                    preview: "Synced room"
                });
            }
        });
        saveStoredJson(STORAGE_KEYS.rooms, rooms);
        renderRoomList();
    } catch (err) {
        // Offline or server not started yet
    }
}

async function fetchRoomMessages(roomSlug) {
    if (!navigator.onLine) {
        updateConnectionUI(false);
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/rooms/${encodeURIComponent(roomSlug)}/messages`);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const serverMessages = await response.json();

        // Keep any unsynced local pending messages for this room appended at the end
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
        renderRoomList();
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
            client_id: msg.client_id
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
        updateConnectionUI(true, `Back online! Synced ${syncedCount} queued ${syncedCount === 1 ? "message" : "messages"} to PostgreSQL.`);
        setTimeout(() => updateConnectionUI(true), 3000);
    }
}

/* ========== 10. REAL-TIME WEBSOCKETS (LIVE CHAT & TYPING) ========== */

function connectWebSocket(roomSlug) {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }

    if (activeSocket) {
        activeSocket.onclose = null;
        activeSocket.close();
        activeSocket = null;
    }

    if (!navigator.onLine || !currentUser) return;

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
                } else if (payload.type === "typing" && payload.username && payload.username !== currentUser) {
                    showTypingIndicator(payload.username);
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
            if (navigator.onLine) {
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

/* ========== 11. COMPOSER: SEND MESSAGE (ONLINE OR OFFLINE) ========== */

if (messageForm) {
    messageForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!currentUser) {
            openAuthModal();
            return;
        }

        const content = messageInput ? messageInput.value.trim() : "";
        if (!content) return;

        const outgoingMsg = {
            client_id: createClientId(),
            room_slug: activeRoomSlug,
            sender: currentUser,
            content,
            created_at: new Date().toISOString(),
            status: "pending"
        };

        if (messageInput) messageInput.value = "";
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

        // Offline or server unavailable -> save to outbox queue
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

if (emojiBtn && messageInput) {
    emojiBtn.addEventListener("click", () => {
        const emoji = QUICK_EMOJIS[emojiIndex % QUICK_EMOJIS.length];
        emojiIndex++;
        messageInput.value += emoji;
        messageInput.focus();
    });
}

/* ========== 12. BROWSER ONLINE / OFFLINE EVENTS & SERVICE WORKER ========== */

window.addEventListener("online", async () => {
    await fetchRoomsFromServer();
    await syncPendingQueue();
    await fetchRoomMessages(activeRoomSlug);
    connectWebSocket(activeRoomSlug);
});

window.addEventListener("offline", () => {
    updateConnectionUI(false);
});

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {
        // sw.js is optional until added for full PWA offline caching
    });
}

/* ========== 13. INITIALIZE BIOCHAT ========== */

updateUserUI();
updatePendingBadge();
renderRoomList();
renderMessages(activeRoomSlug);

if (!currentUser || !authToken) {
    openAuthModal("login");
}

verifyStoredSession().then(() =>
    fetchRoomsFromServer().then(() => {
        fetchRoomMessages(activeRoomSlug);
        syncPendingQueue();
        if (currentUser && authToken) {
            connectWebSocket(activeRoomSlug);
        }
    })
);
