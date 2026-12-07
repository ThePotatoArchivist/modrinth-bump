#!/usr/bin/env node

import { configDotenv } from 'dotenv'
import { AuthFeature, GenericModrinthClient } from '@modrinth/api-client'
import path from 'path'

configDotenv({ quiet: true })
configDotenv({ quiet: true, path: path.join(path.dirname(process.argv[1]), '.env') })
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
	features: [new AuthFeature({ token })],
})

const projects = await client.labrinth.projects_v2.search({
    facets: [
        [`versions:${currentVersion}`],
        ['project_type:mod'],
        [`author:${username}`]
    ],
    limit: 100,
})

const projectVersions = (await Promise.all(projects.hits.map(project => client.labrinth.versions_v2.getProjectVersions(project.project_id, {
    game_versions: [currentVersion],
    limit: 1,
}))))
    .map(([first]) => first)
    .filter(version => version !== undefined)

for (const version of projectVersions) {
    console.log(`Bumping ${version.name}`)
    await client.labrinth.versions_v3.modifyVersion(version.id, {
        game_versions: [...version.game_versions, newVersion]
    })
}

console.log(`Bumped ${projectVersions.length} versions`)