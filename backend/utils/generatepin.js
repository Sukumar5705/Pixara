const crypto = require("crypto");

const generatePin = (length = 6) => {
    let pin = "";
    for (let i = 0; i < length; i++) {
        pin += crypto.randomInt(0, 10).toString();
    }
    return pin;
};

module.exports = generatePin;