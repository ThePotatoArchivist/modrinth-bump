# modrinth-bump

This is a small script to bump the supported game version of many modrinth projects.

For example, when 26.4.1 releases, you can use this script to mark every project that supports 26.4 as supporting 26.4.1 as well.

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
MODRINTH_TOKEN=[token] modrinth-bump [user] [current version] [new version]
```

You must provide a modrinth token with scope `Write versions` in the environment variable `MODRINTH_TOKEN`. You may also provide this in a `.env` file located in the current directory or the repository root.

- `user`: Your Modrinth username or id
- `current version`: The target version to search for
- `new version`: The new version to add as supported

### Example

```
modrinth-bump ThePotatoArchivist 26.4 26.4.1
```

## Limitations

- By design, only bumps the latest version available for each loader
- Only works for projects you are an owner/collaborator of
    - You can put someone else's username if you have version write permissions
- If you have more than 300 versions to update and a fast internet connection, you may exceed the Modrinth API ratelimit
