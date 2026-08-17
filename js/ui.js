// ===== Auralis – UI Manager =====

const UI = {
    elements: {},

    init() {
        this.elements = {
            main: document.getElementById('mainContent'),
            playBtn: document.getElementById('playBtn'),
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            seekBar: document.getElementById('seekBar'),
            currentTime: document.getElementById('currentTime'),
            totalTime: document.getElementById('totalTime'),
            volumeSlider: document.getElementById('volumeSlider'),
            volumeBtn: document.getElementById('volumeBtn'),
            speedBtn: document.getElementById('speedBtn'),
            miniCover: document.getElementById('miniCover'),
            miniTitle: document.getElementById('miniTitle'),
            miniArtist: document.getElementById('miniArtist'),
            npCover: document.getElementById('npCover'),
            npTitle: document.getElementById('npTitle'),
            npArtist: document.getElementById('npArtist'),
            npFavorite: document.getElementById('npFavorite'),
            npShuffle: document.getElementById('npShuffle'),
            npRepeat: document.getElementById('npRepeat'),
            searchInput: document.getElementById('searchInput'),
            micBtn: document.getElementById('micBtn'),
            visitorCounter: document.getElementById('visitorCounter'),
            toastContainer: document.getElementById('toastContainer'),
            sidebar: document.getElementById('sidebar')
        };

        // Event listeners
        this.elements.playBtn.addEventListener('click', () => Player.togglePlay());
        this.elements.prevBtn.addEventListener('click', () => Player.previous());
        this.elements.nextBtn.addEventListener('click', () => Player.next());
        this.elements.seekBar.addEventListener('input', (e) => {
            Player.seek(parseFloat(e.target.value));
        });
        this.elements.volumeSlider.addEventListener('input', (e) => {
            Player.setVolume(parseFloat(e.target.value));
        });
        this.elements.volumeBtn.addEventListener('click', () => {
            if (Player.volume > 0) {
                Player.setVolume(0);
            } else {
                Player.setVolume(0.8);
            }
        });
        this.elements.speedBtn.addEventListener('click', () => {
            const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
            const current = Player.playbackRate;
            let next = speeds[0];
            for (let i = 0; i < speeds.length; i++) {
                if (speeds[i] === current) {
                    next = speeds[(i + 1) % speeds.length];
                    break;
                }
            }
            Player.setPlaybackRate(next);
        });
        this.elements.npFavorite.addEventListener('click', () => {
            if (!Player.currentSongId) return;
            App.toggleFavorite(Player.currentSongId);
        });
        this.elements.npShuffle.addEventListener('click', () => Player.toggleShuffle());
        this.elements.npRepeat.addEventListener('click', () => Player.toggleRepeat());

        // Sidebar navigation
        this.elements.sidebar.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const page = item.dataset.page;
                App.navigateTo(page);
            });
        });

        // Search
        this.elements.searchInput.addEventListener('input', (e) => {
            App.searchSongs(e.target.value);
        });

        // Voice search
        this.elements.micBtn.addEventListener('click', () => {
            App.startVoiceSearch();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return;
            switch (e.key) {
                case ' ': e.preventDefault(); Player.togglePlay(); break;
                case 'ArrowRight': Player.next(); break;
                case 'ArrowLeft': Player.previous(); break;
                case 'ArrowUp': Player.setVolume(Player.volume + 0.1); break;
                case 'ArrowDown': Player.setVolume(Player.volume - 0.1); break;
                case 'f': case 'F': if (Player.currentSongId) App.toggleFavorite(Player.currentSongId); break;
                case 's': case 'S': Player.toggleShuffle(); break;
                case 'r': case 'R': Player.toggleRepeat(); break;
                case 'm': case 'M': Player.setVolume(Player.volume > 0 ? 0 : 0.8); break;
            }
        });
    },

    renderPage(page, html) {
        this.elements.main.innerHTML = html;
        // Highlight nav
        this.elements.sidebar.querySelectorAll('.nav-item').forEach(el => {
            el.classList.toggle('active', el.dataset.page === page);
        });
    },

    updateNowPlaying(song) {
        if (!song) return;
        this.elements.npTitle.textContent = song.title;
        this.elements.npArtist.textContent = song.artist;
        const img = this.elements.npCover.querySelector('img');
        if (img) {
            img.src = song.coverPath || 'assets/images/placeholder.jpg';
            img.onerror = function() {
                this.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='%232a2f3f'/%3E%3Ctext x='50%25' y='50%25' font-size='40' text-anchor='middle' dy='.3em' fill='%239aa4bf'%3E🎵%3C/text%3E%3C/svg%3E";
            };
        }
        this.updateFavoriteButton(song.id);
    },

    updateMiniPlayer(song) {
        if (!song) return;
        this.elements.miniTitle.textContent = song.title;
        this.elements.miniArtist.textContent = song.artist;
        const img = this.elements.miniCover;
        if (img) {
            img.src = song.coverPath || 'assets/images/placeholder.jpg';
            img.onerror = function() {
                this.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect width='48' height='48' fill='%232a2f3f'/%3E%3Ctext x='50%25' y='50%25' font-size='20' text-anchor='middle' dy='.3em' fill='%239aa4bf'%3E🎵%3C/text%3E%3C/svg%3E";
            };
        }
    },

    updatePlayButton(isPlaying) {
        this.elements.playBtn.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    },

    updateCoverAnimation(isPlaying) {
        const cover = this.elements.npCover;
        cover.classList.toggle('playing', isPlaying);
    },

    updateSeekBar(percent, currentTime, duration) {
        this.elements.seekBar.value = percent;
        this.elements.currentTime.textContent = this.formatTime(currentTime);
        this.elements.totalTime.textContent = this.formatTime(duration);
    },

    updateDuration(duration) {
        this.elements.totalTime.textContent = this.formatTime(duration);
    },

    updateVolumeIcon(volume) {
        const icon = this.elements.volumeBtn.querySelector('i');
        if (volume === 0) {
            icon.className = 'fas fa-volume-mute';
        } else if (volume < 0.5) {
            icon.className = 'fas fa-volume-low';
        } else {
            icon.className = 'fas fa-volume-high';
        }
        this.elements.volumeSlider.value = volume;
    },

    updateSpeedButton(rate) {
        this.elements.speedBtn.textContent = rate + 'x';
    },

    updateShuffleButton(shuffle) {
        this.elements.npShuffle.classList.toggle('active', shuffle);
    },

    updateRepeatButton(repeat) {
        const btn = this.elements.npRepeat;
        btn.classList.remove('active');
        if (repeat === 1 || repeat === 2) btn.classList.add('active');
        const icons = ['fa-repeat', 'fa-repeat', 'fa-repeat-1'];
        btn.querySelector('i').className = `fas ${icons[repeat]}`;
    },

    updateFavoriteButton(songId) {
        const song = App.getSong(songId);
        if (!song) return;
        const icon = this.elements.npFavorite.querySelector('i');
        if (song.favorite) {
            icon.className = 'fas fa-heart';
            this.elements.npFavorite.classList.add('active');
        } else {
            icon.className = 'far fa-heart';
            this.elements.npFavorite.classList.remove('active');
        }
    },

    updateVisitorCount(count) {
        this.elements.visitorCounter.textContent = `🎧 ${count.toLocaleString()} sessions`;
    },

    formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    showToast(message, icon = '🎵') {
        const div = document.createElement('div');
        div.className = 'toast';
        div.innerHTML = `${icon} ${message}`;
        this.elements.toastContainer.appendChild(div);
        setTimeout(() => div.remove(), 2500);
    },

    setSearchQuery(query) {
        this.elements.searchInput.value = query;
    },

    getSearchQuery() {
        return this.elements.searchInput.value;
    },

    setMicListening(isListening) {
        this.elements.micBtn.classList.toggle('listening', isListening);
        this.elements.micBtn.title = isListening ? 'Listening...' : 'Voice Search';
    }
};
