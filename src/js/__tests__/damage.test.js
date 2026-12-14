import { calcDamage } from '../damage';

describe('calcDamage', () => {
  test('урон = attack - defence, если это больше 10%', () => {
    const attacker = { attack: 40 };
    const target = { defence: 10 };
    expect(calcDamage(attacker, target)).toBe(30);
  });

  test('урон = 10% атаки, если defence слишком высокий', () => {
    const attacker = { attack: 40 };
    const target = { defence: 100 };
    expect(calcDamage(attacker, target)).toBe(4);
  });

  test('ровно на границе', () => {
    const attacker = { attack: 10 };
    const target = { defence: 9 };
    expect(calcDamage(attacker, target)).toBe(1);
  });
});