// ===== Auralis – Application Core =====

const App = {
    songs: [],
    favorites: new Set(),
    recentlyPlayed: [],
    playlists: [],
    visitorCount: 0,
    currentPage: 'home',

    init() {
        console.log('Auralis initializing...');

        // 1. Load songs
        this.songs = SONG_DATA.map(song => ({
            ...song,
            favorite: false,
            playCount: 0
        }));

        console.log(`Loaded ${this.songs.length} songs`);

        // 2. Initialize UI BEFORE using UI elements
        UI.init();

        // 3. Load saved data
        const saved = Storage.load();

        if (saved) {
            this.favorites = new Set(saved.favorites || []);
            this.recentlyPlayed = Array.isArray(saved.recentlyPlayed)
                ? saved.recentlyPlayed
                : [];

            this.playlists = Array.isArray(saved.playlists)
                ? saved.playlists
                : [];

            this.visitorCount = Number(saved.visitorCount) || 0;

            // Restore song statistics
            if (Array.isArray(saved.songs)) {
                saved.songs.forEach(savedSong => {
                    const song = this.songs.find(s => s.id === savedSong.id);

                    if (song) {
                        song.playCount = Number(savedSong.playCount) || 0;
                        song.favorite = Boolean(savedSong.favorite);
                    }
                });
            }

            // Restore player settings
            Player.volume = saved.volume ?? 0.8;
            Player.playbackRate = saved.playbackRate ?? 1;
            Player.shuffle = Boolean(saved.shuffle);
            Player.repeat = Number(saved.repeat) || 0;
        }

        // 4. Sync favorites
        this.songs.forEach(song => {
            if (this.favorites.has(song.id)) {
                song.favorite = true;
            }
        });

        // 5. Initialize player
        Player.init();

        // 6. Update visitor count AFTER UI.init()
        this.visitorCount++;
        UI.updateVisitorCount(this.visitorCount);

        // Restore player UI settings
        UI.updateVolumeIcon(Player.volume);
        UI.updateSpeedButton(Player.playbackRate);
        UI.updateShuffleButton(Player.shuffle);
        UI.updateRepeatButton(Player.repeat);

        // 7. Render Home
        this.navigateTo('home');

        // 8. Save state
        Storage.save(this.getState());

        console.log('Auralis ready!');
    },

    getState() {
        return {
            favorites: [...this.favorites],
            recentlyPlayed: this.recentlyPlayed,
            playlists: this.playlists,
            visitorCount: this.visitorCount,

            volume: Player.volume,
            playbackRate: Player.playbackRate,
            shuffle: Player.shuffle,
            repeat: Player.repeat,

            songs: this.songs.map(song => ({
                id: song.id,
                playCount: song.playCount || 0,
                favorite: Boolean(song.favorite)
            }))
        };
    },

    getSongs() {
        return this.songs;
    },

    getSong(id) {
        return this.songs.find(song => Number(song.id) === Number(id));
    },

    getFirstSong() {
        return this.songs[0] || null;
    },

    navigateTo(page) {
        this.currentPage = page;

        const html = this.renderPage(page);
        UI.renderPage(page, html);
    },

    renderPage(page) {
        switch (page) {
            case 'home':
                return this.renderHome();

            case 'discover':
                return this.renderDiscover();

            case 'library':
                return this.renderLibrary();

            case 'favorites':
                return this.renderFavorites();

            case 'playlists':
                return this.renderPlaylists();

            case 'stats':
                return this.renderStats();

            default:
                return this.renderHome();
        }
    },

    renderHome() {
        const hour = new Date().getHours();

        let greeting;

        if (hour < 5) {
            greeting = 'Good Night';
        } else if (hour < 12) {
            greeting = 'Good Morning';
        } else if (hour < 17) {
            greeting = 'Good Afternoon';
        } else if (hour < 21) {
            greeting = 'Good Evening';
        } else {
            greeting = 'Good Night';
        }

        const recents = this.recentlyPlayed
            .slice(0, 6)
            .map(id => this.getSong(id))
            .filter(Boolean);

        const favorites = this.songs
            .filter(song => song.favorite)
            .slice(0, 6);

        return `
            <div class="greeting">
                <h2>${greeting}, Listener 🎧</h2>
                <p>What do you want to play?</p>
            </div>

            <div>
                <div class="section-title">Recently Played</div>

                <div class="card-grid">
                    ${
                        recents.length
                            ? recents.map(song => this.songCard(song)).join('')
                            : '<p style="color:var(--text2)">Your listening history will appear here 🎧</p>'
                    }
                </div>
            </div>

            <div>
                <div class="section-title">Favorites</div>

                <div class="card-grid">
                    ${
                        favorites.length
                            ? favorites.map(song => this.songCard(song)).join('')
                            : '<p style="color:var(--text2)">No favorites yet ❤️</p>'
                    }
                </div>
            </div>

            <div>
                <div class="section-title">Quick Access</div>

                <div class="card-grid">
                    ${this.quickCard('library', '📚', 'Library')}
                    ${this.quickCard('discover', '🌍', 'Discover')}
                    ${this.quickCard('playlists', '📁', 'Playlists')}
                    ${this.quickCard('stats', '📊', 'Stats')}
                </div>
            </div>
        `;
    },

    renderDiscover() {
        const genres = [
            ...new Set(this.songs.map(song => song.genre))
        ];

        let html = `
            <div class="section-title">Discover</div>

            <div class="card-grid">
        `;

        genres.forEach(genre => {
            const count = this.songs.filter(
                song => song.genre === genre
            ).length;

            html += `
                <div class="card">
                    <div
                        class="art"
                        style="
                            background:
                            linear-gradient(
                                135deg,
                                #2a2f3f,
                                #1a1f2f
                            );
                        "
                    >
                        🎵
                    </div>

                    <h4>${genre}</h4>
                    <p>${count} songs</p>
                </div>
            `;
        });

        html += `
            </div>

            <div class="section-title">All Songs</div>

            <div class="card-grid">
                ${this.songs.map(song => this.songCard(song)).join('')}
            </div>
        `;

        return html;
    },

    renderLibrary() {
        return `
            <div class="section-title">Library</div>

            <div class="card-grid">
                ${this.songs.map(song => this.songCard(song)).join('')}
            </div>
        `;
    },

    renderFavorites() {
        const favorites = this.songs.filter(song => song.favorite);

        return `
            <div class="section-title">
                Favorites ❤️
            </div>

            <div class="card-grid">
                ${
                    favorites.length
                        ? favorites.map(song => this.songCard(song)).join('')
                        : '<p style="color:var(--text2)">No favorites yet ❤️</p>'
                }
            </div>
        `;
    },

    renderPlaylists() {
        let html = `
            <div class="section-title">
                Playlists

                <button
                    style="
                        background:var(--accent);
                        border:none;
                        padding:5px 14px;
                        border-radius:30px;
                        color:#fff;
                        font-weight:600;
                        cursor:pointer;
                    "
                    onclick="window.createPlaylist()"
                >
                    + New
                </button>
            </div>
        `;

        if (!this.playlists.length) {
            html += `
                <p style="color:var(--text2)">
                    Create your first playlist 🎧
                </p>
            `;
        } else {
            html += `<div class="card-grid">`;

            this.playlists.forEach((playlist, index) => {
                html += `
                    <div class="card">

                        <div
                            class="art"
                            style="
                                background:
                                linear-gradient(
                                    135deg,
                                    #3b2f5a,
                                    #1e1a2e
                                );
                            "
                        >
                            📂
                        </div>

                        <h4>${this.escapeHTML(playlist.name)}</h4>

                        <p>
                            ${playlist.songs.length} songs
                        </p>

                        <div
                            style="
                                display:flex;
                                gap:6px;
                                margin-top:6px;
                            "
                        >

                            <button
                                onclick="window.playPlaylist(${index})"
                                style="
                                    background:var(--accent);
                                    border:none;
                                    padding:4px 12px;
                                    border-radius:20px;
                                    color:#fff;
                                    cursor:pointer;
                                "
                            >
                                ▶
                            </button>

                            <button
                                onclick="window.deletePlaylist(${index})"
                                style="
                                    background:transparent;
                                    border:none;
                                    color:#ff6b6b;
                                    cursor:pointer;
                                "
                            >
                                🗑️
                            </button>

                        </div>

                    </div>
                `;
            });

            html += `</div>`;
        }

        return html;
    },

    renderStats() {
        const totalPlayed = this.songs.reduce(
            (total, song) => total + (song.playCount || 0),
            0
        );

        const topSong = this.songs.reduce(
            (best, song) =>
                (song.playCount || 0) > (best.playCount || 0)
                    ? song
                    : best,
            {
                title: '—',
                artist: '—',
                playCount: 0
            }
        );

        const favoriteCount = this.songs.filter(
            song => song.favorite
        ).length;

        return `
            <div class="section-title">
                📊 Listening Stats
            </div>

            <div
                style="
                    display:grid;
                    grid-template-columns:
                        repeat(2, minmax(0, 1fr));
                    gap:14px;
                    background:var(--glass);
                    padding:18px;
                    border-radius:20px;
                "
            >

                <div>
                    <strong>Songs Played</strong>
                    <br>
                    ${totalPlayed}
                </div>

                <div>
                    <strong>Favorites</strong>
                    <br>
                    ${favoriteCount}
                </div>

                <div>
                    <strong>Top Song</strong>
                    <br>
                    ${this.escapeHTML(topSong.title)}
                </div>

                <div>
                    <strong>Playlists</strong>
                    <br>
                    ${this.playlists.length}
                </div>

                <div>
                    <strong>Recently Played</strong>
                    <br>
                    ${this.recentlyPlayed.length}
                </div>

                <div>
                    <strong>Visits</strong>
                    <br>
                    ${this.visitorCount}
                </div>

            </div>
        `;
    },

    songCard(song) {
        if (!song) return '';

        const safeTitle = this.escapeHTML(song.title);
        const safeArtist = this.escapeHTML(song.artist);

        const coverHTML = song.coverPath
            ? `
                <img
                    src="${song.coverPath}"
                    alt="${safeTitle}"
                    loading="lazy"
                    onerror="
                        this.onerror=null;
                        this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect width=%22200%22 height=%22200%22 fill=%22%232a2f3f%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2240%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%239aa4bf%22%3E🎵%3C/text%3E%3C/svg%3E';
                    "
                />
            `
            : '🎵';

        return `
            <div
                class="card"
                data-id="${song.id}"
                onclick="window.playSongById(${song.id})"
            >

                <div class="art">
                    ${coverHTML}
                </div>

                <h4>${safeTitle}</h4>

                <p>${safeArtist}</p>

                <div class="play-overlay">
                    <i class="fas fa-play-circle"></i>
                </div>

            </div>
        `;
    },

    quickCard(page, icon, label) {
        return `
            <div
                class="card"
                onclick="window.navigateTo('${page}')"
            >

                <div
                    class="art"
                    style="
                        background:
                        linear-gradient(
                            135deg,
                            var(--accent),
                            #f472b6
                        );
                        font-size:2.2rem;
                    "
                >
                    ${icon}
                </div>

                <h4>${label}</h4>

            </div>
        `;
    },

    addRecentlyPlayed(songId) {
        this.recentlyPlayed =
            this.recentlyPlayed.filter(id => id !== songId);

        this.recentlyPlayed.unshift(songId);

        if (this.recentlyPlayed.length > 30) {
            this.recentlyPlayed.pop();
        }

        Storage.save(this.getState());

        if (this.currentPage === 'home') {
            this.navigateTo('home');
        }
    },

    incrementPlayCount(songId) {
        const song = this.getSong(songId);

        if (!song) return;

        song.playCount =
            (song.playCount || 0) + 1;

        Storage.save(this.getState());
    },

    toggleFavorite(songId) {
        const song = this.getSong(songId);

        if (!song) return;

        song.favorite = !song.favorite;

        if (song.favorite) {
            this.favorites.add(songId);

            UI.showToast(
                'Added to Favorites',
                '❤️'
            );
        } else {
            this.favorites.delete(songId);

            UI.showToast(
                'Removed from Favorites',
                '💔'
            );
        }

        UI.updateFavoriteButton(songId);

        Storage.save(this.getState());

        if (
            this.currentPage === 'favorites' ||
            this.currentPage === 'home'
        ) {
            this.navigateTo(this.currentPage);
        }
    },

    searchSongs(query) {
        const q = query.toLowerCase().trim();

        if (!q) {
            this.navigateTo(this.currentPage);
            return;
        }

        const results = this.songs.filter(song =>
            song.title.toLowerCase().includes(q) ||
            song.artist.toLowerCase().includes(q) ||
            song.album.toLowerCase().includes(q) ||
            song.genre.toLowerCase().includes(q)
        );

        const html = `
            <div class="section-title">
                Search Results for "${this.escapeHTML(query)}"
            </div>

            <div class="card-grid">

                ${
                    results.length
                        ? results.map(song => this.songCard(song)).join('')
                        : `
                            <div style="
                                color:var(--text2);
                                padding:30px;
                            ">
                                🔍 No songs found.
                            </div>
                        `
                }

            </div>
        `;

        UI.renderPage('search', html);
    },

    startVoiceSearch() {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            UI.showToast(
                'Voice search is not supported in this browser',
                '⚠️'
            );
            return;
        }

        const recognition = new SpeechRecognition();

        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        UI.setMicListening(true);

        UI.showToast(
            'Listening... Speak now',
            '🎤'
        );

        recognition.onresult = event => {
            const transcript =
                event.results[0][0].transcript
                    .trim();

            UI.setMicListening(false);
            UI.setSearchQuery(transcript);

            const lower =
                transcript.toLowerCase();

            if (lower.startsWith('play ')) {
                const searchTerm =
                    lower
                        .replace(/^play\s+/i, '')
                        .trim();

                const song =
                    this.findBestSong(searchTerm);

                if (song) {
                    Player.loadSong(song.id, true);

                    UI.showToast(
                        `Playing ${song.title}`,
                        '▶️'
                    );

                    return;
                }
            }

            this.searchSongs(transcript);

            UI.showToast(
                `Searched: "${transcript}"`,
                '🔍'
            );
        };

        recognition.onerror = event => {
            console.warn(
                'Speech recognition error:',
                event.error
            );

            UI.setMicListening(false);

            UI.showToast(
                'Voice search failed. Please try again.',
                '⚠️'
            );
        };

        recognition.onend = () => {
            UI.setMicListening(false);
        };

        try {
            recognition.start();
        } catch (error) {
            console.warn(
                'Could not start voice recognition:',
                error
            );

            UI.setMicListening(false);
        }
    },

    findBestSong(query) {
        const q = query.toLowerCase().trim();

        if (!q) return null;

        // Exact title
        let song = this.songs.find(
            s => s.title.toLowerCase() === q
        );

        if (song) return song;

        // Title contains query
        song = this.songs.find(
            s => s.title.toLowerCase().includes(q)
        );

        if (song) return song;

        // Artist contains query
        song = this.songs.find(
            s => s.artist.toLowerCase().includes(q)
        );

        return song || null;
    },

    createPlaylist(name) {
        if (!name) {
            name = prompt('Enter playlist name:');
        }

        if (!name || !name.trim()) return;

        this.playlists.push({
            name: name.trim(),
            songs: []
        });

        Storage.save(this.getState());

        this.navigateTo('playlists');

        UI.showToast(
            `Created "${name.trim()}" playlist`,
            '📁'
        );
    },

    deletePlaylist(index) {
        if (!this.playlists[index]) return;

        const confirmed =
            confirm('Delete this playlist?');

        if (!confirmed) return;

        const name =
            this.playlists[index].name;

        this.playlists.splice(index, 1);

        Storage.save(this.getState());

        this.navigateTo('playlists');

        UI.showToast(
            `Deleted "${name}"`,
            '🗑️'
        );
    },

    playPlaylist(index) {
        const playlist =
            this.playlists[index];

        if (!playlist) return;

        if (!playlist.songs.length) {
            UI.showToast(
                'Playlist is empty',
                '⚠️'
            );
            return;
        }

        Player.queue =
            playlist.songs.filter(
                id => this.getSong(id)
            );

        Player.queueIndex = 0;

        if (Player.queue.length) {
            Player.loadSong(
                Player.queue[0],
                true
            );
        }

        UI.showToast(
            `Playing playlist: ${playlist.name}`,
            '🎵'
        );
    },

    addToPlaylist(songId, playlistIndex) {
        const playlist =
            this.playlists[playlistIndex];

        if (!playlist) return;

        if (!playlist.songs.includes(songId)) {
            playlist.songs.push(songId);

            Storage.save(this.getState());

            UI.showToast(
                `Added to "${playlist.name}"`,
                '📁'
            );
        }
    },

    globalPlaySongById(songId) {
        Player.loadSong(
            Number(songId),
            true
        );
    },

    globalNavigateTo(page) {
        this.navigateTo(page);
    },

    globalCreatePlaylist() {
        this.createPlaylist();
    },

    globalPlayPlaylist(index) {
        this.playPlaylist(index);
    },

    globalDeletePlaylist(index) {
        this.deletePlaylist(index);
    },

    escapeHTML(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
};


// ===== Expose globals =====

window.App = App;
window.Player = Player;
window.UI = UI;

window.playSongById = id =>
    App.globalPlaySongById(id);

window.navigateTo = page =>
    App.globalNavigateTo(page);

window.createPlaylist = () =>
    App.globalCreatePlaylist();

window.playPlaylist = index =>
    App.globalPlayPlaylist(index);

window.deletePlaylist = index =>
    App.globalDeletePlaylist(index);


// ===== Initialize App =====

document.addEventListener(
    'DOMContentLoaded',
    () => {
        try {
            App.init();
        } catch (error) {
            console.error(
                'Auralis failed to initialize:',
                error
            );

            const main =
                document.getElementById('mainContent');

            if (main) {
                main.innerHTML = `
                    <div style="
                        display:flex;
                        flex-direction:column;
                        justify-content:center;
                        align-items:center;
                        height:100%;
                        padding:30px;
                        text-align:center;
                        color:var(--text2);
                    ">
                        <h2 style="color:#ff6b6b;">
                            ⚠️ Auralis could not load
                        </h2>

                        <p>
                            Please open the browser console
                            (F12) to see the error.
                        </p>

                        <button
                            onclick="location.reload()"
                            style="
                                margin-top:15px;
                                padding:10px 20px;
                                border:none;
                                border-radius:20px;
                                background:var(--accent);
                                color:white;
                                cursor:pointer;
                            "
                        >
                            Reload Auralis
                        </button>
                    </div>
                `;
            }
        }
    }
);
