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

### Updates

To update, simply `git pull`, then `npm install` again.

## Usage

```
modrinth-bump user current_version new_version [options]
```

You must provide a modrinth token with scope `Write versions` either through the `--token` arg or the environment variable `MODRINTH_TOKEN`. You may also provide this in a `.env` file located in the current directory or the repository root.

Positional Arguments:

- `user`: Your Modrinth username or id
- `current_version`: The target version to search for
- `new_version`: The new version to add as supported

Options:

- `token`/`t`: Provide a modrinth token. Takes priority over the environment variable
- `skip`/`s`: A slug or id for projects to skip bumping. May be specified multiple times to skip multiple projects
- `help`/`h`: Show a help page

### Examples

```
modrinth-bump ThePotatoArchivist 26.4 26.4.1
```
```
modrinth-bump ThePotatoArchivist 26.4 26.4.1 --token mrp_52875375
```
```
modrinth-bump ThePotatoArchivist 26.4 26.4.1 --skip emerald_tools --skip abe7ce5
```

## Limitations

- By design, only bumps the latest version available for each loader
- By design, ignores modpacks
- Only works for projects you are an owner/collaborator of
    - You can put someone else's username if you have version write permissions
- If you have more than 300 versions to update and a fast internet connection, you may exceed the Modrinth API ratelimit
