# jwt-decode

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg) ![License](https://img.shields.io/badge/license-MIT-green.svg) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg)

> Decode, inspect, verify and generate JWT tokens. CLI + Web UI. Zero dependencies.

## Features

- CLI tool
- TypeScript support

## Tech Stack

**Runtime:**
- TypeScript

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn

## Installation

```bash
cd jwt-decode
npm install
```

Or install globally:

```bash
npm install -g jwt-decode
```

## Usage

### CLI

```bash
jwt-decode
```

### Available Scripts

| Script | Command |
|--------|---------|
| `npm run build` | `tsc` |
| `npm run start` | `node dist/index.js` |

## Project Structure

```
├── public
│   └── index.html
├── src
│   ├── decoder.ts
│   ├── formatter.ts
│   ├── generator.ts
│   ├── index.ts
│   ├── node.d.ts
│   ├── server.ts
│   ├── types.ts
│   └── verifier.ts
├── package.json
├── README.md
└── tsconfig.json
```

## License

This project is licensed under the **MIT** license.

## Author

**Zakaria Kone**
