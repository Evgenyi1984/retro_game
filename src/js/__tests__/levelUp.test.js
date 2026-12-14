import Bowman from '../characters/Bowman';
import Daemon from '../characters/Daemon';

describe('levelUp', () => {
  test('health = level + 80, но не более 100', () => {
    const ch = new Bowman(1);
    ch.health = 10;
    ch.levelUp();
    expect(ch.health).toBe(81); // level стал 2, health = 1 + 80 = 81
    expect(ch.level).toBe(2);
  });

  test('health = level + 80 на каждом шаге, не более 100', () => {
  const ch = new Bowman(1);
  ch.health = 10;

  ch.levelUp(); // level 1 → 2, health = 1 + 80 = 81
  expect(ch.level).toBe(2);
  expect(ch.health).toBe(81);

  ch.levelUp(); // level 2 → 3, health = 2 + 80 = 82
  expect(ch.level).toBe(3);
  expect(ch.health).toBe(82);

  ch.levelUp(); // level 3 → 4, health = 3 + 80 = 83
  expect(ch.level).toBe(4);
  expect(ch.health).toBe(83);
});

  test('attack/defence растут от оставшейся жизни', () => {
    const ch = new Bowman(1);
    ch.health = 50; // 50% жизни
    const oldAttack = ch.attack;
    ch.levelUp();
    expect(ch.attack).toBe(Math.max(oldAttack, Math.round(oldAttack * (80 + 81) / 100)));
  });

  test('new Daemon(3) — уровень 3 и характеристики прокачаны', () => {
    const d1 = new Daemon(1);
    const d3 = new Daemon(3);
    expect(d3.level).toBe(3);
    expect(d3.attack).toBeGreaterThan(d1.attack);
    expect(d3.defence).toBeGreaterThan(d1.defence);
  });

  test('на 4-м уровне levelUp не меняет персонажа', () => {
    const ch = new Bowman(4);
    const before = { ...ch };
    ch.levelUp();
    expect(ch.level).toBe(4);
    expect(ch.attack).toBe(before.attack);
    expect(ch.defence).toBe(before.defence);
  });
});