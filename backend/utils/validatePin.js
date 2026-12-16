const validatePin = (pin) =>
    typeof pin === "string" && /^[0-9]{6}$/.test(pin);

module.exports = validatePin;
