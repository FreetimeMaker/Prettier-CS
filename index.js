const { execFile } = require('node:child_process');
const { resolve } = require('node:path');

function formatCSharp(source, filepath) {
  const args = ['format', '--log-level', 'Error'];
  // The path controls configuration lookup; the formatter still reads stdin.
  args.push('--stdin-path', resolve(filepath || 'stdin.cs'));

  return new Promise((resolveOutput, reject) => {
    const child = execFile(
      'csharpier',
      args,
      { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 30_000, windowsHide: true },
      (error, stdout, stderr) => {
        if (error) {
          const message = error.code === 'ENOENT'
            ? 'CSharpier was not found. Install it with `dotnet tool install -g csharpier` and make sure it is on PATH.'
            : `CSharpier failed: ${stderr.trim() || error.message}`;
          reject(new Error(message, { cause: error }));
        } else {
          resolveOutput(stdout);
        }
      },
    );
    // If CSharpier exits early, let execFile report the underlying failure.
    child.stdin.on('error', (error) => {
      if (error.code !== 'EPIPE' && error.code !== 'ERR_STREAM_DESTROYED') {
        reject(error);
      }
    });
    child.stdin.end(source, 'utf8');
  });
}

module.exports = {
  languages: [{ name: 'C#', parsers: ['csharp'], extensions: ['.cs'], vscodeLanguageIds: ['csharp'] }],
  parsers: {
    csharp: {
      astFormat: 'csharpier-output',
      locStart: () => 0,
      locEnd: (node) => node.length,
      async parse(source, options) {
        const formatted = source.trim() ? await formatCSharp(source, options.filepath) : '';
        return { length: source.length, formatted };
      },
    },
  },
  printers: {
    'csharpier-output': {
      print: (path) => path.node.formatted.replace(/\r\n?/g, '\n'),
    },
  },
};
