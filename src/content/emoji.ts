// Temporary picture fallback while illustrations are missing (never reveals words/letters).
export const EMOJI: Record<string, string> = {
  dog: '🐶', cat: '🐱', cow: '🐮', lion: '🦁', elephant: '🐘', monkey: '🐵', rabbit: '🐰', bear: '🐻', duck: '🦆', frog: '🐸',
  fish: '🐠', owl: '🦉', horse: '🐴', sheep: '🐑', pig: '🐷', penguin: '🐧', tiger: '🐯', zebra: '🦓', giraffe: '🦒', hen: '🐔',
  parrot: '🦜', dolphin: '🐬', butterfly: '🦋', turtle: '🐢',
  apple: '🍎', banana: '🍌', orange: '🍊', grapes: '🍇', strawberry: '🍓', watermelon: '🍉', mango: '🥭', carrot: '🥕',
  broccoli: '🥦', tomato: '🍅', corn: '🌽', potato: '🥔', peas: '🫛', eggplant: '🍆', pumpkin: '🎃', cucumber: '🥒',
  'ice-cream': '🍦', jellyfish: '🪼', kite: '🪁', nest: '🪺', queen: '👑', umbrella: '☂️', van: '🚐', xylophone: '🎵', yoyo: '🪀',
  ball: '⚽', sun: '☀️', house: '🏠', clock: '🕒', gift: '🎁', pizza: '🍕', egg: '🥚', door: '🚪', starfish: '⭐',
  medal: '🏅', trophy: '🏆', chest: '💎', star: '🌟',
  'ellie-wave': '🐘', 'ellie-happy': '🐘', 'ellie-think': '🐘', 'ellie-cheer': '🐘', 'ellie-read': '🐘',
};
export const emojiFor = (src?: string) => (src ? EMOJI[src.split('/').pop()!.replace(/\.\w+$/, '')] : undefined);
