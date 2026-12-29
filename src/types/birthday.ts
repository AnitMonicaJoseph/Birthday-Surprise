export interface BirthdayWish {
  id: string;
  isSpecial?: boolean;
  title?: string;
  message: string;
  subMessage?: string;
  emoji: string;
  balloonColor: string;
  balloonDarkColor: string;
  highlightColor?: string;
  accentColor: string;
}

export interface FloatingElement {
  id: number;
  type: 'star' | 'heart' | 'sparkle';
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  size: number;
  color: string;
  delay: number;
  duration: number;
}
