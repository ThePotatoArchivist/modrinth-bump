# modrinth-bump

This is a small script to bump the supported game version of many modrinth projects.

For example, when 26.1.2 releases, you can use this script to mark every project that supports 26.1.1 as supporting 26.1.2 as well.

## Installation

Requires `npm` and `node`.

```sh
git clone https://github.com/ThePotatoArchivist/modrinth-bump
cd modrinth-bump
npm install --production
npm link
```

## Usage

```
MODRINTH_TOKEN=[token] modrinth-bump [username] [current version] [new version]
```

You must provide a modrinth token with scope `Write versions` in the environment variable `MODRINTH_TOKEN`. You may also provide this in a `.env` file located in the current directory or the repository root.

- `username`: Your Modrinth username
- `current version`: The target version to search for
- `new version`: The new version to add as supported

### Example

```
modrinth-bump ThePotatoArchivist 26.4 26.4.1
```

## Limitations

- Only works for projects you own
- Not designed to work for users with more than 100 projects
- If you have more than 150 projects, you may exceed the Modrinth API ratelimit
    - Not an issue due to the above note
