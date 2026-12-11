// Escapes special regex characters in user search text so MongoDB queries stay safe
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { escapeRegex };
