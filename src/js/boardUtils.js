const BOARD_SIZE = 8;

export function toCoords(index) {
  return { row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE };
}

export function toIndex(row, col) {
  return row * BOARD_SIZE + col;
}

export function chebyshevDistance(indexA, indexB) {
  const a = toCoords(indexA);
  const b = toCoords(indexB);
  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col));
}

export function canMove(fromIndex, toIndex_, range) {
  if (fromIndex === toIndex_) return false;
  return chebyshevDistance(fromIndex, toIndex_) <= range;
}

export function canAttack(fromIndex, toIndex_, range) {
  if (fromIndex === toIndex_) return false;
  return chebyshevDistance(fromIndex, toIndex_) <= range;
}