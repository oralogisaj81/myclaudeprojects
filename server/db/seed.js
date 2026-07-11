import { pool } from '../db.js'

const doctors = [
  {
    id: 'd1',
    name: 'Dr. Ayesha Khan',
    specialty: 'Cardiology',
    initials: 'AK',
    color: '#e0729a',
    rating: 4.8,
    experience: 12,
    location: 'Riverside Medical Center, Room 204',
    bio: 'Specializes in preventive cardiology and heart rhythm disorders.',
    workingDays: [1, 2, 3, 4, 5],
  },
  {
    id: 'd2',
    name: 'Dr. Marcus Chen',
    specialty: 'Dermatology',
    initials: 'MC',
    color: '#5b8def',
    rating: 4.6,
    experience: 8,
    location: 'Downtown Health Plaza, Suite 5B',
    bio: 'Focuses on skin conditions, acne treatment, and cosmetic dermatology.',
    workingDays: [1, 3, 5],
  },
  {
    id: 'd3',
    name: 'Dr. Priya Sharma',
    specialty: 'Pediatrics',
    initials: 'PS',
    color: '#4caf7d',
    rating: 4.9,
    experience: 15,
    location: "Sunshine Children's Clinic",
    bio: 'Passionate about child development and family-centered care.',
    workingDays: [1, 2, 3, 4, 5],
  },
  {
    id: 'd4',
    name: "Dr. James O'Connor",
    specialty: 'General Physician',
    initials: 'JO',
    color: '#e0a72e',
    rating: 4.5,
    experience: 20,
    location: 'Main Street Family Practice',
    bio: 'Provides comprehensive primary care for patients of all ages.',
    workingDays: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'd5',
    name: 'Dr. Lena Petrova',
    specialty: 'Orthopedics',
    initials: 'LP',
    color: '#8e6de0',
    rating: 4.7,
    experience: 10,
    location: 'Riverside Medical Center, Room 310',
    bio: 'Expert in sports injuries, joint pain, and rehabilitation.',
    workingDays: [2, 3, 4, 5],
  },
  {
    id: 'd6',
    name: 'Dr. Samuel Osei',
    specialty: 'Dentist',
    initials: 'SO',
    color: '#2eb5c9',
    rating: 4.9,
    experience: 9,
    location: 'Bright Smile Dental Studio',
    bio: 'Gentle general and cosmetic dentistry for the whole family.',
    workingDays: [1, 2, 4, 5],
  },
  {
    id: 'd7',
    name: 'Dr. Naomi Fields',
    specialty: 'Neurology',
    initials: 'NF',
    color: '#c9622e',
    rating: 4.6,
    experience: 14,
    location: 'Downtown Health Plaza, Suite 8A',
    bio: 'Treats migraines, epilepsy, and other neurological conditions.',
    workingDays: [1, 2, 3],
  },
  {
    id: 'd8',
    name: 'Dr. Isabella Rossi',
    specialty: 'Gynecology',
    initials: 'IR',
    color: '#d13b6b',
    rating: 4.8,
    experience: 11,
    location: "Sunshine Women's Health Center",
    bio: "Dedicated to women's health at every stage of life.",
    workingDays: [1, 2, 3, 4, 5],
  },
]

for (const d of doctors) {
  await pool.query(
    `INSERT INTO doctors (id, name, specialty, initials, color, rating, experience, location, bio, working_days)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       specialty = EXCLUDED.specialty,
       initials = EXCLUDED.initials,
       color = EXCLUDED.color,
       rating = EXCLUDED.rating,
       experience = EXCLUDED.experience,
       location = EXCLUDED.location,
       bio = EXCLUDED.bio,
       working_days = EXCLUDED.working_days`,
    [d.id, d.name, d.specialty, d.initials, d.color, d.rating, d.experience, d.location, d.bio, d.workingDays]
  )
}

console.log(`Seeded ${doctors.length} doctors.`)
await pool.end()
