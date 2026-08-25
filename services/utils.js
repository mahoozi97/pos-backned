// Regex to detect any Arabic characters
const containsArabic = (text) => /\p{Script=Arabic}/u.test(text);

module.exports = { containsArabic };
