const assert = require('node:assert/strict')
const { test } = require('node:test')
const prettier = require('prettier')
const plugin = require('./index.js')

const options = { plugins: [plugin], filepath: 'src/My Program.cs' }
const source = 'class Program{string Name="Café";}'
const formatted = 'class Program\n{\n    string Name = "Café";\n}\n'

test('infers C# by extension and formats it idempotently', async () => {
    assert.equal(await prettier.format(source, options), formatted)
    assert.equal(await prettier.format(formatted, options), formatted)
})

test('honors explicit parser, indentation and line endings', async () => {
    assert.equal(
        await prettier.format(source, {
            plugins: [plugin],
            parser: 'csharp',
            tabWidth: 2,
            useTabs: true,
            endOfLine: 'crlf',
        }),
        formatted.replace('    ', '\t').replaceAll('\n', '\r\n')
    )
})

test('leaves files with raw string literals unchanged', async () => {
    const raw = 'var s = """\n  hello  world\n  """;\n'
    assert.equal(await prettier.format(raw, options), raw)
})

test('wraps parameters and arguments using Prettier documents', async () => {
    const input = 'class C{void M(int first,int second){Call(first,second);}}'
    const narrow = { ...options, printWidth: 24 }
    const expected = [
        'class C',
        '{',
        '    void M(',
        '        int first,',
        '        int second',
        '    )',
        '    {',
        '        Call(',
        '            first,',
        '            second',
        '        );',
        '    }',
        '}',
        '',
    ].join('\n')
    assert.equal(await prettier.format(input, narrow), expected)
    assert.equal(await prettier.format(expected, narrow), expected)
    assert.match(
        await prettier.format(input, options),
        /Call\(first, second\);/
    )
})

test('preserves comments and string contents', async () => {
    const input = 'class C{string s=@"a  b";// keep  spacing\nint x=1+2;}'
    const expected =
        'class C\n{\n    string s = @"a  b"; // keep  spacing\n    int x = 1 + 2;\n}\n'
    assert.equal(await prettier.format(input, options), expected)
})

test('leaves syntax errors and conditional compilation unchanged', async () => {
    for (const input of ['class C{\n', '#if DEBUG\nclass C{}\n#endif\n'])
        assert.equal(await prettier.format(input, options), input)
})

test('formats whitespace-only input as an empty file', async () => {
    assert.equal(await prettier.format('  \n', options), '')
})
