# Prettier-CS

A Prettier 3 plugin for C# files (`.cs`). The plugin sends source code to [CSharpier](https://csharpier.com/) via stdin and returns the formatted result to Prettier.

## Installation

Requirements: Node.js 20 or later, the .NET SDK required by CSharpier, and CSharpier 1.x on `PATH`.

```sh
dotnet tool install -g csharpier
csharpier --version
```

Once `prettier-cs` is published to npm, install it in your project:

```sh
npm install -D prettier@3 prettier-cs
```

To try it before publication, replace `prettier-cs` in the install command with the path to a local checkout.

Add the plugin to `.prettierrc`:

```json
{
  "plugins": ["prettier-cs"]
}
```

```sh
npx prettier --write "**/*.cs"
npx prettier --check "**/*.cs"
```

To format stdin without a filename, use `npx prettier --parser csharp`. With `--stdin-filepath Program.cs`, Prettier infers the language and CSharpier can look up configuration relative to the file.

Configure indentation and line width in `.csharpierrc` or `.editorconfig` rather than using Prettier's `tabWidth` or `printWidth`. The plugin formats whole files; range formatting and precise cursor mapping are not supported. It requires Node.js and does not run in the browser.

## Development

```sh
npm ci
npm test
```
