const assert = require('node:assert/strict');
const childProcess = require('node:child_process');
const { resolve } = require('node:path');
const { Writable } = require('node:stream');
const { mock, test } = require('node:test');
const prettier = require('prettier');

const calls = [];
const formatted = 'class Program\n{\n    string Name = "Café";\n}\n';
mock.method(childProcess, 'execFile', (command, args, options, callback) => ({
  stdin: new Writable({
    write(chunk, encoding, done) {
      const source = chunk.toString('utf8');
      calls.push({ command, args, source });
      done();
      if (source === 'missing') callback({ code: 'ENOENT' }, '', '');
      else if (source === 'invalid') callback(new Error('exit 1'), '', 'Syntax error');
      else callback(null, formatted, '');
    },
  }),
}));
const plugin = require('./index.js');

const options = { plugins: [plugin], filepath: 'src/My Program.cs' };
const source = 'class Program{string Name="Café";}';

test('infers C# by extension and forwards the file path and source to CSharpier', async () => {
  assert.equal(await prettier.format(source, options), formatted);
  assert.deepEqual(calls.at(-1), {
    command: 'csharpier',
    args: ['format', '--log-level', 'Error', '--stdin-path', resolve(options.filepath)],
    source,
  });
});

test('supports an explicit parser and Prettier line endings', async () => {
  assert.equal(await prettier.format(source, {
    plugins: [plugin], parser: 'csharp', endOfLine: 'crlf',
  }), formatted.replaceAll('\n', '\r\n'));
  assert.equal(calls.at(-1).args.at(-1), resolve('stdin.cs'));
});

test('reports missing binaries and formatter errors', async () => {
  await assert.rejects(prettier.format('missing', options), /CSharpier was not found/);
  await assert.rejects(prettier.format('invalid', options), /CSharpier failed: Syntax error/);
});

test('does not invoke CSharpier for whitespace-only input', async () => {
  const count = calls.length;
  assert.equal(await prettier.format('  \n', options), '');
  assert.equal(calls.length, count);
});
