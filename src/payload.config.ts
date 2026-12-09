import path from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { workflowCollections, workflowGlobals } from '@/operations/config'
import { financeCollections } from '@/finance/config'
import { SiteTraffic } from '@/traffic/config'
import { hostedTestStudioOrigin } from './cms/hosted-test-studio'
import { Media } from './cms/media'
import { Audit, Pages, Releases, Users, Website } from './cms/schema'
import { editorDevices } from './cms/editor-devices'
import { releaseEndpoint } from './cms/releaseEndpoint'
import { studioCinematicEndpoints } from './cms/studio-cinematic-endpoint'

const secret = process.env.PAYLOAD_SECRET
const databaseURL = process.env.DATABASE_URL
if (!secret || secret.length < 32 || !databaseURL) throw new Error('Provide DATABASE_URL and a PAYLOAD_SECRET with at least 32 characters.')
const origin = new URL(process.env.APP_ORIGIN || 'http://localhost:3000').origin
const csrf = [...new Set([origin, hostedTestStudioOrigin()?.origin ?? origin])]
const bucket = process.env.S3_BUCKET
const storageEndpoint = process.env.S3_ENDPOINT || process.env.AWS_ENDPOINT_URL_S3
export default buildConfig({
  secret, sharp, serverURL:origin, csrf, cors:[origin], telemetry:false,
  graphQL:{ disable:true }, upload:{limits:{fileSize:8 * 1024 * 1024},abortOnLimit:true},
  db: postgresAdapter({pool:{connectionString:databaseURL},push:process.env.LOCAL_DEMO === 'true',migrationDir:path.resolve('src/migrations')}),
  admin: {
    user:'users', avatar:'default', theme:'all',
    importMap:{baseDir:path.resolve('src'),importMapFile:path.resolve('src/app/(payload)/admin/importMap.js')},
    components:{
      actions:['/cms/StudioCommand#StudioCommand','/cms/StaffThemeToggle#StaffThemeToggle'],
      beforeNavLinks:['/cms/StudioCommand#StudioNavigation'],
      afterLogin:['/cms/StaffThemeToggle#StaffThemeToggle'],
      graphics:{Logo:'/cms/StaffBrand#StaffLogo',Icon:'/cms/StaffBrand#StaffIcon'},
      views:{
        dashboard:{Component:'/cms/Dashboard'},
        studioPages:{Component:'/cms/StudioPagesServer',path:'/studio/pages',exact:true},
        studioCinematic:{Component:'/cms/StudioCinematicServer',path:'/studio/cinematic',exact:true},
        operationsInbox:{Component:'/operations/StudioInbox',path:'/operations/inbox',exact:true},
      },
    },
    livePreview:{breakpoints:[...editorDevices]},
    meta:{titleSuffix:' · Aashrayalaya staff'},
  },
  typescript:{outputFile:path.resolve('src/payload-types.ts'),autoGenerate:false},
  collections:[Users,Pages,Media,Releases,Audit,...workflowCollections,...financeCollections,SiteTraffic],
  globals:[Website,...workflowGlobals], endpoints:[releaseEndpoint,...studioCinematicEndpoints],
  plugins:[s3Storage({
    enabled: Boolean(bucket), alwaysInsertFields:true, bucket:bucket || '', collections:{media:true}, clientUploads:false,
    config:{region:process.env.S3_REGION || process.env.AWS_REGION || 'us-east-1',endpoint:storageEndpoint,
      forcePathStyle:!!storageEndpoint,
      credentials:process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY ? {
        accessKeyId:process.env.S3_ACCESS_KEY_ID,secretAccessKey:process.env.S3_SECRET_ACCESS_KEY,
      } : undefined},
  })],
})
