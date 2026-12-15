/* Abre o bloco de dinheiro: PBKDF2-SHA256 + AES-GCM (WebCrypto). Funciona no navegador e no Node. */
(function () {
  function b64(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function decryptJSON(password, enc) {
    var subtle = globalThis.crypto.subtle;
    var base = await subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    var key = await subtle.deriveKey(
      { name: "PBKDF2", salt: b64(enc.salt), iterations: enc.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    var plain = await subtle.decrypt({ name: "AES-GCM", iv: b64(enc.iv) }, key, b64(enc.ct));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { decryptJSON: decryptJSON };
  else globalThis.Vault = { decryptJSON: decryptJSON };
})();
