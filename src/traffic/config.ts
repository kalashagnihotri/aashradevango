import type { CollectionConfig } from 'payload'
import { deny } from '@/cms/access'

// Traffic is read as an aggregate on the dashboard. Payload never serves these rows.
export const SiteTraffic: CollectionConfig = {
  slug: 'site-traffic',
  admin: { hidden: true },
  access: { read: deny, create: deny, update: deny, delete: deny },
  lockDocuments: false,
  timestamps: false,
  indexes: [{ fields: ['day', 'path', 'source'], unique: true }],
  fields: [
    { name: 'day', type: 'text', required: true },
    { name: 'path', type: 'text', required: true },
    { name: 'source', type: 'text', required: true },
    { name: 'views', type: 'number', required: true },
    { name: 'visits', type: 'number', required: true },
  ],
}
