// ===== Auralis – Audio Player =====

const Player = {
    audio: new Audio(),

    currentSongId: null,
    isPlaying: false,

    volume: 0.8,
    shuffle: false,
    repeat: 0,
    playbackRate: 1,

    queue: [],
    queueIndex: -1,

    initialized: false,

    init() {
        if (this.initialized) return;

        this.initialized = true;

        this.audio.volume = this.volume;
        this.audio.playbackRate = this.playbackRate;

        this.audio.addEventListener(
            'timeupdate',
            () => this.onTimeUpdate()
        );

        this.audio.addEventListener(
            'ended',
            () => this.onEnded()
        );

        this.audio.addEventListener(
            'loadedmetadata',
            () => this.onMetadataLoaded()
        );

        this.audio.addEventListener(
            'play',
            () => {
                this.isPlaying = true;

                UI.updatePlayButton(true);
                UI.updateCoverAnimation(true);
            }
        );

        this.audio.addEventListener(
            'pause',
            () => {
                this.isPlaying = false;

                UI.updatePlayButton(false);
                UI.updateCoverAnimation(false);
            }
        );

        this.audio.addEventListener(
            'error',
            () => {
                this.isPlaying = false;

                UI.updatePlayButton(false);
                UI.updateCoverAnimation(false);

                console.error(
                    'Audio failed:',
                    this.audio.error
                );

                UI.showToast(
                    'Unable to play this audio file',
                    '⚠️'
                );
            }
        );

        this.audio.addEventListener(
            'volumechange',
            () => {
                UI.updateVolumeIcon(
                    this.audio.volume
                );
            }
        );
    },

    loadSong(songId, autoplay = true) {
        const song = App.getSong(songId);

        if (!song) {
            console.warn(
                'Song not found:',
                songId
            );
            return;
        }

        console.log(
            'Loading song:',
            song.title,
            song.audioPath
        );

        this.pause();

        this.currentSongId = song.id;

        this.audio.src = song.audioPath;
        this.audio.volume = this.volume;
        this.audio.playbackRate =
            this.playbackRate;

        UI.updateNowPlaying(song);
        UI.updateMiniPlayer(song);

        UI.updateSeekBar(
            0,
            0,
            0
        );

        this.audio.load();

        App.addRecentlyPlayed(song.id);
        App.incrementPlayCount(song.id);

        Storage.save(
            App.getState()
        );

        if (autoplay) {
            this.play();
        }
    },

    async play() {
        if (!this.currentSongId) {
            const first =
                App.getFirstSong();

            if (!first) {
                UI.showToast(
                    'No songs available',
                    '⚠️'
                );
                return;
            }

            this.loadSong(
                first.id,
                true
            );

            return;
        }

        try {
            await this.audio.play();

            this.isPlaying = true;

            UI.updatePlayButton(true);
            UI.updateCoverAnimation(true);

        } catch (error) {
            this.isPlaying = false;

            UI.updatePlayButton(false);
            UI.updateCoverAnimation(false);

            console.error(
                'Playback failed:',
                error
            );

            UI.showToast(
                'Could not play the song',
                '⚠️'
            );
        }
    },

    pause() {
        this.audio.pause();

        this.isPlaying = false;

        UI.updatePlayButton(false);
        UI.updateCoverAnimation(false);
    },

    togglePlay() {
        if (!this.currentSongId) {
            const first =
                App.getFirstSong();

            if (first) {
                this.loadSong(
                    first.id,
                    true
                );
            }

            return;
        }

        if (
            this.audio.paused ||
            !this.isPlaying
        ) {
            this.play();
        } else {
            this.pause();
        }
    },

    next() {
        // Playlist / manual queue
        if (
            this.queue.length > 0 &&
            this.queueIndex <
                this.queue.length - 1
        ) {
            this.queueIndex++;

            this.loadSong(
                this.queue[this.queueIndex],
                true
            );

            return;
        }

        // Shuffle
        if (this.shuffle) {
            this.buildShuffleQueue();

            if (this.queue.length > 0) {
                this.queueIndex = 0;

                this.loadSong(
                    this.queue[0],
                    true
                );
            }

            return;
        }

        const songs =
            App.getSongs();

        const currentIndex =
            songs.findIndex(
                song =>
                    song.id ===
                    this.currentSongId
            );

        // Repeat ALL
        if (
            currentIndex ===
            songs.length - 1
        ) {
            if (this.repeat === 1) {
                this.loadSong(
                    songs[0].id,
                    true
                );
            }

            return;
        }

        if (currentIndex >= 0) {
            this.loadSong(
                songs[currentIndex + 1].id,
                true
            );
        }
    },

    previous() {
        const songs =
            App.getSongs();

        const currentIndex =
            songs.findIndex(
                song =>
                    song.id ===
                    this.currentSongId
            );

        if (currentIndex <= 0) {
            this.audio.currentTime = 0;
            return;
        }

        this.loadSong(
            songs[currentIndex - 1].id,
            true
        );
    },

    seek(percent) {
        if (
            !this.audio.duration ||
            isNaN(this.audio.duration)
        ) {
            return;
        }

        const safePercent =
            Math.min(
                100,
                Math.max(0, percent)
            );

        this.audio.currentTime =
            (safePercent / 100) *
            this.audio.duration;
    },

    setVolume(value) {
        this.volume =
            Math.min(
                1,
                Math.max(
                    0,
                    Number(value)
                )
            );

        this.audio.volume =
            this.volume;

        UI.updateVolumeIcon(
            this.volume
        );

        Storage.save(
            App.getState()
        );
    },

    setPlaybackRate(rate) {
        this.playbackRate =
            Number(rate);

        this.audio.playbackRate =
            this.playbackRate;

        UI.updateSpeedButton(
            this.playbackRate
        );

        Storage.save(
            App.getState()
        );
    },

    toggleShuffle() {
        this.shuffle =
            !this.shuffle;

        if (this.shuffle) {
            this.buildShuffleQueue();
        } else {
            this.queue = [];
            this.queueIndex = -1;
        }

        UI.updateShuffleButton(
            this.shuffle
        );

        Storage.save(
            App.getState()
        );

        UI.showToast(
            this.shuffle
                ? 'Shuffle On'
                : 'Shuffle Off',
            '🔀'
        );
    },

    toggleRepeat() {
        this.repeat =
            (this.repeat + 1) % 3;

        UI.updateRepeatButton(
            this.repeat
        );

        Storage.save(
            App.getState()
        );

        const labels = [
            'Repeat Off',
            'Repeat All',
            'Repeat One'
        ];

        UI.showToast(
            labels[this.repeat],
            '🔁'
        );
    },

    buildShuffleQueue() {
        const songs =
            App.getSongs();

        let ids =
            songs.map(song => song.id);

        // Remove current song
        ids = ids.filter(
            id =>
                id !==
                this.currentSongId
        );

        // Fisher-Yates shuffle
        for (
            let i = ids.length - 1;
            i > 0;
            i--
        ) {
            const j =
                Math.floor(
                    Math.random() *
                    (i + 1)
                );

            [
                ids[i],
                ids[j]
            ] = [
                ids[j],
                ids[i]
            ];
        }

        this.queue = ids;

        // Start at the first shuffled song
        this.queueIndex = -1;
    },

    onTimeUpdate() {
        if (
            !this.audio.duration ||
            isNaN(this.audio.duration)
        ) {
            return;
        }

        const percent =
            (
                this.audio.currentTime /
                this.audio.duration
            ) * 100;

        UI.updateSeekBar(
            percent,
            this.audio.currentTime,
            this.audio.duration
        );
    },

    onEnded() {
        this.isPlaying = false;

        UI.updatePlayButton(false);
        UI.updateCoverAnimation(false);

        // Repeat ONE
        if (this.repeat === 2) {
            this.audio.currentTime = 0;
            this.play();
            return;
        }

        this.next();
    },

    onMetadataLoaded() {
        if (
            this.audio.duration &&
            !isNaN(this.audio.duration)
        ) {
            UI.updateDuration(
                this.audio.duration
            );
        }
    },

    getCurrentSong() {
        return App.getSong(
            this.currentSongId
        );
    }
};
