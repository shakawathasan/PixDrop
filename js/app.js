// ===== Storage & State =====
let events = [];
let currentEvent = null;
let pendingFiles = [];
let currentRoomCode = null;
let currentPhotoIndex = 0;
let currentPhotos = [];
const UPLOADER_KEY = 'pixdrop_uploader_name';

// Load events from Firestore
async function loadEvents() {
    try {
        const snapshot = await db.collection(EVENTS_COLLECTION).get();
        events = [];
        snapshot.forEach(doc => {
            events.push({ ...doc.data(), id: doc.id });
        });
        console.log('Loaded events from Firestore:', events);
    } catch (error) {
        console.error('Failed to load events:', error);
        events = [];
    }
}
// ===== Helper Functions =====
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
function isEventClosed(event) {
    return event.closed || (event.endAt && new Date(event.endAt) <= new Date());
}
function saveEvents() {
    // No longer needed, events are saved via API
}
async function deletePhoto(event, index) {
    event.stopPropagation();
    if (!currentEvent) return;
    if (!confirm('Delete this photo? This cannot be undone.')) return;
    currentEvent.photos.splice(index, 1);
    try {
        // Find the document by room code and update it
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', currentEvent.code)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.update({ photos: currentEvent.photos });
            showToast('Photo deleted');
            renderRoom(currentRoomCode);
        }
    } catch (error) {
        console.error('Failed to delete photo:', error);
        showToast('Failed to delete photo');
    }
}
async function deleteEndedEvent(domEvent, roomCode) {
    domEvent.stopPropagation();
    const endedEvent = events.find(e => e.code === roomCode);
    if (!endedEvent) return;
    if (!isEventClosed(endedEvent)) {
        showToast('Only ended events can be deleted from recent events.');
        return;
    }
    if (!confirm(`Delete the ended event "${endedEvent.name}"? This is permanent.`)) return;
    try {
        // Find and delete from Firestore
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', roomCode)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.delete();
            events = events.filter(e => e.code !== roomCode);
            showToast('Ended event deleted');
            handleRoute();
        }
    } catch (error) {
        console.error('Failed to delete event:', error);
        showToast('Failed to delete event');
    }
}
function showEditRoomModal() {
    if (!currentEvent) return;
    document.getElementById('editEventName').value = currentEvent.name;
    document.getElementById('editEventDesc').value = currentEvent.description;
    document.getElementById('editHostName').value = currentEvent.host;
    document.getElementById('editEventEndAt').value = currentEvent.endAt ? new Date(currentEvent.endAt).toISOString().slice(0,16) : '';
    document.getElementById('editEventTheme').value = currentEvent.theme || 'purple';
    openModal('editRoomModal');
}
async function saveEditedRoom() {
    if (!currentEvent) return;
    const name = document.getElementById('editEventName').value.trim();
    const description = document.getElementById('editEventDesc').value.trim();
    const host = document.getElementById('editHostName').value.trim();
    const endAtValue = document.getElementById('editEventEndAt').value;
    const themeValue = document.getElementById('editEventTheme').value;
    if (!name) {
        showToast('Event name cannot be empty');
        return;
    }
    const updatedEvent = {
        ...currentEvent,
        name,
        description,
        host: host || 'Anonymous',
        theme: themeValue || 'purple',
        endAt: endAtValue ? new Date(endAtValue).toISOString() : null,
        closed: currentEvent.closed || (endAtValue && new Date(endAtValue) <= new Date())
    };
    try {
        // Update in Firestore
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', currentEvent.code)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.update(updatedEvent);
            Object.assign(currentEvent, updatedEvent);
            closeModal('editRoomModal');
            showToast('Event details updated');
            renderRoom(currentRoomCode);
        }
    } catch (error) {
        console.error('Failed to update event:', error);
        showToast('Failed to update event');
    }
}
async function closeEvent() {
    if (!currentEvent) return;
    currentEvent.closed = true;
    try {
        // Update in Firestore
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', currentEvent.code)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.update({ closed: true });
            showToast('Event closed by host');
            renderRoom(currentRoomCode);
        }
    } catch (error) {
        console.error('Failed to close event:', error);
        showToast('Failed to close event');
    }
}
function getUploaderName() {
    return localStorage.getItem(UPLOADER_KEY) || '';
}
function setUploaderName(name) {
    localStorage.setItem(UPLOADER_KEY, name);
}
// ===== Toast =====
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
// ===== Modals =====
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = '';
}
// ===== QR Code =====
function showQRCode(roomCode) {
    currentRoomCode = roomCode;
    const event = events.find(e => e.code === roomCode);
    if (!event) return;
    
    const url = `${window.location.origin}${window.location.pathname}#room=${roomCode}`;
    
    document.getElementById('modalRoomCode').textContent = roomCode;
    
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';
    
    new QRCode(qrContainer, {
        text: url,
        width: 200,
        height: 200,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
    });
    
    openModal('qrModal');
}
function copyRoomLink() {
    const url = `${window.location.origin}${window.location.pathname}#room=${currentRoomCode}`;
    navigator.clipboard.writeText(url).then(() => {
        showToast('Link copied to clipboard!');
    });
}
function shareEvent() {
    const event = events.find(e => e.code === currentRoomCode);
    const url = `${window.location.origin}${window.location.pathname}#room=${currentRoomCode}`;
    
    if (navigator.share) {
        navigator.share({
            title: `Join ${event.name} on PixDrop`,
            text: `Scan the QR code or use code: ${currentRoomCode}`,
            url: url
        });
    } else {
        copyRoomLink();
    }
}
// ===== Passcode =====
let pendingRoomCode = null;
async function checkPasscode(roomCode) {
    let event = events.find(e => e.code === roomCode);
    
    // If event not found locally, try to fetch from Firestore
    if (!event) {
        try {
            const snapshot = await db.collection(EVENTS_COLLECTION)
                .where('code', '==', roomCode)
                .limit(1)
                .get();
            if (!snapshot.empty) {
                event = { ...snapshot.docs[0].data(), id: snapshot.docs[0].id };
                events.push(event); // Add to local cache
            } else {
                showToast('Event not found. Check the room code and try again.');
                return;
            }
        } catch (error) {
            console.error('Failed to fetch event:', error);
            showToast('Could not find event. Please check your connection.');
            return;
        }
    }
    
    if (isEventClosed(event)) {
        showToast('This event has ended and is no longer accessible.');
        return;
    }
    if (event.hasPasscode && event.passcode) {
        pendingRoomCode = roomCode;
        document.getElementById('passcodeInput').value = '';
        document.getElementById('passcodeError').classList.remove('show');
        openModal('passcodeModal');
    } else {
        navigateToRoom(roomCode);
    }
}
function verifyPasscode() {
    const input = document.getElementById('passcodeInput').value;
    const event = events.find(e => e.code === pendingRoomCode);
    if (!event || isEventClosed(event)) {
        closeModal('passcodeModal');
        showToast('This event has ended and is no longer accessible.');
        return;
    }
    if (input === event.passcode) {
        closeModal('passcodeModal');
        navigateToRoom(pendingRoomCode);
    } else {
        document.getElementById('passcodeError').classList.add('show');
    }
}
// ===== Uploader Name =====
function showUploaderModal(callback) {
    const savedName = getUploaderName();
    if (savedName) {
        callback(savedName);
        return;
    }
    
    document.getElementById('uploaderInput').value = '';
    openModal('uploaderModal');
    
    window.uploaderCallback = callback;
}
function saveUploaderName() {
    const name = document.getElementById('uploaderInput').value.trim();
    if (name) {
        setUploaderName(name);
    }
    closeModal('uploaderModal');
    if (window.uploaderCallback) {
        window.uploaderCallback(name || 'Anonymous');
    }
}
// ===== Navigation =====
function navigate(page) {
    window.location.hash = page === 'home' ? '' : page;
}
function navigateToRoom(roomCode) {
    const newHash = `room=${roomCode}`;
    console.log('navigateToRoom', newHash);
    if (window.location.hash.slice(1) !== newHash) {
        window.location.hash = newHash;
    }
    handleRoute();
}
async function handleRoute() {
    const hash = window.location.hash.slice(1);
    console.log('handleRoute', hash);
    
    if (hash.startsWith('room=')) {
        const roomCode = hash.replace('room=', '');
        await renderRoom(roomCode);
    } else if (hash === 'create') {
        renderCreatePage();
    } else {
        renderHome();
    }
}
// ===== Render Functions =====
function renderHome() {
    const app = document.getElementById('app');
    const recentEvents = events.slice().reverse().filter(event => !isEventClosed(event)).slice(0, 6);
    const endedEvents = events.slice().reverse().filter(event => isEventClosed(event)).slice(0, 6);
    
    app.innerHTML = `
        <div class="fade-in">
            <section class="hero">
                <div class="hero-badge">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    Magical Event Moments
                </div>
                <h1 class="hero-title">
                    Capture & Share<br>
                    <span class="gradient-text">Event Memories</span>
                </h1>
                <p class="hero-subtitle">
                    Create a private photo room for your event. Guests scan a QR code to instantly share their photos.
                </p>
                <div class="hero-buttons">
                    <button class="btn btn-primary" onclick="navigate('create')">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                            <line x1="12" y1="8" x2="12" y2="16"/>
                            <line x1="8" y1="12" x2="16" y2="12"/>
                        </svg>
                        Create Event Room
                    </button>
                    <button class="btn btn-secondary" onclick="document.getElementById('joinInput').focus()">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M13.8 12H3"/>
                        </svg>
                        Join Event
                    </button>
                </div>
            </section>
            <section class="join-section">
                <div class="join-card glass-card">
                    <h3 class="join-title">Or join with a room code</h3>
                    <div class="join-input-wrapper">
                        <svg class="join-input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                            <path d="M7 11V7a5 5 0 0110 0v4"/>
                        </svg>
                        <input type="text" id="joinInput" class="join-input" placeholder="ABC123" maxlength="6" 
                            onkeyup="handleJoinInput(event)" oninput="this.value = this.value.toUpperCase()">
                    </div>
                    <p class="join-hint">Enter the 6-character code from your event host</p>
                </div>
            </section>
            <section class="features-section">
                <h2 class="section-title">How it works</h2>
                <div class="features-grid">
                    <div class="feature-card glass-card glass-card-hover">
                        <div class="feature-icon purple">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                <line x1="12" y1="8" x2="12" y2="16"/>
                                <line x1="8" y1="12" x2="16" y2="12"/>
                            </svg>
                        </div>
                        <h3>Create Event</h3>
                        <p>Set up a private photo room in seconds. Add a name, description, and optional passcode for security.</p>
                    </div>
                    <div class="feature-card glass-card glass-card-hover">
                        <div class="feature-icon pink">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                <circle cx="8.5" cy="8.5" r="1.5"/>
                                <polyline points="21 15 16 10 5 21"/>
                            </svg>
                        </div>
                        <h3>Share QR Code</h3>
                        <p>Guests scan the QR code or enter the room code to instantly access and upload photos.</p>
                    </div>
                    <div class="feature-card glass-card glass-card-hover">
                        <div class="feature-icon amber">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"/>
                            </svg>
                        </div>
                        <h3>Collect Memories</h3>
                        <p>All photos are instantly shared with everyone in the room. Download favorites to keep forever.</p>
                    </div>
                </div>
            </section>
            ${recentEvents.length > 0 ? `
            <section class="recent-section">
                <h2 class="section-title">Recent Events</h2>
                <div class="recent-grid">
                    ${recentEvents.map(event => `
                        <div class="room-card glass-card glass-card-hover" onclick="checkPasscode('${event.code}')">
                            <div class="room-card-header">
                                <div>
                                    <div class="room-emoji">${event.emoji}</div>
                                </div>
                                <span class="room-code">${event.code}</span>
                            </div>
                            <h4>${event.name}</h4>
                            <div class="room-meta">
                                <span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                                        <circle cx="12" cy="13" r="4"/>
                                    </svg>
                                    ${event.photos.length} photos
                                </span>
                                <span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                        <line x1="16" y1="2" x2="16" y2="6"/>
                                        <line x1="8" y1="2" x2="8" y2="6"/>
                                        <line x1="3" y1="10" x2="21" y2="10"/>
                                    </svg>
                                    ${formatDate(event.createdAt)}
                                </span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>
            ` : `
            <section class="recent-section">
                <h2 class="section-title">No active recent events</h2>
                <div class="empty-state">No active events are available right now. Create a new event to get started.</div>
            </section>
            `}
            ${endedEvents.length > 0 ? `
            <section class="ended-section">
                <h2 class="section-title">Ended Events (hosts only)</h2>
                <div class="recent-grid">
                    ${endedEvents.map(event => `
                        <div class="room-card glass-card ended">
                            <div class="room-card-header">
                                <div>
                                    <div class="room-emoji">${event.emoji}</div>
                                    <span class="event-ended-badge">Ended</span>
                                </div>
                                <span class="room-code">${event.code}</span>
                            </div>
                            <h4>${event.name}</h4>
                            <div class="room-meta">
                                <span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                                        <circle cx="12" cy="13" r="4"/>
                                    </svg>
                                    ${event.photos.length} photos
                                </span>
                                <span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                        <line x1="16" y1="2" x2="16" y2="6"/>
                                        <line x1="8" y1="2" x2="8" y2="6"/>
                                        <line x1="3" y1="10" x2="21" y2="10"/>
                                    </svg>
                                    ${event.endAt ? formatDate(event.endAt) : formatDate(event.createdAt)}
                                </span>
                            </div>
                            <button class="event-delete-btn" onclick="deleteEndedEvent(event, '${event.code}')">Delete Ended Event</button>
                        </div>
                    `).join('')}
                </div>
            </section>
            ` : ''}
        </div>
    `;
}
function handleJoinInput(e) {
    if (e.key === 'Enter') {
        const code = e.target.value.toUpperCase();
        if (code.length === 6) {
            checkPasscode(code);
        }
    }
}
let selectedEmoji = '🎉';
let selectedTheme = 'purple';
const emojis = ['🎉', '📸', '🎂', '🎊', '💍', '🎓', '🎄', '🎃', '🦃', '🎆', '🎵', '🎭', '🏆', '🎪', '🌟', '💫', '🎈', '🎁', '🌸', '🌺', '🌻', '🔥', '❄️', '🌈'];
const themes = [
    { id: 'purple', label: 'Violet' },
    { id: 'sunset', label: 'Sunset' },
    { id: 'emerald', label: 'Emerald' },
    { id: 'midnight', label: 'Midnight' }
];
function renderCreatePage() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <div class="create-page fade-in">
            <div class="create-header">
                <h1>Create Event Room</h1>
                <p>Set up a magical space for your event photos</p>
            </div>
            
            <div class="form-card glass-card">
                <div class="form-group">
                    <label class="form-label">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                        </svg>
                        Event Name
                    </label>
                    <input type="text" id="eventName" class="form-input" placeholder="e.g., Sarah's Birthday Bash" maxlength="50">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <line x1="16" y1="13" x2="8" y2="13"/>
                            <line x1="16" y1="17" x2="8" y2="17"/>
                            <polyline points="10 9 9 9 8 9"/>
                        </svg>
                        Description (optional)
                    </label>
                    <input type="text" id="eventDesc" class="form-input" placeholder="What's this event about?" maxlength="100">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                        </svg>
                        Your Name (Host)
                    </label>
                    <input type="text" id="hostName" class="form-input" placeholder="e.g., John Doe" maxlength="30">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 10.5V7h-2v6.5l5 3V17l-3-1.5z"/>
                        </svg>
                        End Time (optional)
                    </label>
                    <input type="datetime-local" id="eventEndAt" class="form-input" style="padding: 0.9rem 1rem;" placeholder="Choose end time">
                    <p class="form-note">Select when the event should automatically close.</p>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Choose a vibe</label>
                    <div class="emoji-grid" id="emojiGrid">
                        ${emojis.map(emoji => `
                            <button type="button" class="emoji-btn ${emoji === selectedEmoji ? 'selected' : ''}" 
                                onclick="selectEmoji('${emoji}', this)">${emoji}</button>
                        `).join('')}
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Choose a theme</label>
                    <div class="theme-grid" id="themeGrid">
                        ${themes.map(theme => `
                            <button type="button" class="theme-btn ${theme.id === selectedTheme ? 'selected' : ''}" 
                                onclick="selectTheme('${theme.id}', this)">${theme.label}</button>
                        `).join('')}
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="checkbox-wrapper">
                        <input type="checkbox" id="hasPasscode" onchange="togglePasscode()">
                        <span class="checkbox-text">Add passcode protection</span>
                    </label>
                    <input type="password" id="eventPasscode" class="form-input" placeholder="Create a passcode" 
                        style="margin-top: 0.75rem; display: none;" maxlength="20">
                </div>
                
                <div class="form-actions">
                    <button type="button" id="cancelCreateBtn" class="btn btn-secondary">Cancel</button>
                    <button type="button" id="submitCreateBtn" class="btn btn-primary">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                            <line x1="12" y1="8" x2="12" y2="16"/>
                            <line x1="8" y1="12" x2="16" y2="12"/>
                        </svg>
                        Create Event
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('cancelCreateBtn').addEventListener('click', () => navigate('home'));
    document.getElementById('submitCreateBtn').addEventListener('click', createEvent);
}
function selectEmoji(emoji, btn) {
    selectedEmoji = emoji;
    document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}
function selectTheme(themeId, btn) {
    selectedTheme = themeId;
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}
function togglePasscode() {
    const checkbox = document.getElementById('hasPasscode');
    const input = document.getElementById('eventPasscode');
    input.style.display = checkbox.checked ? 'block' : 'none';
}
async function createEvent() {
    console.log('createEvent clicked');
    let name = document.getElementById('eventName').value.trim();
    let description = document.getElementById('eventDesc').value.trim();
    let host = document.getElementById('hostName').value.trim();
    const hasPasscode = document.getElementById('hasPasscode').checked;
    const passcode = hasPasscode ? document.getElementById('eventPasscode').value : '';
    
    // Sanitize input to prevent template literal breakage
    name = name.replace(/`/g, '');
    description = description.replace(/`/g, '');
    host = host.replace(/`/g, '');
    
    if (!name) {
        showToast('Please enter an event name');
        console.log('createEvent blocked: missing name');
        return;
    }
    
    if (hasPasscode && !passcode) {
        showToast('Please enter a passcode');
        console.log('createEvent blocked: missing passcode');
        return;
    }
    
    const endAt = document.getElementById('eventEndAt').value;
    const newEvent = {
        id: Date.now().toString(),
        name,
        description,
        host: host || 'Anonymous',
        emoji: selectedEmoji,
        theme: selectedTheme,
        code: generateRoomCode(),
        hasPasscode,
        passcode,
        endAt: endAt ? new Date(endAt).toISOString() : null,
        closed: false,
        photos: [],
        createdAt: new Date().toISOString()
    };
    
    console.log('createEvent newEvent', newEvent);
    try {
        // Save to Firestore
        const docRef = await db.collection(EVENTS_COLLECTION).add(newEvent);
        const savedEvent = { ...newEvent, id: docRef.id };
        events.push(savedEvent);
        showToast('Event created successfully!');
        navigateToRoom(savedEvent.code);
    } catch (error) {
        console.error('Failed to create event:', error);
        showToast('Failed to create event');
    }
}
async function renderRoom(roomCode) {
    let event = events.find(e => e.code === roomCode);
    if (!event) {
        // Try to fetch from Firestore
        try {
            const snapshot = await db.collection(EVENTS_COLLECTION)
                .where('code', '==', roomCode)
                .limit(1)
                .get();
            if (!snapshot.empty) {
                event = { ...snapshot.docs[0].data(), id: snapshot.docs[0].id };
                events.push(event); // Add to local cache
            }
        } catch (error) {
            console.error('Failed to fetch event:', error);
        }
    }
    if (!event) {
        showToast('Event not found');
        navigate('home');
        return;
    }
    if (isEventClosed(event)) {
        showToast('This event has ended and is no longer accessible.');
        navigate('home');
        return;
    }
    
    currentEvent = event;
    currentRoomCode = roomCode;
    currentPhotos = event.photos;
    
    event.theme = event.theme || 'purple';
    const uploaderCount = [...new Set(event.photos.map(p => p.uploader))].length;
    const totalLikes = event.photos.reduce((sum, photo) => sum + (photo.likes || 0), 0);
    const topPhoto = event.photos.length ? event.photos.reduce((best, photo) => (photo.likes || 0) > (best.likes || 0) ? photo : best, event.photos[0]) : null;
    
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="room-page fade-in theme-${event.theme}">
            <div class="room-hero glass-card">
                <div class="room-hero-content">
                    <div class="room-hero-top">
                        <div class="room-hero-emoji">${event.emoji}</div>
                        <div class="room-hero-actions">
                            <button class="btn btn-secondary btn-icon" onclick="showQRCode('${event.code}')" title="Show QR Code">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                    <rect x="7" y="7" width="3" height="3"/>
                                    <rect x="14" y="7" width="3" height="3"/>
                                    <rect x="7" y="14" width="3" height="3"/>
                                    <rect x="14" y="14" width="3" height="3"/>
                                </svg>
                            </button>
                            <button class="btn btn-secondary" onclick="showEditRoomModal()">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M12 20h9"/>
                                    <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/>
                                </svg>
                                Edit Room
                            </button>
                            <button class="btn btn-danger" ${isEventClosed(event) ? 'disabled' : ''} onclick="closeEvent()">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                                ${isEventClosed(event) ? 'Closed' : 'Close Event'}
                            </button>
                            <button class="btn btn-secondary" onclick="navigate('home')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                                    <polyline points="9 22 9 12 15 12 15 22"/>
                                </svg>
                                Exit
                            </button>
                        </div>
                    </div>
                    
                    ${isEventClosed(event) ? `<div class="event-status closed">This event is closed${event.endAt ? ` — ended ${formatDate(event.endAt)} ${formatTime(event.endAt)}` : ''}.</div>` : event.endAt ? `<div class="event-status active">Ends ${formatDate(event.endAt)} ${formatTime(event.endAt)}</div>` : ''}
                    
                    <h1>${event.name}</h1>
                    ${event.description ? `<p class="room-hero-desc">${event.description}</p>` : ''}
                    
                    <div class="room-stats">
                        <div class="stat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                                <circle cx="12" cy="7" r="4"/>
                            </svg>
                            <span>Hosted by <strong>${event.host}</strong></span>
                        </div>
                        <div class="stat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                                <circle cx="12" cy="13" r="4"/>
                            </svg>
                            <span><strong>${event.photos.length}</strong> photos</span>
                        </div>
                        <div class="stat">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                                <circle cx="9" cy="7" r="4"/>
                                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
                            </svg>
                            <span><strong>${uploaderCount}</strong> contributors</span>
                        </div>
                    </div>
                    <div class="analytics-grid">
                        <div class="analytics-card">
                            <h4>Total likes</h4>
                            <p><strong>${totalLikes}</strong></p>
                        </div>
                        <div class="analytics-card">
                            <h4>Top photo</h4>
                            <p><strong>${topPhoto ? `${topPhoto.likes || 0} likes` : 'No likes yet'}</strong></p>
                        </div>
                        <div class="analytics-card">
                            <h4>Most recent</h4>
                            <p><strong>${event.photos.length ? formatDate(event.photos[0].uploadedAt) : 'No uploads'}</strong></p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="upload-section">
                ${isEventClosed(event) ? `
                    <div class="event-closed-banner">
                        <strong>Uploads disabled.</strong> This event is closed and no longer accepting photos.
                    </div>
                ` : `
                    <div class="upload-zone" id="uploadZone"
                        onclick="document.getElementById('fileInput').click()"
                        ondragover="handleDragOver(event)"
                        ondragleave="handleDragLeave(event)"
                        ondrop="handleDrop(event)">
                        <div class="upload-icon">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                            </svg>
                        </div>
                        <h3 class="upload-title">Upload Photos</h3>
                        <p class="upload-hint">Click or drag photos here • Max 10MB each</p>
                        <input type="file" id="fileInput" multiple accept="image/*" style="display: none;" onchange="handleFileSelect(event)">
                        <div class="upload-progress" id="uploadProgress" style="display: none;">
                            <div class="progress-bar">
                                <div class="progress-fill" id="progressFill" style="width: 0%;"></div>
                            </div>
                            <p class="progress-text" id="progressText">Uploading...</p>
                        </div>
                    </div>
                `}
            </div>
            
            <div class="gallery-section">
                <div class="gallery-header">
                    <h3>📸 Gallery (${event.photos.length} photos)</h3>
                    <div class="gallery-actions">
                        <div class="view-toggle">
                            <button class="view-btn active" onclick="setView('masonry', this)" title="Masonry View">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="3" width="7" height="7"/>
                                    <rect x="14" y="3" width="7" height="7"/>
                                    <rect x="14" y="14" width="7" height="7"/>
                                    <rect x="3" y="14" width="7" height="7"/>
                                </svg>
                            </button>
                            <button class="view-btn" onclick="setView('grid', this)" title="Grid View">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="8" y1="6" x2="21" y2="6"/>
                                    <line x1="8" y1="12" x2="21" y2="12"/>
                                    <line x1="8" y1="18" x2="21" y2="18"/>
                                    <line x1="3" y1="6" x2="3.01" y2="6"/>
                                    <line x1="3" y1="12" x2="3.01" y2="12"/>
                                    <line x1="3" y1="18" x2="3.01" y2="18"/>
                                </svg>
                            </button>
                        </div>
                        <button class="btn btn-secondary" onclick="startSlideshow()" title="Start slideshow">Slideshow</button>
                    </div>
                </div>
                
                ${event.photos.length === 0 ? `
                    <div class="empty-gallery">
                        <div class="empty-gallery-icon">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                <circle cx="8.5" cy="8.5" r="1.5"/>
                                <polyline points="21 15 16 10 5 21"/>
                            </svg>
                        </div>
                        <h4>No photos yet</h4>
                        <p>Be the first to share a moment!</p>
                    </div>
                ` : `
                    <div class="masonry-grid" id="gallery">
                        ${event.photos.map((photo, index) => `
                            <div class="masonry-item" onclick="openLightbox(${index})">
                                <img src="${photo.data}" alt="Photo" loading="lazy">
                                <button class="photo-delete-btn" onclick="deletePhoto(event, ${index})" title="Delete photo">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M3 6h18"/>
                                        <path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                                        <path d="M10 11v6"/>
                                        <path d="M14 11v6"/>
                                    </svg>
                                </button>
                                <div class="masonry-overlay">
                                    <div class="masonry-overlay-top">
                                        <div class="masonry-uploader">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                                                <circle cx="12" cy="7" r="4"/>
                                            </svg>
                                            ${photo.uploader}
                                        </div>
                                        <div class="photo-likes">❤️ ${photo.likes || 0}</div>
                                    </div>
                                    ${photo.caption ? `<div class="photo-caption">${photo.caption}</div>` : ''}
                                    <div class="masonry-time">${formatTime(photo.uploadedAt)}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        </div>
    `;
}
// ===== Upload Handling =====
function handleDragOver(e) {
    e.preventDefault();
    document.getElementById('uploadZone').classList.add('dragging');
}
function handleDragLeave(e) {
    e.preventDefault();
    document.getElementById('uploadZone').classList.remove('dragging');
}
function handleDrop(e) {
    e.preventDefault();
    document.getElementById('uploadZone').classList.remove('dragging');
    
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
        processFiles(files);
    }
}
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
        processFiles(files);
    }
}
function processFiles(files) {
    showUploaderModal((uploaderName) => {
        uploadFiles(files, uploaderName || 'Anonymous');
    });
}
async function uploadFiles(files, uploaderName) {
    const progressEl = document.getElementById('uploadProgress');
    const fillEl = document.getElementById('progressFill');
    const textEl = document.getElementById('progressText');
    
    progressEl.style.display = 'block';
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const progress = ((i + 1) / files.length) * 100;
        fillEl.style.width = `${progress}%`;
        textEl.textContent = `Uploading ${i + 1} of ${files.length}...`;
        
        try {
            const resizedDataUrl = await resizeImage(file, 1920);
            
            const photo = {
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                data: resizedDataUrl,
                uploader: uploaderName,
                uploadedAt: new Date().toISOString(),
                likes: 0,
                caption: '',
                comments: []
            };
            
            currentEvent.photos.unshift(photo);
        } catch (err) {
            console.error('Error processing image:', err);
        }
    }
    
    try {
        // Update in Firestore
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', currentEvent.code)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.update({ photos: currentEvent.photos });
            progressEl.style.display = 'none';
            showToast(`${files.length} photo${files.length > 1 ? 's' : ''} uploaded!`);
            renderRoom(currentRoomCode);
        }
    } catch (error) {
        console.error('Failed to save uploaded photos:', error);
        showToast('Failed to upload photos');
    }
}
function resizeImage(file, maxWidth) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        
        img.onload = () => {
            let width = img.width;
            let height = img.height;
            
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        
        img.onerror = reject;
        reader.readAsDataURL(file);
    });
}
// ===== Gallery View =====
function setView(view, btn) {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const gallery = document.getElementById('gallery');
    if (!gallery) return;
    
    if (view === 'grid') {
        gallery.className = 'standard-grid';
        gallery.querySelectorAll('.masonry-item').forEach(item => {
            item.className = 'grid-item';
        });
    } else {
        gallery.className = 'masonry-grid';
        gallery.querySelectorAll('.grid-item').forEach(item => {
            item.className = 'masonry-item';
        });
    }
}

let slideshowInterval = null;
function startSlideshow() {
    if (!currentEvent || currentEvent.photos.length === 0) {
        showToast('No photos to play in slideshow.');
        return;
    }
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
        showToast('Slideshow stopped.');
        return;
    }
    openLightbox(0);
    slideshowInterval = setInterval(() => {
        if (!currentEvent || currentEvent.photos.length === 0) {
            clearInterval(slideshowInterval);
            slideshowInterval = null;
            return;
        }
        currentPhotoIndex = (currentPhotoIndex + 1) % currentEvent.photos.length;
        renderLightbox();
    }, 3000);
    showToast('Slideshow started. Click close to stop.');
}

async function toggleLike(photoIndex) {
    const photo = currentEvent.photos[photoIndex];
    if (!photo) return;
    photo.likes = (photo.likes || 0) + 1;
    try {
        // Update in Firestore
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', currentEvent.code)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.update({ photos: currentEvent.photos });
            renderRoom(currentRoomCode);
            renderLightbox();
        }
    } catch (error) {
        console.error('Failed to like photo:', error);
        showToast('Failed to like photo');
    }
}

async function promptCaption() {
    const photo = currentEvent.photos[currentPhotoIndex];
    if (!photo) return;
    const caption = prompt('Add or edit photo caption', photo.caption || '');
    if (caption !== null) {
        photo.caption = caption.trim();
        try {
            // Update in Firestore
            const snapshot = await db.collection(EVENTS_COLLECTION)
                .where('code', '==', currentEvent.code)
                .limit(1)
                .get();
            if (!snapshot.empty) {
                await snapshot.docs[0].ref.update({ photos: currentEvent.photos });
                renderRoom(currentRoomCode);
                renderLightbox();
                showToast('Caption updated.');
            }
        } catch (error) {
            console.error('Failed to update caption:', error);
            showToast('Failed to update caption');
        }
    }
}

async function savePhotoComment() {
    const photo = currentEvent.photos[currentPhotoIndex];
    if (!photo) return;
    const commentInput = document.getElementById('lightboxCommentInput');
    if (!commentInput) return;
    const text = commentInput.value.trim();
    if (!text) {
        showToast('Enter a comment before saving.');
        return;
    }
    photo.comments = photo.comments || [];
    photo.comments.unshift({
        text,
        createdAt: new Date().toISOString()
    });
    commentInput.value = '';
    try {
        // Update in Firestore
        const snapshot = await db.collection(EVENTS_COLLECTION)
            .where('code', '==', currentEvent.code)
            .limit(1)
            .get();
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.update({ photos: currentEvent.photos });
            renderLightbox();
            showToast('Comment added.');
        }
    } catch (error) {
        console.error('Failed to save comment:', error);
        showToast('Failed to add comment');
    }
}

function changeLightboxPhoto(direction) {
    if (!currentEvent || !currentEvent.photos.length) return;
    currentPhotoIndex = (currentPhotoIndex + direction + currentEvent.photos.length) % currentEvent.photos.length;
    renderLightbox();
}

function renderLightbox() {
    const photo = currentEvent.photos[currentPhotoIndex];
    if (!photo) return;
    document.getElementById('lightboxImg').src = photo.data;
    document.getElementById('lightboxCaption').textContent = photo.caption || 'Add a caption to give context to this photo.';
    document.getElementById('lightboxLikeCount').textContent = `${photo.likes || 0} likes`;
    document.getElementById('lightboxComments').innerHTML = photo.comments && photo.comments.length ? photo.comments.map(c => `<div class="lightbox-comment-item"><span>${c.text}</span><small>${formatDate(c.createdAt)}</small></div>`).join('') : '<p class="lightbox-no-comments">No comments yet. Leave one to keep the story going.</p>';
    document.getElementById('lightbox').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// ===== Lightbox =====
function openLightbox(index) {
    currentPhotoIndex = index;
    renderLightbox();
}
function closeLightbox() {
    document.getElementById('lightbox').classList.remove('active');
    document.body.style.overflow = '';
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
}
function downloadPhoto() {
    const photo = currentEvent.photos[currentPhotoIndex];
    const link = document.createElement('a');
    link.href = photo.data;
    link.download = `pixdrop-${currentEvent.code}-${currentPhotoIndex + 1}.jpg`;
    link.click();
}
// Close lightbox on backdrop click
document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeLightbox();
    }
});
// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeLightbox();
        closeModal('qrModal');
        closeModal('passcodeModal');
        closeModal('uploaderModal');
    }
});
// ===== Initialize =====
async function appInitialize() {
    await loadEvents();
    await handleRoute();
}

window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', async () => {
    // Wait for Firebase to be initialized
    const checkFirebase = setInterval(() => {
        if (window.firebaseReady && window.db) {
            clearInterval(checkFirebase);
            appInitialize();
        }
    }, 50);
    
    // Safety timeout after 5 seconds
    setTimeout(() => {
        clearInterval(checkFirebase);
        if (!window.firebaseReady) {
            console.error('Firebase initialization timeout');
            showToast('Firebase not ready. Please refresh the page.');
        }
    }, 5000);
});
