import { characterGenerator, generateTeam } from '../generators';
import Team from '../Team';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';

const playerTypes = [Bowman, Swordsman, Magician];

describe('characterGenerator', () => {
  test('бесконечно выдаёт персонажей из allowedTypes', () => {
    const gen = characterGenerator(playerTypes, 2);
    for (let i = 0; i < 20; i++) {
      const ch = gen.next().value;
      expect(playerTypes.some((Cls) => ch instanceof Cls)).toBe(true);
    }
  });

  test('уровень в диапазоне 1..maxLevel', () => {
    const gen = characterGenerator(playerTypes, 3);
    for (let i = 0; i < 50; i++) {
      const level = gen.next().value.level;
      expect(level).toBeGreaterThanOrEqual(1);
      expect(level).toBeLessThanOrEqual(3);
    }
  });
});

describe('generateTeam', () => {
  test('возвращает Team с нужным количеством персонажей', () => {
    const team = generateTeam(playerTypes, 3, 4);
    expect(team).toBeInstanceOf(Team);
    expect(team.characters).toHaveLength(4);
  });

  test('уровни в диапазоне 1..maxLevel', () => {
    const team = generateTeam(playerTypes, 2, 10);
    team.characters.forEach((ch) => {
      expect(ch.level).toBeGreaterThanOrEqual(1);
      expect(ch.level).toBeLessThanOrEqual(2);
    });
  });
});