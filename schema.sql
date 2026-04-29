-- Function for trigger to update timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

create table if not exists public.doctors (
  id uuid not null default gen_random_uuid (),
  imacx_code text not null,
  name text not null,
  specialty text null,
  clinic_name text null,
  clinic_address text null,
  city text null,
  phone text not null,
  whatsapp_number text null,
  is_selected_by_marketing boolean null default true,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  "Territory" text null,
  "Employee Code" text null,
  constraint doctors_pkey primary key (id)
);

DROP TRIGGER IF EXISTS update_doctors_updated_at ON public.doctors;
create trigger update_doctors_updated_at BEFORE
update on doctors for EACH row
execute FUNCTION update_updated_at_column ();

create table if not exists public.camps (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null,
  doctor_id uuid not null,
  camp_date date not null,
  consent_form_url text null,
  status text not null default 'active'::text,
  total_patients integer null default 0,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  adequate_patients integer null,
  inadequate_patients integer null,
  rx_generated integer null,
  "Deksel Nano 60K_" integer null,
  "Deksel Neo 60K_" integer null,
  deksel_2k_syrup integer null,
  "Deksel 1K Spray_" integer null,
  "Deksel CD" integer null,
  "Deksel ND" integer null,
  constraint camps_pkey primary key (id),
  constraint camps_doctor_id_fkey foreign KEY (doctor_id) references doctors (id),
  constraint camps_status_check check (
    (
      status = any (
        array[
          'scheduled'::text,
          'active'::text,
          'completed'::text,
          'cancelled'::text
        ]
      )
    )
  )
);

DROP TRIGGER IF EXISTS update_camps_updated_at ON public.camps;
create trigger update_camps_updated_at BEFORE
update on camps for EACH row
execute FUNCTION update_updated_at_column ();

create table if not exists public.patients (
  id uuid not null default gen_random_uuid (),
  camp_id uuid not null,
  patient_number integer not null,
  initials text not null,
  age integer not null,
  gender text not null,
  height_feet integer null,
  height_inches integer null,
  height_meters numeric(4, 2) null,
  weight_kg numeric(5, 2) null,
  bmi numeric(4, 2) null,
  diabetes boolean null default false,
  hypertension boolean null default false,
  hypothyroidism boolean null default false,
  hyperthyroidism boolean null default false,
  other_comorbidity text null,
  section_a_score numeric null,
  section_b_score numeric null,
  total_score numeric null,
  risk_level text null,
  questionnaire_responses jsonb null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  pcos boolean null default false,
  constraint patients_pkey primary key (id),
  constraint patients_camp_id_patient_number_key unique (camp_id, patient_number),
  constraint patients_camp_id_fkey foreign KEY (camp_id) references camps (id),
  constraint patients_gender_check check (
    (
      gender = any (
        array['Male'::text, 'Female'::text, 'Other'::text]
      )
    )
  ),
  constraint patients_risk_level_check check (
    (
      risk_level = any (array['Adequate'::text, 'Inadequate'::text])
    )
  )
);

DROP TRIGGER IF EXISTS update_patients_updated_at ON public.patients;
create trigger update_patients_updated_at BEFORE
update on patients for EACH row
execute FUNCTION update_updated_at_column ();


create table if not exists public.users (
  id uuid not null default gen_random_uuid (),
  email text not null,
  name text not null,
  role text not null,
  imacx_id text null,
  phone text null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  territory text null,
  constraint users_pkey primary key (id),
  constraint users_imacx_id_key unique (imacx_id),
  constraint users_role_check check (
    (
      role = any (array['BE'::text, 'BM'::text, 'Marketing'::text])
    )
  )
);

DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
create trigger update_users_updated_at BEFORE
update on users for EACH row
execute FUNCTION update_updated_at_column ();


create table if not exists public.usersbm (
  id uuid not null default gen_random_uuid (),
  email text not null,
  name text not null,
  role text not null,
  imacx_id text null,
  phone text null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  territory text null,
  beterritory text null,
  constraint usersbm_pkey primary key (id),
  constraint usersbm_role_check check ((role = any (array['BM'::text])))
);

DROP TRIGGER IF EXISTS update_usersbm_updated_at ON public.usersbm;
create trigger update_usersbm_updated_at BEFORE
update on usersbm for EACH row
execute FUNCTION update_updated_at_column ();
