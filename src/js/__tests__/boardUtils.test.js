import { chebyshevDistance, canMove, canAttack, toCoords, toIndex } from '../boardUtils';
import { MOVE_RANGE, ATTACK_RANGE } from '../constants';

describe('boardUtils', () => {
  test('toCoords / toIndex', () => {
    expect(toCoords(0)).toEqual({ row: 0, col: 0 });
    expect(toCoords(9)).toEqual({ row: 1, col: 1 });
    expect(toIndex(1, 1)).toBe(9);
  });

  test('chebyshevDistance', () => {
    expect(chebyshevDistance(0, 9)).toBe(1); // диагональ
    expect(chebyshevDistance(0, 8)).toBe(1); // вниз
    expect(chebyshevDistance(0, 10)).toBe(2); // две вправо-вниз
  });

  test('canMove — мечник ходит на 4', () => {
    expect(canMove(0, 4, MOVE_RANGE.swordsman)).toBe(true);
    expect(canMove(0, 5, MOVE_RANGE.swordsman)).toBe(false);
    expect(canMove(0, 0, MOVE_RANGE.swordsman)).toBe(false); // та же клетка
  });

  test('canMove — маг ходит на 1', () => {
    expect(canMove(0, 1, MOVE_RANGE.magician)).toBe(true);
    expect(canMove(0, 2, MOVE_RANGE.magician)).toBe(false);
  });

  test('canAttack — мечник бьёт на 1', () => {
    expect(canAttack(0, 1, ATTACK_RANGE.swordsman)).toBe(true);
    expect(canAttack(0, 2, ATTACK_RANGE.swordsman)).toBe(false);
  });

  test('canAttack — маг бьёт на 4', () => {
    expect(canAttack(0, 4, ATTACK_RANGE.magician)).toBe(true);
    expect(canAttack(0, 5, ATTACK_RANGE.magician)).toBe(false);
  });
});