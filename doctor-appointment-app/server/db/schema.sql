CREATE TABLE IF NOT EXISTS doctors (
  id text PRIMARY KEY,
  name text NOT NULL,
  specialty text NOT NULL,
  initials text NOT NULL,
  color text NOT NULL,
  rating numeric(2, 1) NOT NULL,
  experience integer NOT NULL,
  location text NOT NULL,
  bio text NOT NULL,
  working_days integer[] NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id text PRIMARY KEY,
  doctor_id text NOT NULL REFERENCES doctors(id),
  patient_id text NOT NULL,
  patient_name text NOT NULL,
  patient_phone text NOT NULL,
  date date NOT NULL,
  time text NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS appointments_doctor_slot_unique
  ON appointments (doctor_id, date, time)
  WHERE status <> 'cancelled';

CREATE INDEX IF NOT EXISTS appointments_patient_idx ON appointments (patient_id);
