import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

export function startServer(port: number): void {
  const publicDir = path.resolve(__dirname, '..', 'public');

  const server = http.createServer((req, res) => {
    // API routes
    if (req.method === 'POST' && req.url === '/api/decode') {
      return handleAPI(req, res, 'decode');
    }
    if (req.method === 'POST' && req.url === '/api/verify') {
      return handleAPI(req, res, 'verify');
    }
    if (req.method === 'POST' && req.url === '/api/generate') {
      return handleAPI(req, res, 'generate');
    }

    // Static files
    let filePath = req.url === '/' ? '/index.html' : req.url || '/index.html';
    filePath = path.join(publicDir, filePath);
    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });

  server.listen(port, () => {
    console.log(`\x1b[32m\x1b[1m  JWT Decode Web UI\x1b[0m`);
    console.log(`  Listening on \x1b[36mhttp://localhost:${port}\x1b[0m`);
    console.log(`  Press Ctrl+C to stop\n`);
  });
}

function handleAPI(req: http.IncomingMessage, res: http.ServerResponse, action: string): void {
  let body = '';
  req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
  req.on('end', () => {
    res.setHeader('Content-Type', 'application/json');
    try {
      const data = JSON.parse(body);
      let result: unknown;

      if (action === 'decode') {
        const { decode, isExpired } = require('./decoder');
        const decoded = decode(data.token);
        const expInfo = isExpired(decoded.payload);
        result = { ...decoded, expiration: expInfo };
      } else if (action === 'verify') {
        const { verifyHMAC } = require('./verifier');
        const { decode } = require('./decoder');
        const decoded = decode(data.token);
        const valid = verifyHMAC(data.token, data.secret, decoded.header.alg);
        result = { valid };
      } else if (action === 'generate') {
        const { generateJWT } = require('./generator');
        const token = generateJWT(data);
        result = { token };
      }

      res.writeHead(200);
      res.end(JSON.stringify(result));
    } catch (e: unknown) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: (e as Error).message }));
    }
  });
}
