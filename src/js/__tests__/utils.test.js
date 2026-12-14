import { calcTileType } from '../utils';

describe('calcTileType', () => {
  const size = 8;

  test('top-left', () => {
    expect(calcTileType(0, size)).toBe('top-left');
  });

  test('top-right', () => {
    expect(calcTileType(size - 1, size)).toBe('top-right');
  });

  test('top', () => {
    expect(calcTileType(3, size)).toBe('top');
  });

  test('bottom-left', () => {
    expect(calcTileType(size * (size - 1), size)).toBe('bottom-left');
  });

  test('bottom-right', () => {
    expect(calcTileType(size * size - 1, size)).toBe('bottom-right');
  });

  test('bottom', () => {
    expect(calcTileType(size * (size - 1) + 3, size)).toBe('bottom');
  });

  test('left', () => {
    expect(calcTileType(size, size)).toBe('left');
  });

  test('right', () => {
    expect(calcTileType(size * 2 - 1, size)).toBe('right');
  });

  test('center', () => {
    expect(calcTileType(size + 3, size)).toBe('center');
  });

  test('неквадратное поле тоже работает', () => {
    // для 4x4 — проверяем углы
    expect(calcTileType(0, 4)).toBe('top-left');
    expect(calcTileType(15, 4)).toBe('bottom-right');
  });
});