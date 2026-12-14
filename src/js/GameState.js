export default class GameState {
  constructor() {
    this.turn = 'player';
    this.level = 1;
    this.maxScore = 0;
    this.characters = [];   // [{ type, level, attack, defence, health, position }, ...]
  }

  static from(object) {
    const state = new GameState();
    state.turn = object.turn ?? 'player';
    state.level = object.level ?? 1;
    state.maxScore = object.maxScore ?? 0;
    state.characters = Array.isArray(object.characters) ? object.characters : [];
    return state;
  }
}