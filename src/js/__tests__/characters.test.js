import Character from '../Character';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';
import Vampire from '../characters/Vampire';
import Undead from '../characters/Undead';
import Daemon from '../characters/Daemon';

describe('Character', () => {
  test('нельзя создать Character напрямую', () => {
    expect(() => new Character(1)).toThrow();
  });

  test('наследники создаются без ошибок', () => {
    expect(() => new Bowman(1)).not.toThrow();
    expect(() => new Swordsman(1)).not.toThrow();
    expect(() => new Magician(1)).not.toThrow();
    expect(() => new Vampire(1)).not.toThrow();
    expect(() => new Undead(1)).not.toThrow();
    expect(() => new Daemon(1)).not.toThrow();
  });
});

describe('характеристики 1-го уровня', () => {
  test.each([
    [Bowman, 'bowman', 25, 25],
    [Swordsman, 'swordsman', 40, 10],
    [Magician, 'magician', 10, 40],
    [Vampire, 'vampire', 25, 25],
    [Undead, 'undead', 40, 10],
    [Daemon, 'daemon', 10, 10],
  ])('%p', (Class, type, attack, defence) => {
    const ch = new Class(1);
    expect(ch.type).toBe(type);
    expect(ch.attack).toBe(attack);
    expect(ch.defence).toBe(defence);
    expect(ch.level).toBe(1);
    expect(ch.health).toBe(50);
  });
});