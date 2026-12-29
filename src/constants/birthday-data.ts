import { BirthdayWish } from '@/types/birthday';

export const SPECIAL_BALLOON_ID = 'balloon-special';

export const SPECIAL_BALLOON_WISH: BirthdayWish = {
  id: SPECIAL_BALLOON_ID,
  isSpecial: true,
  title: 'Happy Birthday to My Little Star ⭐',
  message: 'Happy Birthday to My Little Star ⭐',
  subMessage:
    'Keep shining, my little sunshine. You make the world more beautiful just by being in it! ❤️',
  emoji: '👑',
  balloonColor: '#FFB6C1', // Glowing Rose Gold / Radiant Pink
  balloonDarkColor: '#E75480',
  highlightColor: '#FFF8F9',
  accentColor: '#FF69B4',
};

export const BALLOON_WISHES: BirthdayWish[] = [
  {
    id: 'balloon-1',
    message: 'You are a little bundle of happiness! 💗',
    emoji: '💗',
    balloonColor: '#FFB5D5', // Soft Candy Pink
    balloonDarkColor: '#F06292',
    highlightColor: '#FFF2F8',
    accentColor: '#EC407A',
  },
  {
    id: 'balloon-2',
    message: 'Never stop smiling, my sunshine! ☀️',
    emoji: '☀️',
    balloonColor: '#FFE57F', // Warm Sunshine Yellow
    balloonDarkColor: '#FFC107',
    highlightColor: '#FFFFFA',
    accentColor: '#FFA000',
  },
  {
    id: 'balloon-3',
    message: 'You make every moment special. ✨',
    emoji: '✨',
    balloonColor: '#B39DDB', // Gentle Lavender
    balloonDarkColor: '#7E57C2',
    highlightColor: '#F5EEFC',
    accentColor: '#9C27B0',
  },
  {
    id: 'balloon-4',
    message: 'May all your little dreams come true! 🌈',
    emoji: '🌈',
    balloonColor: '#80DEEA', // Soft Turquoise / Mint
    balloonDarkColor: '#00ACC1',
    highlightColor: '#EDFBFC',
    accentColor: '#0097A7',
  },
  {
    id: 'balloon-5',
    message: 'You are more precious than words can express. 🥹',
    emoji: '🥹',
    balloonColor: '#FFCDD2', // Gentle Peach Blossom
    balloonDarkColor: '#E57373',
    highlightColor: '#FFF7F8',
    accentColor: '#EF5350',
  },
  {
    id: 'balloon-6',
    message: 'Keep sparkling, my beautiful girl! ⭐',
    emoji: '⭐',
    balloonColor: '#CE93D8', // Dreamy Lilac
    balloonDarkColor: '#AB47BC',
    highlightColor: '#FBF2FD',
    accentColor: '#8E24AA',
  },
  {
    id: 'balloon-7',
    message: 'Your smile is my favourite sunshine. 🌻',
    emoji: '🌻',
    balloonColor: '#FFF59D', // Lemon Chiffon
    balloonDarkColor: '#FDD835',
    highlightColor: '#FFFFFC',
    accentColor: '#FBC02D',
  },
  {
    id: 'balloon-8',
    message: 'You deserve all the happiness in the world. 💕',
    emoji: '💕',
    balloonColor: '#F48FB1', // Rosy Pink
    balloonDarkColor: '#D81B60',
    highlightColor: '#FDF0F5',
    accentColor: '#C2185B',
  },
  {
    id: 'balloon-9',
    message: 'Always stay the wonderful person you are! 🦋',
    emoji: '🦋',
    balloonColor: '#90CAF9', // Sky Blue
    balloonDarkColor: '#42A5F5',
    highlightColor: '#F0F7FF',
    accentColor: '#1E88E5',
  },
  {
    id: 'balloon-10',
    message: 'You are loved more than you will ever know. ❤️',
    emoji: '❤️',
    balloonColor: '#EF9A9A', // Coral Rose
    balloonDarkColor: '#E53935',
    highlightColor: '#FFF2F2',
    accentColor: '#D32F2F',
  },
  {
    id: 'balloon-11',
    message: 'May your life be filled with endless adventures! 🎀',
    emoji: '🎀',
    balloonColor: '#A7FFEB', // Aquamarine / Mint
    balloonDarkColor: '#26A69A',
    highlightColor: '#F2FFF9',
    accentColor: '#00897B',
  },
  {
    id: 'balloon-12',
    message: 'My forever little superstar! 🌟',
    emoji: '🌟',
    balloonColor: '#FFCC80', // Apricot Peach
    balloonDarkColor: '#FB8C00',
    highlightColor: '#FFF8F0',
    accentColor: '#F57C00',
  },
];

export const ALL_BALLOON_WISHES: BirthdayWish[] = [
  ...BALLOON_WISHES,
  SPECIAL_BALLOON_WISH,
];

// Target Birthday: 24/04/2027 12:00 AM Midnight (month is 0-indexed: 3 = April)
export const SURPRISE_UNLOCK_TIMESTAMP = new Date(2027, 3, 24, 0, 0, 0).getTime();
