"use strict";
/* What you'd want to change: the note, the music, the look and when each stage happens. */

const BIRTHDAY = [12, 9];         // her birthday (month, day): each year's order of daily notes starts from it
// where the site is on GitHub ("owner/repo"): on each birthday it looks up which messages there were then
const GITHUB_REPO = "nhannhuthung/hoangthaomy09122004";
// her time zone, in hours from UTC (Vietnam: 7). Each year is made of the messages committed by the end of her
// birthday there - the same moment on every phone and computer, wherever it is
const HER_TIME_ZONE = 7;
// the effect on a note's [marked] words, by day ("month-day"): party, christmas, newyear, pink or chalk (other days: pink)
const NOTE_EFFECTS = { "12-9": "party", "12-24": "christmas", "12-25": "christmas", "12-31": "newyear", "1-1": "newyear", "3-8": "pink", "10-20": "pink",
                       "11-20": "chalk" };
// a background on special days ("month-day"): confetti, fireworks, santa, lanterns or fullmarks (from T_BACKDROP on)
const DAY_BACKDROPS = { "12-9": "confetti", "12-24": "santa", "12-25": "santa", "12-31": "fireworks", "1-1": "fireworks",
                        "3-8": "lanterns", "10-20": "lanterns", "11-20": "fullmarks" };
const LINE_DELAY = 1.0;          // pause (s) after a line has typed out, before the next one starts
const TYPE_SPEED_MIN = 12;       // letters per second the note types at ...
const TYPE_TIME_MAX = 12;        // ... but a long note types faster, so it never takes longer than this (s) to type out
const MESSAGE_PK = 26;           // size of the note in a 965 px tall window (it scales with the window)
const GRID_ROWS = 90;            // rows of characters to fit in the window - more = finer
const GLOW = 0.55;               // the soft glow around the characters (0 = none)
// the roses' colours: from her birthday they turn from one to the next, a little each day, reaching the next one
// every SHADE_DAYS days, then round again (until her birthday they keep the first). Spinning the bouquet a whole turn
// to the right moves them on to the next colour, to the left back to the one before; the phone remembers, and the
// next day goes on from there. A colour is one "#hex", or four:
// the shades of the four kinds of rose - lighter, main, darker, warmer - like the four purples they have now.
// They go round like a rainbow (from the sky blue back to the purple)
const ROSE_COLORS = [
  "#ac40e0",                                       // purple: the roses as they are now
  ["#f48fb1", "#de3163", "#a8183f", "#cf2f86"],    // cerise
  ["#ffa040", "#ff7a00", "#e65100", "#ff5e1a"],    // orange (light orange, orange, deep orange, red orange)
  ["#fff35c", "#ffe500", "#e0c800", "#f0f030"],    // lemon yellow - greener than the bow's gold
  ["#a6f03c", "#7fd11b", "#4fa30f", "#c5e83a"],    // lime green - yellower than the leaves, so it stands out (light, lime, deep, chartreuse)
  ["#7aa3f3", "#87ceeb", "#2a6cc4", "#3fb6cf"],    // sky blue (periwinkle, sky blue, deeper blue, turquoise)
];
const SHADE_DAYS = 1;            // days from one colour to the next (1: a new colour every day)
// TEMPORARY, for reviewing the colours: each day of the cycle goes by in this many seconds, from her birthday on.
// Set it back to 0 before you push!
const COLOR_REVIEW = 0;
const SHOW_STATS = true;         // the status lines at the bottom and the timer at the top
// the song, looping ("" = no music) - from the music folder, next to index.html
const MUSIC_FILE = "music/Harry Styles - Coming Up Roses - short.mp3";
// a different song on some days ("month-day"), e.g. "12-25": "music/christmas.mp3"; "" = the usual song above
// (a song that can't be found plays the usual one instead)
const DAY_MUSIC = { "12-24": "music/Wham - Last Christmas - short.mp3",
                    "12-25": "music/Công Thành, Lynn - Feliz Navidad - short.mp3", 
                    "12-31": "music/Madelynn - Chào Mừng Năm Mới - short.mp3", 
                    "1-1": "music/ABBA - Happy New Year - short.mp3" };
const MUSIC_VOLUME = 0.6;        // 0 .. 1

const T_GROW = [0.0, 1.8];       // the stems grow from the bottom up, sparkling stars leading them
const T_TOP = [1.8, 2.8];        // at the top the stars spread out and draw the top: foliage and buds
const T_PAPER = [2.8, 3.9];      // the wrap blows out like a skirt ...
const T_BOW = [2.8, 3.6];        // ... and the bow pops up with it
const T_BLOOM = 4.0;             // the rose on top opens, then the ring round it, then the outer ring ...
const TIER_GAP = 1.6;            // ... each ring that much later
const OPEN = 3.0;                // seconds it takes one rose to open
const T_SPIN = 11.4, SPIN = 0.22, SPIN_PERIOD = 13.0;   // then the bouquet swings gently
const T_BACKDROP = 11.4;         // the special days' background starts: confetti, fireworks, Santa, lanterns, full marks
const T_HINT = [13.5, 19.5];     // the "drag to spin" hint at the top (until she has turned the bouquet once)
const T_MSG = 11.8;              // the note starts typing
const T_FALL = 12.4;             // petals start drifting down
const FADE_IN = 0.35;            // seconds each new bit takes to fade in

const WAIST_Y = -0.78, BOTTOM_Y = -1.22, TOP_Y = 0.3, DOME = [0, -0.5, 0];
const REDUCED_MOTION = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const CHANGE_RATE = REDUCED_MOTION ? 0.8 : 2.5;   // how often (per second) a cell picks a new letter
