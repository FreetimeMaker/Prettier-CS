const Parser = require('tree-sitter')

const { doc } = require('prettier')

const { group, hardline, indent, line, softline } = doc.builders
let parserPromise

function getParser() {
    parserPromise ??= import('tree-sitter-c-sharp').then(
        ({ default: csharp }) => {
            const parser = new Parser()
            parser.setLanguage(csharp)
            return parser
        }
    )
    return parserPromise
}

const blocks = new Set(['block', 'declaration_list', 'switch_body'])
const lists = new Set(['argument_list', 'parameter_list'])
const operators = new Set([
    'binary_expression',
    'assignment_expression',
    'variable_declarator',
    'parameter',
    'equals_value_clause',
    'arrow_expression_clause',
    'lambda_expression',
    'conditional_expression',
])
const spacedTokens = new Set([
    '=',
    '+=',
    '-=',
    '*=',
    '/=',
    '%=',
    '&=',
    '|=',
    '^=',
    '<<=',
    '>>=',
    '>>>=',
    '??=',
    '+',
    '-',
    '*',
    '/',
    '%',
    '&',
    '|',
    '^',
    '<<',
    '>>',
    '>>>',
    '&&',
    '||',
    '==',
    '!=',
    '<',
    '>',
    '<=',
    '>=',
    '??',
    '=>',
    '?',
    ':',
    'is',
    'as',
])
const control = new Set([
    'if',
    'for',
    'foreach',
    'while',
    'switch',
    'catch',
    'lock',
    'using',
    'fixed',
])

function separator(parent, previous, next, gap) {
    const left = previous.type
    const right = next.type
    if (left === 'comment' || right === 'comment') {
        if (gap.includes('\n')) return lineBreak(gap)
        return ' '
    }
    if (blocks.has(right)) return hardline
    if (left === ',' || left === ';') return ' '
    if ([',', ';', ')', ']'].includes(right) || ['(', '['].includes(left))
        return ''
    if (right === '(' && control.has(left)) return ' '
    if (
        operators.has(parent) &&
        (spacedTokens.has(left) || spacedTokens.has(right))
    )
        return ' '
    if (left === '}' && ['else', 'catch', 'finally'].includes(right))
        return hardline
    if (['else', 'catch', 'finally', 'try', 'do'].includes(left)) return ' '
    return gap.includes('\n') ? lineBreak(gap) : gap ? ' ' : ''
}

function lineBreak(gap) {
    return /\n[\t ]*\n/.test(gap) ? [hardline, hardline] : hardline
}

function printNode(node, source) {
    const raw = source.slice(node.startIndex, node.endIndex)
    if (!node.childCount || /string|character_literal/.test(node.type))
        return raw

    const children = node.children
    const body =
        blocks.has(node.type) &&
        children[0].type === '{' &&
        children.at(-1).type === '}'
    const siblings = body || node.type === 'compilation_unit'
    const wrap =
        lists.has(node.type) &&
        children[0].type === '(' &&
        children.at(-1).type === ')' &&
        children.some((child) => child.type === ',') &&
        !children.some((child) => child.type === 'comment')
    const content = body || wrap ? children.slice(1, -1) : children
    const parts = []
    for (const [index, child] of content.entries()) {
        const previous = content[index - 1]
        if (previous) {
            const gap = source.slice(previous.endIndex, child.startIndex)
            if (wrap && previous.type === ',') parts.push(line)
            else if (
                siblings &&
                !(child.type === 'comment' && !gap.includes('\n'))
            )
                parts.push(lineBreak(gap))
            else parts.push(separator(node.type, previous, child, gap))
        }
        parts.push(printNode(child, source))
    }

    if (body)
        return parts.length
            ? ['{', indent([hardline, parts]), hardline, '}']
            : '{}'
    if (wrap) return group(['(', indent([softline, parts]), softline, ')'])
    return parts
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
            astFormat: 'csharp-tree',
            locStart: () => 0,
            locEnd: (node) => node.source.length,
            async parse(source) {
                const parser = await getParser()
                return { source, tree: parser.parse(source) }
            },
        },
    },
    printers: {
        'csharp-tree': {
            print(path) {
                const { source, tree } = path.node
                if (!source.trim()) return ''
                // Directive branches and raw strings can depend on their original layout.
                if (
                    tree.rootNode.hasError ||
                    source.includes('"""') ||
                    /^\s*#/m.test(source)
                )
                    return source
                return [printNode(tree.rootNode, source), hardline]
            },
        },
    },
}
