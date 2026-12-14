import { themes } from './themes';
import { generateTeam } from './generators';
import { formatCharacterInfo } from './formatters';
import PositionedCharacter from './PositionedCharacter';
import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';
import GameState from './GameState';
import GamePlay from './GamePlay';
import { MOVE_RANGE, ATTACK_RANGE } from './constants';
import { canMove, canAttack, chebyshevDistance } from './boardUtils';
import { calcDamage } from './damage';

const playerTypes = [Bowman, Swordsman, Magician];
const enemyTypes = [Vampire, Undead, Daemon];

const typeToClass = {
  bowman: Bowman,
  swordsman: Swordsman,
  magician: Magician,
  vampire: Vampire,
  undead: Undead,
  daemon: Daemon,
};

function getRandomPositions(count, colStart, colEnd, exclude = []) {
  const positions = [];
  let attempts = 0;
  while (positions.length < count && attempts < 1000) {
    attempts += 1;
    const row = Math.floor(Math.random() * 8);
    const col = colStart + Math.floor(Math.random() * (colEnd - colStart + 1));
    const index = row * 8 + col;
    if (!positions.includes(index) && !exclude.includes(index)) positions.push(index);
  }
  return positions;
}

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.positionedCharacters = [];
    this.selectedIndex = null;
    this.gameState = new GameState();
    this.isPlayerTurn = true;
    this.isGameOver = false;
  }

  init() {
    this.gamePlay.addNewGameListener(this.onNewGame.bind(this));
    this.startNewGame();
  }

  startNewGame() {
    this.isGameOver = false;
    this.isPlayerTurn = true;
    this.selectedIndex = null;

    const savedMaxScore = this.gameState.maxScore ?? 0;
    this.gameState = new GameState();
    this.gameState.maxScore = savedMaxScore;

    this.gamePlay.drawUi(themes.prairie);

    // После drawUi DOM пересоздан — очищаем накопленные слушатели
    this.gamePlay.cellClickListeners = [];
    this.gamePlay.cellEnterListeners = [];
    this.gamePlay.cellLeaveListeners = [];
    this.gamePlay.saveGameListeners = [];
    this.gamePlay.loadGameListeners = [];

    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
    this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
    this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
    this.gamePlay.addSaveGameListener(this.saveGame.bind(this));
    this.gamePlay.addLoadGameListener(this.loadGame.bind(this));

    const playerTeam = generateTeam(playerTypes, 1, 2);
    const enemyTeam = generateTeam(enemyTypes, 1, 2);

    const playerPositions = getRandomPositions(playerTeam.characters.length, 0, 1);
    const enemyPositions = getRandomPositions(
      enemyTeam.characters.length,
      6,
      7,
      playerPositions,
    );

    this.positionedCharacters = [
      ...playerTeam.characters.map((ch, i) => new PositionedCharacter(ch, playerPositions[i])),
      ...enemyTeam.characters.map((ch, i) => new PositionedCharacter(ch, enemyPositions[i])),
    ];

    this.gamePlay.redrawPositions(this.positionedCharacters);
  }

  onNewGame() {
    this.startNewGame();
  }

  onCellClick(index) {
    if (this.isGameOver) {
      return;
    }
    if (!this.isPlayerTurn) {
      GamePlay.showError('Сейчас ход компьютера');
      return;
    }

    const pc = this.positionedCharacters.find((p) => p.position === index);

    // 1. Клик по пустой клетке
    if (!pc) {
      if (this.selectedIndex === null) {
        GamePlay.showError('Выберите персонажа');
        return;
      }
      const selectedPc = this.positionedCharacters.find((p) => p.position === this.selectedIndex);
      if (!selectedPc) return;
      const range = MOVE_RANGE[selectedPc.character.type];
      if (canMove(this.selectedIndex, index, range)) {
        this.moveCharacter(this.selectedIndex, index);
        this.passTurnToComputer();
      } else {
        GamePlay.showError('Сюда ходить нельзя');
      }
      return;
    }

    // 2. Клик по персонажу
    const isPlayerCharacter = playerTypes.some((Cls) => pc.character instanceof Cls);

    if (!isPlayerCharacter) {
      if (this.selectedIndex !== null) {
        const selectedPc = this.positionedCharacters.find((p) => p.position === this.selectedIndex);
        if (selectedPc) {
          const range = ATTACK_RANGE[selectedPc.character.type];
          if (canAttack(this.selectedIndex, index, range)) {
            this.attack(this.selectedIndex, index).then(() => {
              if (!this.checkRoundEnd()) {
                this.passTurnToComputer();
              }
            });
            return;
          }
        }
      }
      GamePlay.showError('Это персонаж противника');
      return;
    }

    // 3. Свой персонаж — только выбор
    this.deselectCurrent();
    this.selectedIndex = index;
    this.gamePlay.selectCell(index);
  }

  onCellEnter(index) {
    if (this.isGameOver) return;

    const pc = this.positionedCharacters.find((p) => p.position === index);
    if (pc) {
      const { level, attack, defence, health } = pc.character;
      const message = formatCharacterInfo`🎖${level} ⚔${attack} 🛡${defence} ❤${health}`;
      this.gamePlay.showCellTooltip(message, index);
    }

    if (this.selectedIndex === null) {
      this.gamePlay.setCursor('default');
      return;
    }

    const selectedPc = this.positionedCharacters.find((p) => p.position === this.selectedIndex);
    if (!selectedPc) return;
    const selectedChar = selectedPc.character;

    if (pc) {
      const isPlayerCharacter = playerTypes.some((Cls) => pc.character instanceof Cls);
      if (isPlayerCharacter) {
        this.gamePlay.setCursor('pointer');
        return;
      }
      const range = ATTACK_RANGE[selectedChar.type];
      if (canAttack(this.selectedIndex, index, range)) {
        this.gamePlay.setCursor('crosshair');
        this.gamePlay.selectCell(index, 'red');
        return;
      }
      this.gamePlay.setCursor('notallowed');
      return;
    }

    const range = MOVE_RANGE[selectedChar.type];
    if (canMove(this.selectedIndex, index, range)) {
      this.gamePlay.setCursor('pointer');
      this.gamePlay.selectCell(index, 'green');
      return;
    }
    this.gamePlay.setCursor('notallowed');
  }

  onCellLeave(index) {
    this.gamePlay.hideCellTooltip(index);
    if (index !== this.selectedIndex) {
      this.gamePlay.deselectCell(index);
    }
    this.gamePlay.setCursor('default');
  }

  deselectCurrent() {
    if (this.selectedIndex !== null && this.selectedIndex !== undefined) {
      this.gamePlay.deselectCell(this.selectedIndex);
    }
  }

  // ---- Действия (без передачи хода) ----

  moveCharacter(fromIndex, toIndex) {
    const pc = this.positionedCharacters.find((p) => p.position === fromIndex);
    if (!pc) return;

    pc.position = toIndex;

    this.gamePlay.deselectCell(fromIndex);
    this.gamePlay.deselectCell(toIndex);
    this.selectedIndex = null;

    this.gamePlay.redrawPositions(this.positionedCharacters);
  }

  async attack(attackerIndex, targetIndex) {
    const attackerPc = this.positionedCharacters.find((p) => p.position === attackerIndex);
    const targetPc = this.positionedCharacters.find((p) => p.position === targetIndex);
    if (!attackerPc || !targetPc) return;

    const damage = calcDamage(attackerPc.character, targetPc.character);
    targetPc.character.health = Math.max(0, targetPc.character.health - damage);

    await this.gamePlay.showDamage(targetIndex, damage);

    if (targetPc.character.health <= 0) {
      this.positionedCharacters = this.positionedCharacters.filter(
        (p) => p.position !== targetIndex,
      );
    }

    this.gamePlay.deselectCell(attackerIndex);
    this.gamePlay.deselectCell(targetIndex);
    this.selectedIndex = null;

    this.gamePlay.redrawPositions(this.positionedCharacters);
  }

  // ---- Передача хода ----

  passTurnToComputer() {
    if (!this.isPlayerTurn) return;
    this.isPlayerTurn = false;
    this.gameState.turn = 'computer';
    setTimeout(() => this.makeComputerTurn(), 500);
  }

  finishComputerTurn() {
    this.isPlayerTurn = true;
    this.gameState.turn = 'player';
  }

  // ---- Ход компьютера ----

  getPlayerCharacters() {
    return this.positionedCharacters.filter(
      (p) => p.character.health > 0 && playerTypes.some((Cls) => p.character instanceof Cls),
    );
  }

  getEnemyCharacters() {
    return this.positionedCharacters.filter(
      (p) => p.character.health > 0 && enemyTypes.some((Cls) => p.character instanceof Cls),
    );
  }

  async makeComputerTurn() {
    try {
      const enemies = this.getEnemyCharacters();
      const players = this.getPlayerCharacters();

      if (enemies.length === 0 || players.length === 0) {
        return;
      }

      for (const enemy of enemies) {
        const range = ATTACK_RANGE[enemy.character.type];
        const target = players.find((p) => canAttack(enemy.position, p.position, range));
        if (target) {
          await this.attack(enemy.position, target.position);
          return;
        }
      }

      const move = this.findBestMove(enemies, players);
      if (move) {
        this.moveCharacter(move.from, move.to);
      }
    } catch (e) {
      console.error('Computer turn failed:', e);
    } finally {
      if (!this.checkRoundEnd()) {
        this.finishComputerTurn();
      }
    }
  }

  findBestMove(enemies, players) {
    let best = null;
    let bestScore = Infinity;

    for (const enemy of enemies) {
      const moveRange = MOVE_RANGE[enemy.character.type];
      const attackRange = ATTACK_RANGE[enemy.character.type];

      for (let i = 0; i < 64; i += 1) {
        if (!canMove(enemy.position, i, moveRange)) continue;
        if (this.positionedCharacters.some((p) => p.position === i)) continue;

        const minDistance = Math.min(
          ...players.map((p) => chebyshevDistance(i, p.position)),
        );

        const canAttackFromHere = players.some(
          (p) => canAttack(i, p.position, attackRange),
        );
        const score = canAttackFromHere ? -1 : minDistance;

        if (score < bestScore) {
          bestScore = score;
          best = { from: enemy.position, to: i };
        }
      }
    }

    return best;
  }

  // ---- Уровни и Game Over ----

  checkRoundEnd() {
    const enemies = this.getEnemyCharacters();
    const players = this.getPlayerCharacters();

    if (enemies.length === 0) {
      this.startNextLevel();
      return true;
    }
    if (players.length === 0) {
      this.gameOver();
      return true;
    }
    return false;
  }

  startNextLevel() {
    const themesList = [themes.prairie, themes.desert, themes.arctic, themes.mountain];
    const nextLevel = (this.gameState.level ?? 1) + 1;

    if (nextLevel > 4) {
      this.gameOver();
      return;
    }

    this.gameState.level = nextLevel;

    this.gamePlay.drawUi(themesList[nextLevel - 1]);

    this.gamePlay.cellClickListeners = [];
    this.gamePlay.cellEnterListeners = [];
    this.gamePlay.cellLeaveListeners = [];
    this.gamePlay.saveGameListeners = [];
    this.gamePlay.loadGameListeners = [];

    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
    this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
    this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
    this.gamePlay.addSaveGameListener(this.saveGame.bind(this));
    this.gamePlay.addLoadGameListener(this.loadGame.bind(this));

    const players = this.getPlayerCharacters();
    players.forEach((p) => p.character.levelUp());

    const enemyTeam = generateTeam(enemyTypes, nextLevel, 2);
    const occupied = players.map((p) => p.position);
    const enemyPositions = getRandomPositions(enemyTeam.characters.length, 6, 7, occupied);

    const newEnemies = enemyTeam.characters.map(
      (ch, i) => new PositionedCharacter(ch, enemyPositions[i]),
    );

    this.positionedCharacters = [...players, ...newEnemies];

    this.selectedIndex = null;
    this.gamePlay.redrawPositions(this.positionedCharacters);

    this.isPlayerTurn = true;
    this.gameState.turn = 'player';
  }

  gameOver() {
    this.isGameOver = true;
    this.isPlayerTurn = false;

    const currentScore = this.calculateScore();
    if (currentScore > (this.gameState.maxScore ?? 0)) {
      this.gameState.maxScore = currentScore;
    }

    GamePlay.showMessage(
      `Игра окончена. Ваш счёт: ${currentScore}. Максимум: ${this.gameState.maxScore}`,
    );
  }

  calculateScore() {
    const players = this.getPlayerCharacters();
    const levelsSum = players.reduce((sum, p) => sum + p.character.level, 0);
    return levelsSum * 10 + this.gameState.level * 100;
  }

  // ---- Сохранение и загрузка ----

  serializeCharacters() {
    return this.positionedCharacters.map((pc) => ({
      type: pc.character.type,
      level: pc.character.level,
      attack: pc.character.attack,
      defence: pc.character.defence,
      health: pc.character.health,
      position: pc.position,
    }));
  }

  deserializeCharacters(characters) {
    return characters
      .map((data) => {
        const Cls = typeToClass[data.type];
        if (!Cls) return null;
        const character = new Cls(1);
        character.level = data.level;
        character.attack = data.attack;
        character.defence = data.defence;
        character.health = data.health;
        return new PositionedCharacter(character, data.position);
      })
      .filter(Boolean);
  }

  saveGame() {
    this.gameState.characters = this.serializeCharacters();
    this.stateService.save(this.gameState);
    GamePlay.showMessage('Игра сохранена');
  }

  loadGame() {
    try {
      const loaded = this.stateService.load();
      if (!loaded) {
        GamePlay.showError('Нет сохранённой игры');
        return;
      }

      this.gameState = GameState.from(loaded);
      this.positionedCharacters = this.deserializeCharacters(this.gameState.characters);
      this.isPlayerTurn = this.gameState.turn === 'player';
      this.isGameOver = false;
      this.selectedIndex = null;

      const themesList = [themes.prairie, themes.desert, themes.arctic, themes.mountain];
      this.gamePlay.drawUi(themesList[(this.gameState.level ?? 1) - 1]);

      this.gamePlay.cellClickListeners = [];
      this.gamePlay.cellEnterListeners = [];
      this.gamePlay.cellLeaveListeners = [];
      this.gamePlay.saveGameListeners = [];
      this.gamePlay.loadGameListeners = [];

      this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
      this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
      this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
      this.gamePlay.addSaveGameListener(this.saveGame.bind(this));
      this.gamePlay.addLoadGameListener(this.loadGame.bind(this));

      this.gamePlay.redrawPositions(this.positionedCharacters);
      GamePlay.showMessage('Игра загружена');
    } catch (e) {
      GamePlay.showError('Не удалось загрузить игру');
    }
  }
}