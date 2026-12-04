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

The plugin uses [ClangFormat](https://clang.llvm.org/docs/ClangFormat.html) (WebAssembly) with its Microsoft style and honors Prettier's `printWidth`, `tabWidth` (default: 4), `useTabs`, and `endOfLine` options. It does not read `.clang-format` files.

ClangFormat is not a C# compiler and does not support all newer C# syntax. Files containing a triple-quote sequence are skipped to avoid changing raw string literals (Prettier may still normalize line endings). The plugin formats whole files; range formatting and precise cursor mapping are not supported. It requires Node.js and does not run in the browser.

## Development

```sh
npm ci
npm test
```
