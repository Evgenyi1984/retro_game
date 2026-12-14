/**
 * Tagged template для форматирования информации о персонаже.
 * Использование:
 *   formatCharacterInfo`🎖${level} ⚔${attack} 🛡${defence} ❤${health}`
 *
 * @param {string[]} strings — массив строковых частей шаблона
 * @param {...any} values — значения из ${...}
 * @returns {string}
 */
export function formatCharacterInfo(strings, ...values) {
  return strings.reduce((acc, str, i) => {
    return acc + str + (i < values.length ? values[i] : '');
  }, '');
}