/// Node.js type declarations (minimal, zero-dep)

declare var process: {
  argv: string[];
  exit(code?: number): never;
  env: Record<string, string | undefined>;
};

declare var console: {
  log(...args: any[]): void;
  error(...args: any[]): void;
  warn(...args: any[]): void;
};

declare var __dirname: string;

declare function require(id: string): any;
declare function setTimeout(cb: (...args: any[]) => void, ms: number): any;
declare function setInterval(cb: (...args: any[]) => void, ms: number): any;
declare function clearInterval(id: any): void;

declare class Buffer {
  static from(data: string | Buffer | ArrayBuffer | Uint8Array, encoding?: string): Buffer;
  static alloc(size: number): Buffer;
  toString(encoding?: string): string;
  readonly length: number;
}

declare module 'crypto' {
  function createHmac(algorithm: string, key: string): Hmac;
  function timingSafeEqual(a: Buffer, b: Buffer): boolean;
  interface Hmac {
    update(data: string): Hmac;
    digest(): Buffer;
  }
}

declare module 'http' {
  function createServer(handler: (req: IncomingMessage, res: ServerResponse) => void): Server;
  interface Server {
    listen(port: number, cb?: () => void): void;
  }
  interface IncomingMessage {
    method?: string;
    url?: string;
    on(event: string, cb: (data: any) => void): void;
  }
  interface ServerResponse {
    writeHead(statusCode: number, headers?: Record<string, string>): void;
    setHeader(name: string, value: string): void;
    end(data?: string | Buffer): void;
  }
}

declare module 'fs' {
  function readFile(path: string, cb: (err: any, data: Buffer) => void): void;
}

declare module 'path' {
  function resolve(...paths: string[]): string;
  function join(...paths: string[]): string;
  function extname(path: string): string;
}
