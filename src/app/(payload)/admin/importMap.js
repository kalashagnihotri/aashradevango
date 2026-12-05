import { PageSectionRowLabel as PageSectionRowLabel_9a12dfd1006bae7a633bc5170a20f199 } from '../../../cms/HomepageCardEditor'
import { SearchPreview as SearchPreview_13338834a8852bf81597d16f9837a5de } from '../../../cms/NavigationPreview'
import { CinematicMediaPreview as CinematicMediaPreview_d68034de5d5a859db26b8ba11c2cf0b7 } from '../../../cms/CinematicMediaPreview'
import { CasePanel as CasePanel_97a725d361c75c97acb13ec031e4b916 } from '@/operations/StaffPanels'
import { OutboxPanel as OutboxPanel_97a725d361c75c97acb13ec031e4b916 } from '@/operations/StaffPanels'
import { HomepageCardEditor as HomepageCardEditor_9a12dfd1006bae7a633bc5170a20f199 } from '../../../cms/HomepageCardEditor'
import { CardCountField as CardCountField_9a12dfd1006bae7a633bc5170a20f199 } from '../../../cms/HomepageCardEditor'
import { PhotoCardRowLabel as PhotoCardRowLabel_9a12dfd1006bae7a633bc5170a20f199 } from '../../../cms/HomepageCardEditor'
import { NavigationPreview as NavigationPreview_13338834a8852bf81597d16f9837a5de } from '../../../cms/NavigationPreview'
import { NavigationRowLabel as NavigationRowLabel_13338834a8852bf81597d16f9837a5de } from '../../../cms/NavigationPreview'
import { AppearancePreview as AppearancePreview_a7ad1a43a73febb62ceba8f25c196c55 } from '../../../cms/AppearanceEditor'
import { ColorField as ColorField_a7ad1a43a73febb62ceba8f25c196c55 } from '../../../cms/AppearanceEditor'
import { default as default_d76ce1648bd6d7b5b39cacb997124106 } from '../../../operations/IntakeAvailabilityPreview'
import { ReportsPanel as ReportsPanel_97a725d361c75c97acb13ec031e4b916 } from '@/operations/StaffPanels'
import { StaffIcon as StaffIcon_b353b1a9387eb9b20668d89935010af1 } from '../../../cms/StaffBrand'
import { StaffLogo as StaffLogo_b353b1a9387eb9b20668d89935010af1 } from '../../../cms/StaffBrand'
import { StudioCommand as StudioCommand_860191255e378a099825ad15d3e97e92 } from '../../../cms/StudioCommand'
import { StaffThemeToggle as StaffThemeToggle_4f3d14daf4168e2f984d95ee3ca00037 } from '../../../cms/StaffThemeToggle'
import { StudioNavigation as StudioNavigation_860191255e378a099825ad15d3e97e92 } from '../../../cms/StudioCommand'
import { default as default_1ae68d6445ef908eeafa947d488caab0 } from '../../../cms/Dashboard'
import { default as default_6d8c7af9faaaf1aca282e7880711ae55 } from '../../../cms/StudioPagesServer'
import { default as default_13f264aba7b9d4209984cb5cd8c986e1 } from '../../../cms/StudioCinematicServer'
import { default as default_167462a5434d13f3741c4a92637da77c } from '../../../operations/StudioInbox'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'
import { S3ClientUploadHandler as S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24 } from '@payloadcms/storage-s3/client'

/** @type import('payload').ImportMap */
export const importMap = {
  "/cms/HomepageCardEditor#PageSectionRowLabel": PageSectionRowLabel_9a12dfd1006bae7a633bc5170a20f199,
  "/cms/NavigationPreview#SearchPreview": SearchPreview_13338834a8852bf81597d16f9837a5de,
  "/cms/CinematicMediaPreview#CinematicMediaPreview": CinematicMediaPreview_d68034de5d5a859db26b8ba11c2cf0b7,
  "@/operations/StaffPanels#CasePanel": CasePanel_97a725d361c75c97acb13ec031e4b916,
  "@/operations/StaffPanels#OutboxPanel": OutboxPanel_97a725d361c75c97acb13ec031e4b916,
  "/cms/HomepageCardEditor#HomepageCardEditor": HomepageCardEditor_9a12dfd1006bae7a633bc5170a20f199,
  "/cms/HomepageCardEditor#CardCountField": CardCountField_9a12dfd1006bae7a633bc5170a20f199,
  "/cms/HomepageCardEditor#PhotoCardRowLabel": PhotoCardRowLabel_9a12dfd1006bae7a633bc5170a20f199,
  "/cms/NavigationPreview#NavigationPreview": NavigationPreview_13338834a8852bf81597d16f9837a5de,
  "/cms/NavigationPreview#NavigationRowLabel": NavigationRowLabel_13338834a8852bf81597d16f9837a5de,
  "/cms/AppearanceEditor#AppearancePreview": AppearancePreview_a7ad1a43a73febb62ceba8f25c196c55,
  "/cms/AppearanceEditor#ColorField": ColorField_a7ad1a43a73febb62ceba8f25c196c55,
  "/operations/IntakeAvailabilityPreview#default": default_d76ce1648bd6d7b5b39cacb997124106,
  "@/operations/StaffPanels#ReportsPanel": ReportsPanel_97a725d361c75c97acb13ec031e4b916,
  "/cms/StaffBrand#StaffIcon": StaffIcon_b353b1a9387eb9b20668d89935010af1,
  "/cms/StaffBrand#StaffLogo": StaffLogo_b353b1a9387eb9b20668d89935010af1,
  "/cms/StudioCommand#StudioCommand": StudioCommand_860191255e378a099825ad15d3e97e92,
  "/cms/StaffThemeToggle#StaffThemeToggle": StaffThemeToggle_4f3d14daf4168e2f984d95ee3ca00037,
  "/cms/StudioCommand#StudioNavigation": StudioNavigation_860191255e378a099825ad15d3e97e92,
  "/cms/Dashboard#default": default_1ae68d6445ef908eeafa947d488caab0,
  "/cms/StudioPagesServer#default": default_6d8c7af9faaaf1aca282e7880711ae55,
  "/cms/StudioCinematicServer#default": default_13f264aba7b9d4209984cb5cd8c986e1,
  "/operations/StudioInbox#default": default_167462a5434d13f3741c4a92637da77c,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1,
  "@payloadcms/storage-s3/client#S3ClientUploadHandler": S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24
}
