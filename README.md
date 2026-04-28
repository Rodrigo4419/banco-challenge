# Prueba Técnica Front End – Banco Azteca

Aplicación Angular 17 (SSR) + Node.js/Express con encriptación RSA.

## Estructura

```
proyecto/
├── backend/          # Express API – encriptación RSA
│   ├── index.js
│   ├── package.json
│   └── Dockerfile
├── frontend/         # Angular 17 con Angular Universal (SSR)
│   ├── src/
│   │   └── app/
│   │       ├── app.component.*   ← UI principal (micrófono + formulario)
│   │       └── services/
│   │           └── encryption.service.ts
│   ├── server.ts     ← servidor Express para SSR
│   ├── angular.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Funcionalidades

- **Reconocimiento de voz**: botón de micrófono que inicia el Web Speech API, llenando el input en tiempo real.
- **Validación**: solo caracteres alfanuméricos, máximo 15 caracteres.
- **Encriptación RSA/PKCS1**: el backend genera un par de llaves al arrancar y encripta el texto con la llave pública.
- **Angular Universal (SSR)**: la app se sirve con Server-Side Rendering usando `@angular/ssr`.

---

## Opción 1 – Docker (recomendada)

Requisitos: Docker + Docker Compose instalados.

```bash
# Desde la raíz del proyecto
docker compose up --build
```

- **Frontend (SSR)**: http://localhost:4000
- **Backend API**: http://localhost:3000

Las llaves RSA se persisten en `backend/keys/` para que no se regeneren en cada reinicio.

---

## Opción 2 – Ejecución local

### Backend

```bash
cd backend
npm install
npm start
# Servidor en http://localhost:3000
```

### Frontend (modo desarrollo)

```bash
cd frontend
npm install
npm start
# App en http://localhost:4200
```

### Frontend (modo SSR/producción)

```bash
cd frontend
npm install
npm run build        # compila browser + server bundle
npm run serve:ssr    # sirve en http://localhost:4000
```

---

## Endpoints del backend

| Método | URL           | Descripción                                      |
|--------|---------------|--------------------------------------------------|
| POST   | `/encrypt`    | Recibe `{ text }`, devuelve `{ encrypted }`      |
| GET    | `/private-key`| Devuelve la llave privada para desencriptar      |
| GET    | `/health`     | Health check                                     |

### Ejemplo con curl

```bash
# Encriptar
curl -X POST http://localhost:3000/encrypt \
  -H "Content-Type: application/json" \
  -d '{"text":"Carlos"}'

# Obtener llave privada
curl http://localhost:3000/private-key
```

---

## Cómo desencriptar el resultado

La llave privada está disponible en `backend/keys/private.pem` (también a través de `GET /private-key`).

### Con Node.js

```js
const crypto = require('crypto');
const fs = require('fs');

const privateKey = fs.readFileSync('./backend/keys/private.pem', 'utf8');
const encryptedBase64 = '<pega aquí el valor encrypted>';

const decrypted = crypto.privateDecrypt(
  { key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING },
  Buffer.from(encryptedBase64, 'base64')
);

console.log(decrypted.toString('utf-8'));
```

### Con OpenSSL

```bash
# Guardar el texto encriptado (base64) en un archivo
echo "<encrypted_base64>" | base64 -d > encrypted.bin

# Desencriptar con la llave privada
openssl rsautl -decrypt -inkey backend/keys/private.pem -in encrypted.bin
```

---

## Notas técnicas

- El reconocimiento de voz usa la **Web Speech API** (disponible en Chrome/Edge). En Firefox puede no funcionar.
- El algoritmo de encriptación es **RSA/ECB/PKCS1Padding con UTF-8**, implementado en Node.js con el módulo `crypto` nativo.
- La UI fue diseñada con base en el mockup de Banco Azteca del PDF.
