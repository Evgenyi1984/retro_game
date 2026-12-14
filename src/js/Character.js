/**
 * Базовый класс, от которого наследуются классы персонажей
 * @property level - уровень персонажа, от 1 до 4
 * @property attack - показатель атаки
 * @property defence - показатель защиты
 * @property health - здоровье персонажа
 * @property type - строка с одним из допустимых значений:
 * swordsman
 * bowman
 * magician
 * daemon
 * undead
 * vampire
 */
export default class Character {
  constructor(level, type = 'generic', attack = 0, defence = 0) {
  if (new.target === Character) {
    throw new Error('Нельзя создавать объект Character напрямую');
  }
  this.level = 1;
  this.type = type;
  this.attack = attack;
  this.defence = defence;
  this.health = 50;
  this.baseAttack = attack;
  this.baseDefence = defence;

  for (let i = 1; i < level; i++) {
    this.levelUp();
  }
}

levelUp() {
  if (this.level >= 4) return; // максимальный уровень — 4

  // 1. health: level + 80, но не больше 100
  this.health = Math.min(100, this.level + 80);

  // 2. attack и defence растут пропорционально оставшейся жизни
  const healthPercent = this.health; // 0..100
  this.attack = Math.max(this.attack, Math.round(this.attack * (80 + healthPercent) / 100));
  this.defence = Math.max(this.defence, Math.round(this.defence * (80 + healthPercent) / 100));

  // 3. уровень +1
  this.level += 1;
}
}