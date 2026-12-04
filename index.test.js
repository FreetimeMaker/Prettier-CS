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

test('formats whitespace-only input as an empty file', async () => {
    assert.equal(await prettier.format('  \n', options), '')
})
