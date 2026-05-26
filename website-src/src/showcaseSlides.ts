/**
 * Static slide list — videos served from `public/website/<id>/rgb|normal/<id>.mp4`.
 * Vite copies `public/` as-is into `dist/` (no hashing, no bundling).
 *
 * To add/remove a clip: edit the FOLDERS array below and drop files under
 * `public/website/<id>/rgb/<id>.mp4` (+ `/normal/` if available).
 *
 * REPLACE labels: change the `label` field to a human-readable name (e.g. "Morphing").
 */

export type ShowcaseSlide = {
  id: string
  label: string
  rgbSrc: string
  normalSrc: string | undefined
}

const FOLDERS = [
  '02',
  '05',
  '11',
  '15',
  '26717a7d',
  '290af2dd',
  '2bb09323',
  '454e7d8a',
  '50b70c5f',
  '5c80e5e0',
  '6b6d89d4',
  '7b540da3',
  '7bd0521d',
  '7d7659d5',
  '80ad7988',
  '8e12cf09',
  '95db3c13',
  '9c306',
  '9c306c7b',
  'a306e2ee',
  'a3d0c28c',
  'bb319089',
  'be7deb26',
  'c2125d08',
  'dd4c51c1',
  'e1046572',
  'f94e2b76',
] as const

/**
 * Map from folder name → the mp4 filename stem inside it.
 * Most folders use the folder name as the stem; override exceptions here.
 */
const STEM_OVERRIDES: Record<string, string> = {
  '9c306': '9c306c7b',
}

function stem(folder: string): string {
  return STEM_OVERRIDES[folder] ?? folder
}

import { assetUrl } from './assetUrl'

export const SHOWCASE_SLIDES: ShowcaseSlide[] = FOLDERS.map((folder) => {
  const s = stem(folder)
  return {
    id: folder,
    label: folder.toUpperCase(),
    rgbSrc: assetUrl(`/website/${folder}/rgb/${s}.mp4`),
    normalSrc: assetUrl(`/website/${folder}/normal/${s}.mp4`),
  }
})
