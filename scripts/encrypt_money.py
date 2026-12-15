#!/usr/bin/env python3
"""Tranca o bloco de dinheiro: lê o money.json PRIVADO (fora da pasta publicada) e gera money.enc.json.

Uso:  PAINEL_SENHA='...' python3 scripts/encrypt_money.py [caminho/do/money.json]
Padrão de entrada: /workspace/painel-app-private/money.json
Saída: /workspace/painel-app/money.enc.json (AES-GCM 256 + PBKDF2-SHA256, abre no navegador via WebCrypto).
A senha vem só da variável de ambiente PAINEL_SENHA e nunca é impressa.
"""
import base64, json, os, sys
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITER = 310000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "money.enc.json")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/workspace/painel-app-private/money.json"

senha = os.environ.get("PAINEL_SENHA")
if not senha:
    sys.exit("ERRO: defina PAINEL_SENHA no ambiente.")
if os.path.abspath(SRC).startswith(os.path.abspath(os.path.join(HERE, "..")) + os.sep):
    sys.exit("ERRO: o money.json precisa ficar FORA da pasta publicada.")
with open(SRC, "rb") as f:
    json.loads(f.read())  # valida
    f.seek(0)
    plain = f.read()

salt, iv = os.urandom(16), os.urandom(12)
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(senha.encode("utf-8"))
ct = AESGCM(key).encrypt(iv, plain, None)  # ct já inclui a tag, como o WebCrypto espera
b64 = lambda b: base64.b64encode(b).decode()
with open(OUT, "w") as f:
    json.dump({"v": 1, "alg": "AES-GCM-256", "kdf": "PBKDF2-SHA256", "iter": ITER, "salt": b64(salt), "iv": b64(iv), "ct": b64(ct)}, f)
print("OK: money.enc.json gerado (" + str(len(ct)) + " bytes cifrados).")
