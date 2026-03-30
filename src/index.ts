#!/usr/bin/env node

import { decode, isExpired } from './decoder';
import { verifyHMAC } from './verifier';
import { generateJWT } from './generator';
import { formatDecoded, formatVerification, formatExpiredCheck } from './formatter';
import { startServer } from './server';

interface ParsedArgs {
  token?: string;
  verify?: string;
  expired: boolean;
  generate: boolean;
  json: boolean;
  serve: boolean;
  port: number;
  sub?: string;
  iss?: string;
  aud?: string;
  exp?: string;
  secret?: string;
}

function parseArgs(argv: string[]): ParsedArgs {
  const args = argv.slice(2);
  const result: ParsedArgs = {
    expired: false,
    generate: false,
    json: false,
    serve: false,
    port: 3459,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--verify':
        result.verify = args[++i];
        break;
      case '--expired':
        result.expired = true;
        break;
      case '--generate':
        result.generate = true;
        break;
      case '--json':
        result.json = true;
        break;
      case '--serve':
        result.serve = true;
        break;
      case '--port':
        result.port = parseInt(args[++i], 10);
        break;
      case '--sub':
        result.sub = args[++i];
        break;
      case '--iss':
        result.iss = args[++i];
        break;
      case '--aud':
        result.aud = args[++i];
        break;
      case '--exp':
        result.exp = args[++i];
        break;
      case '--secret':
        result.secret = args[++i];
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
        break;
      default:
        if (!arg.startsWith('--') && !result.token) {
          result.token = arg;
        }
        break;
    }
  }

  return result;
}

function printHelp(): void {
  console.log(`
\x1b[1mjwt-decode\x1b[0m — Decode, verify & generate JWT tokens

\x1b[1mUSAGE:\x1b[0m
  jwt-decode <token>                        Decode and display JWT
  jwt-decode <token> --verify <secret>      Verify HMAC signature
  jwt-decode --expired <token>              Check if token is expired
  jwt-decode --generate --sub user --exp 1h --secret key
                                            Generate a new JWT
  jwt-decode --serve                        Start web UI on port 3459

\x1b[1mOPTIONS:\x1b[0m
  --verify <secret>    Verify HMAC signature with secret
  --expired            Check expiration status
  --generate           Generate a new JWT
  --sub <subject>      Subject claim
  --iss <issuer>       Issuer claim
  --aud <audience>     Audience claim
  --exp <duration>     Expiration (30s, 15m, 1h, 7d)
  --secret <key>       Secret for signing/verifying
  --json               Output as JSON
  --serve              Start web UI
  --port <number>      Web UI port (default: 3459)
  -h, --help           Show this help
`);
}

function main(): void {
  const args = parseArgs(process.argv);

  // Serve mode
  if (args.serve) {
    startServer(args.port);
    return;
  }

  // Generate mode
  if (args.generate) {
    if (!args.secret) {
      console.error('\x1b[31mError: --secret is required for --generate\x1b[0m');
      process.exit(1);
    }
    const token = generateJWT({
      sub: args.sub,
      iss: args.iss,
      aud: args.aud,
      exp: args.exp,
      secret: args.secret,
    });
    if (args.json) {
      console.log(JSON.stringify({ token }));
    } else {
      console.log(`\n\x1b[32m\x1b[1m  Generated JWT:\x1b[0m\n`);
      console.log(`  ${token}\n`);
    }
    return;
  }

  // Need a token for everything else
  if (!args.token) {
    printHelp();
    process.exit(1);
  }

  try {
    // Expired check
    if (args.expired) {
      const { payload } = decode(args.token);
      console.log(formatExpiredCheck(payload, args.json));
      const { expired } = isExpired(payload);
      process.exit(expired ? 1 : 0);
    }

    // Decode
    const decoded = decode(args.token);
    console.log('\n' + formatDecoded(decoded, args.json) + '\n');

    // Verify if requested
    if (args.verify !== undefined) {
      const valid = verifyHMAC(args.token, args.verify, decoded.header.alg);
      console.log(formatVerification(valid, args.json) + '\n');
      if (!valid) process.exit(1);
    }
  } catch (e: unknown) {
    console.error(`\x1b[31mError: ${(e as Error).message}\x1b[0m`);
    process.exit(1);
  }
}

main();
