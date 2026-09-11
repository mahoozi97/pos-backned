// Regex to detect any Arabic characters
const containsArabic = (text) => /\p{Script=Arabic}/u.test(text);

const roundToThree = (value) => {
  return Number(Math.round(value + "e3") + "e-3");
};

module.exports = { containsArabic, roundToThree };
