const { readEmail, readRequiredText, throwIfAny, toPlainObject } = require('./fieldReaders.js');

// Takes the raw request body, returns a clean class object or throws a 400.
function parseClassInput(input) {
  try {
    const body = toPlainObject(input);
    const errors = [];

    const level = readRequiredText(body, 'level', 50, errors);
    const name = readRequiredText(body, 'name', 50, errors);
    const teacherEmail = readEmail(body, 'teacherEmail', errors);

    throwIfAny(errors);
    return { level, name, teacherEmail };
  } catch (error) {
    throw error;
  }
}

module.exports = { parseClassInput };
