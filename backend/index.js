const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const KEYS_DIR = path.join(__dirname, 'keys');
const PUBLIC_KEY_PATH = path.join(KEYS_DIR, 'public.pem');
const PRIVATE_KEY_PATH = path.join(KEYS_DIR, 'private.pem');

function loadOrGenerateKeys() {
  if (!fs.existsSync(KEYS_DIR)) {
    fs.mkdirSync(KEYS_DIR, { recursive: true });
  }

  if (fs.existsSync(PUBLIC_KEY_PATH) && fs.existsSync(PRIVATE_KEY_PATH)) {
    console.log('RSA keys loaded from disk.');
    return {
      publicKey: fs.readFileSync(PUBLIC_KEY_PATH, 'utf8'),
      privateKey: fs.readFileSync(PRIVATE_KEY_PATH, 'utf8'),
    };
  }

  console.log('Generating new RSA key pair (2048-bit)...');
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'pkcs1', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
  });

  fs.writeFileSync(PUBLIC_KEY_PATH, publicKey);
  fs.writeFileSync(PRIVATE_KEY_PATH, privateKey);
  console.log('RSA key pair generated and saved to /keys');

  return { publicKey, privateKey };
}

const { publicKey, privateKey } = loadOrGenerateKeys();

// POST /encrypt - receives plain text, returns RSA/PKCS1 base64-encrypted string
app.post('/encrypt', (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim() === '') {
      return res.status(400).json({ error: 'A non-empty text string is required.' });
    }

    const encryptedBuffer = crypto.publicEncrypt(
      { key: publicKey, padding: crypto.constants.RSA_PKCS1_PADDING },
      Buffer.from(text, 'utf-8')
    );

    res.json({ encrypted: encryptedBuffer.toString('base64') });
  } catch (err) {
    console.error('Encryption error:', err.message);
    res.status(500).json({ error: 'Failed to encrypt the text.' });
  }
});

// GET /private-key - returns the private key for decryption verification
app.get('/private-key', (req, res) => {
  res.json({ privateKey });
});

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
