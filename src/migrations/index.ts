import * as migration_20261203_193043_initial from './20261203_193043_initial';
import * as migration_20261203_195523_editorial_chapters from './20261203_195523_editorial_chapters';

export const migrations = [
  {
    up: migration_20261203_193043_initial.up,
    down: migration_20261203_193043_initial.down,
    name: '20261203_193043_initial',
  },
  {
    up: migration_20261203_195523_editorial_chapters.up,
    down: migration_20261203_195523_editorial_chapters.down,
    name: '20261203_195523_editorial_chapters'
  },
];
