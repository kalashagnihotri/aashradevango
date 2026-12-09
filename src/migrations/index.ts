import * as migration_20261203_193043_initial from './20261203_193043_initial';
import * as migration_20261203_195523_editorial_chapters from './20261203_195523_editorial_chapters';
import * as migration_20261204_204304_hosted_media_columns from './20261204_204304_hosted_media_columns';
import * as migration_20261204_211900_cinematic_photo_cards from './20261204_211900_cinematic_photo_cards';
import * as migration_20261205_153600_cinematic_studio from './20261205_153600_cinematic_studio';
import * as migration_20261205_181500_interior_page_settings from './20261205_181500_interior_page_settings';
import * as migration_20261209_120000_site_traffic from './20261209_120000_site_traffic';
import * as migration_20261209_164500_page_visibility from './20261209_164500_page_visibility';
import * as migration_20261209_221500_hosted_test_workflows from './20261209_221500_hosted_test_workflows';

export const migrations = [
  {
    up: migration_20261203_193043_initial.up,
    down: migration_20261203_193043_initial.down,
    name: '20261203_193043_initial',
  },
  {
    up: migration_20261203_195523_editorial_chapters.up,
    down: migration_20261203_195523_editorial_chapters.down,
    name: '20261203_195523_editorial_chapters',
  },
  {
    up: migration_20261204_204304_hosted_media_columns.up,
    down: migration_20261204_204304_hosted_media_columns.down,
    name: '20261204_204304_hosted_media_columns',
  },
  {
    up: migration_20261204_211900_cinematic_photo_cards.up,
    down: migration_20261204_211900_cinematic_photo_cards.down,
    name: '20261204_211900_cinematic_photo_cards'
  },
  {
    up:migration_20261205_153600_cinematic_studio.up,
    down:migration_20261205_153600_cinematic_studio.down,
    name:'20261205_153600_cinematic_studio',
  },
  {
    up:migration_20261205_181500_interior_page_settings.up,
    down:migration_20261205_181500_interior_page_settings.down,
    name:'20261205_181500_interior_page_settings',
  },
  {
    up: migration_20261209_120000_site_traffic.up,
    down: migration_20261209_120000_site_traffic.down,
    name: '20261209_120000_site_traffic',
  },
  {
    up: migration_20261209_164500_page_visibility.up,
    down: migration_20261209_164500_page_visibility.down,
    name: '20261209_164500_page_visibility',
  },
  {
    up: migration_20261209_221500_hosted_test_workflows.up,
    down: migration_20261209_221500_hosted_test_workflows.down,
    name: '20261209_221500_hosted_test_workflows',
  },
];
