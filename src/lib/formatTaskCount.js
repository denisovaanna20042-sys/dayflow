const taskPluralRules = new Intl.PluralRules('ru-RU');

const taskForms = {
  one: 'задача',
  few: 'задачи',
  many: 'задач',
  other: 'задачи',
};

export function formatTaskCount(count) {
  return `${count} ${taskForms[taskPluralRules.select(count)]}`;
}
