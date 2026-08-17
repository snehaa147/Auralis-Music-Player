// ===== Auralis – Song Database =====
// All 15 songs with proper cover paths

const SONG_DATA = [
    {
        id: 1,
        title: "Judas",
        artist: "Lady Gaga",
        album: "Born This Way",
        genre: "Pop",
        duration: 249,
        audioPath: "assets/music/judas.mp3",
        coverPath: "assets/images/judas.jpg"
    },
    {
        id: 2,
        title: "Sunflower",
        artist: "Post Malone & Swae Lee",
        album: "Spider-Man: Into the Spider-Verse",
        genre: "Pop/Hip-Hop",
        duration: 158,
        audioPath: "assets/music/sunflower.mp3",
        coverPath: "assets/images/sunflower.jpg"
    },
    {
        id: 3,
        title: "All The Stars",
        artist: "Kendrick Lamar & SZA",
        album: "Black Panther",
        genre: "Hip-Hop",
        duration: 235,
        audioPath: "assets/music/allthestars.mp3",
        coverPath: "assets/images/allthestars.jpg"
    },
    {
        id: 4,
        title: "Dracula",
        artist: "Tame Impala",
        album: "Currents B-Sides",
        genre: "Psychedelic Rock",
        duration: 180,
        audioPath: "assets/music/dracula.mp3",
        coverPath: "assets/images/dracula.jpg"
    },
    {
        id: 5,
        title: "BOUNCY / BAD",
        artist: "ATEEZ",
        album: "THE WORLD EP.2 : OUTLAW",
        genre: "K-Pop",
        duration: 198,
        audioPath: "assets/music/bouncy.mp3",
        coverPath: "assets/images/bouncy.jpg"
    },
    {
        id: 6,
        title: "MONEY",
        artist: "LISA",
        album: "LALISA",
        genre: "K-Pop/Hip-Hop",
        duration: 168,
        audioPath: "assets/music/money.mp3",
        coverPath: "assets/images/money.jpg"
    },
    {
        id: 7,
        title: "STICKS & STONES / Stacks from All Sides",
        artist: "SKAI ISYOURGOD",
        album: "Sticks & Stones",
        genre: "Hip-Hop",
        duration: 210,
        audioPath: "assets/music/sticksstones.mp3",
        coverPath: "assets/images/sticksstones.jpg"
    },
    {
        id: 8,
        title: "Blueprint Supreme",
        artist: "SKAI ISYOURGOD & AR",
        album: "Blueprint Supreme",
        genre: "Hip-Hop",
        duration: 195,
        audioPath: "assets/music/blueprint.mp3",
        coverPath: "assets/images/blueprint.jpg"
    },
    {
        id: 9,
        title: "Blinding Lights",
        artist: "The Weeknd",
        album: "After Hours",
        genre: "Pop/Synthwave",
        duration: 200,
        audioPath: "assets/music/blindinglights.mp3",
        coverPath: "assets/images/blindinglights.jpg"
    },
    {
        id: 10,
        title: "Popular",
        artist: "The Weeknd, Playboi Carti & Madonna",
        album: "The Idol Vol. 1",
        genre: "Pop",
        duration: 215,
        audioPath: "assets/music/popular.mp3",
        coverPath: "assets/images/popular.jpg"
    },
    {
        id: 11,
        title: "São Paulo",
        artist: "The Weeknd & Anitta",
        album: "São Paulo (Single)",
        genre: "Pop/Funk",
        duration: 185,
        audioPath: "assets/music/saopaulo.mp3",
        coverPath: "assets/images/saopaulo.jpg"
    },
    {
        id: 12,
        title: "As It Was",
        artist: "Harry Styles",
        album: "Harry's House",
        genre: "Pop",
        duration: 167,
        audioPath: "assets/music/asitwas.mp3",
        coverPath: "assets/images/asitwas.jpg"
    },
    {
        id: 13,
        title: "Beggin'",
        artist: "Måneskin",
        album: "Chosen",
        genre: "Rock",
        duration: 195,
        audioPath: "assets/music/beggin.mp3",
        coverPath: "assets/images/beggin.jpg"
    },
    {
        id: 14,
        title: "Dai Dai",
        artist: "Shakira & Burna Boy",
        album: "Dai Dai (Single)",
        genre: "Pop/Afrobeat",
        duration: 210,
        audioPath: "assets/music/daidai.mp3",
        coverPath: "assets/images/daidai.jpg"
    },
    {
        id: 15,
        title: "Starboy",
        artist: "The Weeknd ft. Daft Punk",
        album: "Starboy",
        genre: "Pop/R&B",
        duration: 256,
        audioPath: "assets/music/starboy.mp3",
        coverPath: "assets/images/starboy.jpg"
    }
];

// Add additional properties (favorite and playCount)
SONG_DATA.forEach(song => {
    song.favorite = false;
    song.playCount = 0;
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SONG_DATA;
}
