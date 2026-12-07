# Prettier-CS

Format C# files (`.cs`) with Prettier. Requires Node.js 20+ and Prettier 3. No separate formatter installation is needed.

## Installation

In a project that already uses Prettier 3, install the plugin once it is published to npm:

```sh
npm install -D prettier-cs
```

If your project does not have Prettier yet, run `npm install -D prettier@3 prettier-cs` instead. Before publication, use the path to a local checkout in place of `prettier-cs`.

Add the plugin to `.prettierrc`:

```json
{
    "plugins": ["prettier-cs"]
}
```

## Usage

Format or check C# files with the standard Prettier CLI:

```sh
npx prettier --write "**/*.cs"
npx prettier --check "**/*.cs"
```

To format stdin without a filename, use `npx prettier --parser csharp`. With `--stdin-filepath Program.cs`, Prettier infers the language.

## Formatting behavior

The plugin parses C# with [Tree-sitter](https://tree-sitter.github.io/) and formats the syntax tree using Prettier's own document printer. It does not invoke ClangFormat or the .NET SDK. It honors `tabWidth` (default: 4), `useTabs`, and `endOfLine`. Argument and parameter lists can wrap according to `printWidth`.

Files with parser errors, preprocessor directives, or a triple-quote sequence are left unchanged apart from Prettier's line-ending normalization. The plugin formats whole files; range formatting and precise cursor mapping are not supported. The Tree-sitter Node.js bindings require a native build toolchain on platforms without prebuilt binaries. The plugin does not run in the browser.

## Development

```sh
npm ci
npm test
```
