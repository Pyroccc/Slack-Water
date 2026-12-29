// The scripts share one global scope, so ESLint has to be told what each file can see:
// every top-level name in every script that index.html loads, in one list.
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');

const BROWSER = [
  'AbortController', 'atob', 'Blob', 'btoa', 'cancelAnimationFrame', 'CanvasRenderingContext2D', 'clearInterval',
  'clearTimeout', 'ClipboardItem', 'CompressionStream', 'confirm', 'console', 'crypto', 'CSSTransition',
  'DecompressionStream', 'devicePixelRatio', 'dispatchEvent', 'document', 'DOMMatrix', 'Element', 'Event', 'File',
  'FileReader', 'getComputedStyle', 'Image', 'ImageData', 'indexedDB', 'innerHeight', 'innerWidth',
  'IntersectionObserver', 'localStorage', 'location', 'matchMedia', 'MutationObserver', 'navigator', 'Node',
  'Path2D', 'performance', 'queueMicrotask', 'self', 'top', 'addEventListener', 'removeEventListener', 'requestAnimationFrame', 'ResizeObserver', 'Response',
  'RTCPeerConnection', 'screen', 'setInterval', 'setTimeout', 'structuredClone', 'TextDecoder', 'TextEncoder', 'URL',
  'visualViewport', 'window'
];
const INLINE = ['coverUp', 'endCover']; // declared by the small script inside index.html
const PICTURES = fs.readFileSync(path.join(__dirname, '.prettierignore'), 'utf8').split('\n').filter(l => l.endsWith('.js'));

function namesIn(pattern) {
  if (!pattern) return [];
  switch (pattern.type) {
    case 'Identifier': return [pattern.name];
    case 'ObjectPattern': return pattern.properties.flatMap(p => namesIn(p.value || p.argument));
    case 'ArrayPattern': return pattern.elements.flatMap(namesIn);
    case 'AssignmentPattern': return namesIn(pattern.left);
    default: return [];
  }
}

function sharedNames() {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([\w.-]+)"/g)].map(m => m[1]);
  return scripts.flatMap(file => {
    const { body } = acorn.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'), { ecmaVersion: 2023 });
    return body.flatMap(n => {
      if (n.type === 'FunctionDeclaration') return [n.id.name];
      if (n.type === 'VariableDeclaration') return n.declarations.flatMap(d => namesIn(d.id));
      return [];
    });
  });
}

const globals = Object.fromEntries([
  ...[...BROWSER, ...INLINE].map(n => [n, 'readonly']),
  ...sharedNames().map(n => [n, 'writable'])
]);

module.exports = [
  { ignores: [...PICTURES, 'dist/**', 'tests/**', 'tools/**', 'eslint.config.js'] },
  {
    files: ['*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals },
    rules: {
      eqeqeq: ['error', 'smart'],
      'no-compare-neg-zero': 'error',
      'no-const-assign': 'error',
      'no-constant-condition': ['error', { checkLoops: false }],
      'no-dupe-args': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-empty': 'error',
      'no-self-assign': 'error',
      'no-self-compare': 'error',
      'no-undef': 'error',
      'no-unreachable': 'error',
      'no-unsafe-finally': 'error',
      'no-unused-vars': ['warn', { vars: 'local', args: 'none', caughtErrors: 'none' }],
      'use-isnan': 'error',
      'valid-typeof': 'error'
    }
  }
];
