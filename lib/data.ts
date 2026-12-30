// Deterministic seeded dataset shared by every dashboard, the classifier, and
// the analytics pages so all numbers stay consistent across the session.

export type Role = 'citizen' | 'department' | 'admin' | 'contractor'

export type CategoryKey =
  | 'streetlight'
  | 'pothole'
  | 'drainage'
  | 'waste'
  | 'water-leak'
  | 'fallen-tree'
  | 'zebra-crossing'
  | 'footpath'

export type CategoryConfig = {
  key: CategoryKey
  label: string
  department: string
  severity: 'High' | 'Medium' | 'Low'
  rationale: string
  strong: string[]
  weak: string[]
}

export const CATEGORY_CONFIG: CategoryConfig[] = [
  {
    key: 'streetlight',
    label: 'Streetlight outage',
    department: 'Electricity Board',
    severity: 'High',
    rationale: 'The description and image evidence match a public lighting asset failure.',
    strong: ['streetlight', 'street light', 'street lamp', 'lamp post', 'lamppost', 'light pole', 'no power', 'power cut'],
    weak: ['lamp', 'light', 'lights', 'pole', 'bulb', 'dark', 'flicker', 'flickering', 'not working', 'not lit', 'illumination', 'blackout', 'night', 'glow', 'dim', 'wire'],
  },
  {
    key: 'pothole',
    label: 'Pothole / road damage',
    department: 'Roads & Bridges',
    severity: 'High',
    rationale: 'Road-surface language indicates a mobility and safety hazard.',
    strong: ['pothole', 'potholes', 'road crack', 'broken road', 'road damage', 'crater', 'sinkhole'],
    weak: ['road', 'crack', 'asphalt', 'surface', 'bump', 'uneven', 'pavement', 'highway', 'accident', 'tyre', 'tire', 'damaged'],
  },
  {
    key: 'drainage',
    label: 'Drainage obstruction',
    department: 'Water & Sewage',
    severity: 'High',
    rationale: 'Water-flow terms indicate drainage capacity or maintenance failure.',
    strong: ['drain blocked', 'clogged drain', 'waterlogging', 'sewer overflow', 'stagnant water', 'drain overflow'],
    weak: ['drain', 'flood', 'sewer', 'stagnant', 'manhole', 'overflow', 'clog', 'blocked', 'gutter', 'monsoon', 'smell'],
  },
  {
    key: 'waste',
    label: 'Waste management',
    department: 'Municipal Corp',
    severity: 'Medium',
    rationale: 'The report describes a sanitation collection or dumping issue.',
    strong: ['garbage dump', 'overflowing bin', 'uncollected garbage', 'illegal dumping', 'trash pile'],
    weak: ['garbage', 'waste', 'dump', 'litter', 'bin', 'trash', 'rubbish', 'stink', 'rotting', 'smell'],
  },
  {
    key: 'water-leak',
    label: 'Water supply leak',
    department: 'Water & Sewage',
    severity: 'Medium',
    rationale: 'The report suggests a public water asset needs inspection.',
    strong: ['pipe burst', 'water leak', 'pipeline leak', 'burst pipe', 'leaking pipeline'],
    weak: ['leak', 'pipe', 'tap', 'water', 'leaking', 'seepage', 'wastage', 'supply', 'valve'],
  },
  {
    key: 'fallen-tree',
    label: 'Fallen tree / obstruction',
    department: 'Municipal Corp',
    severity: 'High',
    rationale: 'The report describes a fallen or hazardous obstruction on public infrastructure.',
    strong: ['fallen tree', 'tree fell', 'tree blocking', 'tree collapsed'],
    weak: ['tree', 'branch', 'fallen', 'blocking', 'obstruction', 'debris', 'storm'],
  },
  {
    key: 'zebra-crossing',
    label: 'Zebra crossing / signage',
    department: 'PWD',
    severity: 'Medium',
    rationale: 'Faded markings or missing signage at a pedestrian crossing reduce road safety.',
    strong: ['zebra crossing', 'crosswalk', 'faded crossing', 'pedestrian crossing', 'road marking'],
    weak: ['crossing', 'marking', 'signage', 'sign', 'faded', 'paint', 'pedestrian', 'stripes'],
  },
  {
    key: 'footpath',
    label: 'Footpath damage',
    department: 'Municipal Corp',
    severity: 'Medium',
    rationale: 'Damaged or obstructed footpaths create a pedestrian safety hazard.',
    strong: ['footpath broken', 'footpath damaged', 'broken pavement', 'footpath caved'],
    weak: ['footpath', 'sidewalk', 'kerb', 'curb', 'walkway', 'pedestrian path', 'tiles'],
  },
]

export const NEGATIONS = ['fixed', 'resolved', 'repaired', 'working fine', 'no longer', 'already fixed', 'sorted now']

export const DEPARTMENTS = Array.from(new Set(CATEGORY_CONFIG.map((c) => c.department)))

export const CONTRACTORS = [
  'Doon Infrastructure Ltd.',
  'Himalayan Civil Works',
  'Garhwal Build Consortium',
  'Uttarakhand Infra Ltd.',
  'Rispana Engineering',
  'Mussoorie Roadways Pvt.',
  'Shivalik Constructions',
]

export const CITIES = ['Dehradun City', 'Bidholi', 'Rajpur Road', 'Clement Town', 'Premnagar'] as const

export const LOCALITIES: Record<string, string[]> = {
  'Dehradun City': ['Clock Tower', 'Paltan Bazaar', 'Ballupur Chowk', 'Patel Nagar', 'Race Course'],
  Bidholi: ['UPES Gate', 'Kandoli Road', 'Bidholi Market', 'Thano Road'],
  'Rajpur Road': ['Rajpur Chowk', 'Sahastradhara Road', 'Vasant Vihar', 'Clement Chowk'],
  'Clement Town': ['ISBT Junction', 'Clement Town Market', 'Mothrowala Road'],
  Premnagar: ['Premnagar Chowk', 'Chakrata Road', 'Kargi Chowk'],
}

// Approximate real-world coordinates for the Dehradun localities above, used
// to geotag reports, tenders, and the map-style overview signals.
export const LOCALITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'Clock Tower': { lat: 30.3255, lng: 78.0422 },
  'Paltan Bazaar': { lat: 30.3229, lng: 78.0413 },
  'Ballupur Chowk': { lat: 30.3448, lng: 78.0468 },
  'Patel Nagar': { lat: 30.332, lng: 78.029 },
  'Race Course': { lat: 30.308, lng: 78.029 },
  'UPES Gate': { lat: 30.4231, lng: 77.9561 },
  'Kandoli Road': { lat: 30.431, lng: 77.964 },
  'Bidholi Market': { lat: 30.4205, lng: 77.9598 },
  'Thano Road': { lat: 30.4155, lng: 77.9705 },
  'Rajpur Chowk': { lat: 30.3546, lng: 78.0692 },
  'Sahastradhara Road': { lat: 30.3773, lng: 78.087 },
  'Vasant Vihar': { lat: 30.335, lng: 78.013 },
  'Clement Chowk': { lat: 30.3485, lng: 78.0605 },
  'ISBT Junction': { lat: 30.2846, lng: 78.021 },
  'Clement Town Market': { lat: 30.2875, lng: 78.0011 },
  'Mothrowala Road': { lat: 30.297, lng: 78.051 },
  'Premnagar Chowk': { lat: 30.348, lng: 77.966 },
  'Chakrata Road': { lat: 30.339, lng: 78.018 },
  'Kargi Chowk': { lat: 30.3025, lng: 77.9985 },
}

export function findNearestLocality(lat: number, lng: number) {
  let best = { name: 'Clock Tower', city: 'Dehradun City' as string, distance: Infinity }
  for (const [city, names] of Object.entries(LOCALITIES)) {
    for (const name of names) {
      const coords = LOCALITY_COORDS[name]
      if (!coords) continue
      const distance = Math.hypot(coords.lat - lat, coords.lng - lng)
      if (distance < best.distance) best = { name, city, distance }
    }
  }
  return best
}

export const STATUSES = ['Filed', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Citizen-Confirmed'] as const
export type Status = (typeof STATUSES)[number]

export type ComplaintRecord = {
  id: string
  category: CategoryConfig
  location: string
  city: string
  status: Status
  priority: 'Low' | 'Medium' | 'High'
  resolutionDays: number
  sanctioned: number
  spent: number
  flagged: boolean
  tenderId: string
  filedDaysAgo: number
}

export type TenderRecord = {
  id: string
  category: CategoryConfig
  title: string
  location: string
  city: string
  department: string
  contractor: string
  sanctioned: number
  spent: number
  progress: number
  status: 'Active' | 'Completed' | 'Under Warranty'
  warrantyUntil: string
  linkedComplaintIds: string[]
  scope: string
}

// Deterministic PRNG (mulberry32) so the dataset never differs between the
// server render and the client hydration pass.
function mulberry32(seed: number) {
  let a = seed
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20260906)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]
const between = (min: number, max: number) => Math.round(min + rand() * (max - min))

const CATEGORY_TARGET_COUNTS: Record<CategoryKey, number> = {
  'zebra-crossing': 22,
  drainage: 22,
  pothole: 22,
  footpath: 16,
  streetlight: 22,
  waste: 12,
  'water-leak': 12,
  'fallen-tree': 8,
}

function buildComplaints(): ComplaintRecord[] {
  const records: ComplaintRecord[] = []
  let seq = 100234

  CATEGORY_CONFIG.forEach((category) => {
    const count = CATEGORY_TARGET_COUNTS[category.key]
    for (let i = 0; i < count; i++) {
      const city = pick(CITIES)
      const location = pick(LOCALITIES[city])
      const status = pick(STATUSES)
      const resolved = status === 'Resolved' || status === 'Citizen-Confirmed'
      const sanctioned = between(180000, 4900000)
      const utilisation = resolved ? between(70, 100) : between(15, 85)
      const spent = Math.round((sanctioned * utilisation) / 100)
      const priority = category.severity === 'High' ? pick(['High', 'High', 'Medium'] as const) : pick(['Medium', 'Medium', 'Low'] as const)
      records.push({
        id: `JS-${seq++}`,
        category,
        location,
        city,
        status,
        priority,
        resolutionDays: resolved ? between(3, 90) : between(1, 45),
        sanctioned,
        spent,
        flagged: rand() < 0.08,
        tenderId: '',
        filedDaysAgo: between(1, 190),
      })
    }
  })

  return records
}

function buildTenders(complaints: ComplaintRecord[]): TenderRecord[] {
  const grouped = new Map<string, ComplaintRecord[]>()
  complaints.forEach((c) => {
    const key = `${c.category.key}-${c.city}`
    grouped.set(key, [...(grouped.get(key) ?? []), c])
  })

  const tenders: TenderRecord[] = []
  let seq = 1001

  grouped.forEach((group) => {
    const category = group[0].category
    const city = group[0].city
    const location = pick(LOCALITIES[city])
    const sanctioned = group.reduce((sum, c) => sum + c.sanctioned, 0)
    const spent = group.reduce((sum, c) => sum + c.spent, 0)
    const progress = sanctioned > 0 ? Math.min(100, Math.round((spent / sanctioned) * 100)) : 0
    const allResolved = group.every((c) => c.status === 'Resolved' || c.status === 'Citizen-Confirmed')
    const status: TenderRecord['status'] = allResolved ? pick(['Completed', 'Under Warranty']) : 'Active'
    const warrantyYear = status === 'Under Warranty' ? 2026 : 2027
    const id = `TN-${seq++}`
    group.forEach((c) => (c.tenderId = id))
    tenders.push({
      id,
      category,
      title: `${category.label.split(' /')[0]} rehabilitation — ${location}, ${city}`,
      location,
      city,
      department: category.department,
      contractor: pick(CONTRACTORS),
      sanctioned,
      spent,
      progress,
      status,
      warrantyUntil: `${warrantyYear}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
      linkedComplaintIds: group.map((c) => c.id),
      scope: `Repair and restore ${category.label.toLowerCase()} issues around ${location}, ${city}, including inspection, materials, and a defect-liability warranty period.`,
    })
  })

  return tenders
}

export const COMPLAINTS: ComplaintRecord[] = buildComplaints()
export const TENDERS: TenderRecord[] = buildTenders(COMPLAINTS)

export function findTender(id: string) {
  return TENDERS.find((t) => t.id === id)
}

export function formatINR(amount: number) {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`
  return `₹${amount.toLocaleString('en-IN')}`
}

export const TOTAL_SANCTIONED = TENDERS.reduce((sum, t) => sum + t.sanctioned, 0)
export const TOTAL_SPENT = TENDERS.reduce((sum, t) => sum + t.spent, 0)
export const RESOLVED_COUNT = COMPLAINTS.filter((c) => c.status === 'Resolved' || c.status === 'Citizen-Confirmed').length
export const AVG_RESOLUTION = Math.round(COMPLAINTS.reduce((sum, c) => sum + c.resolutionDays, 0) / COMPLAINTS.length)
export const FLAGGED_COUNT = COMPLAINTS.filter((c) => c.flagged).length
