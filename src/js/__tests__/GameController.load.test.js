import GameController from '../GameController';
import GamePlay from '../GamePlay';

jest.mock('../GamePlay', () => ({
  showError: jest.fn(),
  showMessage: jest.fn(),
}));

describe('GameController.loadGame', () => {
  const makeGamePlay = () => ({
    drawUi: jest.fn(),
    addCellClickListener: jest.fn(),
    addCellEnterListener: jest.fn(),
    addCellLeaveListener: jest.fn(),
    addSaveGameListener: jest.fn(),
    addLoadGameListener: jest.fn(),
    addNewGameListener: jest.fn(),
    redrawPositions: jest.fn(),
  });

  test('при неуспешной загрузке показывает ошибку через GamePlay.showError', () => {
    const gamePlay = makeGamePlay();
    const stateService = {
      save: jest.fn(),
      load: jest.fn(() => {
        throw new Error('Invalid state');
      }),
    };

    const controller = new GameController(gamePlay, stateService);
    controller.loadGame();

    expect(GamePlay.showError).toHaveBeenCalled();
  });

  test('при успешной загрузке не показывает ошибку', () => {
    const gamePlay = makeGamePlay();
    const stateService = {
      save: jest.fn(),
      load: jest.fn(() => ({
        turn: 'player',
        level: 1,
        maxScore: 0,
        characters: [],
      })),
    };

    GamePlay.showError.mockClear();

    const controller = new GameController(gamePlay, stateService);
    controller.loadGame();

    expect(GamePlay.showError).not.toHaveBeenCalled();
    expect(GamePlay.showMessage).toHaveBeenCalled();
  });
});