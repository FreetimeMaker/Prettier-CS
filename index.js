let formatter

async function formatCSharp(source, options) {
    if (!source.trim()) return ''

    // ClangFormat can rewrite the contents of C# raw string literals.
    if (source.includes('"""')) return source

    formatter ??= import('@wasm-fmt/clang-format/node')
    const { format } = await formatter
    const style = JSON.stringify({
        BasedOnStyle: 'Microsoft',
        Language: 'CSharp',
        ColumnLimit: options.printWidth,
        IndentWidth: options.tabWidth,
        TabWidth: options.tabWidth,
        UseTab: options.useTabs ? 'ForIndentation' : 'Never',
        SortIncludes: 'Never',
        ReflowComments: 'Never',
        InsertNewlineAtEOF: true,
    })
    return format(source, 'input.cs', style)
}

module.exports = {
    defaultOptions: { tabWidth: 4 },
    languages: [
        {
            name: 'C#',
            parsers: ['csharp'],
            extensions: ['.cs'],
            vscodeLanguageIds: ['csharp'],
        },
    ],
    parsers: {
        csharp: {
            astFormat: 'csharp-output',
            locStart: () => 0,
            locEnd: (node) => node.length,
            async parse(source, options) {
                return {
                    length: source.length,
                    formatted: await formatCSharp(source, options),
                }
            },
        },
    },
    printers: {
        'csharp-output': {
            print: (path) => path.node.formatted.replace(/\r\n?/g, '\n'),
        },
    },
}
