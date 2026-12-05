import { withPayload } from '@payloadcms/next/withPayload'
export default withPayload({
  poweredByHeader:false, devIndicators:false, experimental:{cpus:2},
  // Keep Drizzle and its PostgreSQL pool on the same Node module boundary so transactions pin one client.
  serverExternalPackages:['@payloadcms/db-postgres','pg'],
  async headers(){return [{source:'/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'same-origin'},{key:'X-Frame-Options',value:'SAMEORIGIN'}]}]},
})
