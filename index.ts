#!/usr/bin/env node

import { configDotenv } from 'dotenv'
import { AuthFeature, GenericModrinthClient, ModrinthApiError, ModrinthServerError, type Labrinth } from '@modrinth/api-client'
import path from 'path'
import { realpathSync } from 'fs'
import getopts from 'getopts'

configDotenv({ quiet: true })
configDotenv({ quiet: true, path: path.join(path.dirname(realpathSync(process.argv[1])), '.env') })

const options = getopts(process.argv.slice(2), {
    alias: {
        token: ['t'],
        skip: ['s'],
        help: ['h'],
    },
    boolean: ['help'],
    string: ['token', 'skip'],
    default: {
        token: null,
        skip: [],
    }
}) as {
    _: string[],
    token: string | null,
    skip: string | string[],
    help: boolean,
}

const { _: [username, currentVersion, newVersion, ...remainder], skip, help, token: tokenArg } = options
const token = tokenArg ?? process.env.MODRINTH_TOKEN
const skipList = typeof skip === 'string' ? [skip] : skip

if (help || username === undefined || currentVersion === undefined || newVersion === undefined || remainder.length > 0) {
    console.error('Usage: modrinth-bump [username] [current version] [new version] --token=[token] --skip=[project]')
    process.exit(1)
}

if (token === undefined) {
    console.error('Missing token, please provide with --token or environment variable MODRINTH_TOKEN')
    process.exit(2)
}

const client = new GenericModrinthClient({
	userAgent: 'ThePotatoArchivist/modrinth-bump/1.0.0',
    // labrinthBaseUrl: 'https://staging-api.modrinth.com/',
	features: [new AuthFeature({ token })],
})

const projects = await client.labrinth.users_v2.getProjects(username)

const validProjects = projects.filter(project => project.project_type !== 'modpack' && !skipList.includes(project.slug) && !skipList.includes(project.id))

const projectVersions = await Promise.all(validProjects.map(project => 
    client.labrinth.versions_v2.getProjectVersions(project.id, {
        game_versions: [currentVersion],
        include_changelog: false,
    })
))

const selectedVersions = projectVersions
    .values()
    .flatMap(versions => {
        var byLoader: Record<string, Labrinth.Versions.v2.Version> = {}
        for (const version of versions)
            for (const loader of version.loaders)
                if (!(loader in byLoader))
                    byLoader[loader] = version
        return new Set(Object.values(byLoader))
    })
    .filter(version => !version.game_versions.includes(newVersion))
    .toArray()

let count = 0
for (const version of selectedVersions) {
    console.log(`Bumping ${version.name}`)
    try {
        await client.labrinth.versions_v3.modifyVersion(version.id, {
            game_versions: [...version.game_versions, newVersion]
        })
    } catch(e) {
        if (!(e instanceof ModrinthServerError) && !(e instanceof ModrinthApiError))
            throw e
        console.error(e.message)
        continue
    }
    count++
}

console.log(`Bumped ${count} versions`)
