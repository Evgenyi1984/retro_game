import { formatCharacterInfo } from '../formatters';

describe('formatCharacterInfo', () => {
  test('формирует строку с характеристиками персонажа', () => {
    const character = { level: 1, attack: 10, defence: 40, health: 50 };
    const result = formatCharacterInfo`🎖${character.level} ⚔${character.attack} 🛡${character.defence} ❤${character.health}`;
    expect(result).toBe('🎖1 ⚔10 🛡40 ❤50');
  });

  test('работает для персонажа 3-го уровня', () => {
    const character = { level: 3, attack: 100, defence: 80, health: 75 };
    const result = formatCharacterInfo`🎖${character.level} ⚔${character.attack} 🛡${character.defence} ❤${character.health}`;
    expect(result).toBe('🎖3 ⚔100 🛡80 ❤75');
  });

  test('работает для произвольного количества подстановок', () => {
    const result = formatCharacterInfo`a${1}b${2}c${3}`;
    expect(result).toBe('a1b2c3');
  });
});