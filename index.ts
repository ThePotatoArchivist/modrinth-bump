#!/usr/bin/env node

import { configDotenv } from 'dotenv'
import { AuthFeature, GenericModrinthClient, ModrinthApiError, ModrinthServerError, type Labrinth } from '@modrinth/api-client'
import path from 'path'
import { realpathSync } from 'fs'

configDotenv({ quiet: true })
configDotenv({ quiet: true, path: path.join(path.dirname(realpathSync(process.argv[1])), '.env') })
const token = process.env.MODRINTH_TOKEN
const username = process.argv[2]
const currentVersion = process.argv[3]
const newVersion = process.argv[4]

if (token === undefined) {
    console.error('Missing token, please provide in environment variable MODRINTH_TOKEN')
    process.exit(2)
}

if (username === undefined || currentVersion === undefined || newVersion === undefined || process.argv.length != 5) {
    console.error('Usage: modrinth-bump [username] [current version] [new version]')
    process.exit(1)
}

const client = new GenericModrinthClient({
	userAgent: 'ThePotatoArchivist/modrinth-bump/1.0.0',
    // labrinthBaseUrl: 'https://staging-api.modrinth.com/',
	features: [new AuthFeature({ token })],
})

const projects = await client.labrinth.users_v2.getProjects(username)

const validProjects = projects.filter(project => project.project_type !== 'modpack')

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
