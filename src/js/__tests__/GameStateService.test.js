import GameStateService from '../GameStateService';

describe('GameStateService', () => {
  test('save записывает состояние в storage', () => {
    const storage = { setItem: jest.fn(), getItem: jest.fn() };
    const service = new GameStateService(storage);
    const state = { turn: 'player', level: 1 };
    service.save(state);
    expect(storage.setItem).toHaveBeenCalledWith('state', JSON.stringify(state));
  });

  test('load возвращает распарсенное состояние', () => {
    const storage = {
      setItem: jest.fn(),
      getItem: jest.fn(() => JSON.stringify({ turn: 'computer', level: 2 })),
    };
    const service = new GameStateService(storage);
    const state = service.load();
    expect(state).toEqual({ turn: 'computer', level: 2 });
  });

  test('load выбрасывает ошибку при невалидном JSON', () => {
    const storage = {
      setItem: jest.fn(),
      getItem: jest.fn(() => 'not a json'),
    };
    const service = new GameStateService(storage);
    expect(() => service.load()).toThrow();
  });
});