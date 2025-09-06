-- Corrigir classificações incorretas dos profissionais
UPDATE profiles SET 
  professional_type = 'psychologist',
  specialty_type = 'psicologia'
WHERE id = '66666666-6666-6666-6666-666666666666' AND first_name = 'Dra. Psicóloga';

UPDATE profiles SET 
  professional_type = 'doctor',
  specialty_type = 'medicina'
WHERE id = '55555555-5555-5555-5555-555555555555' AND first_name = 'Dr. Médico';

UPDATE profiles SET 
  professional_type = 'physiotherapist',
  specialty_type = 'fisioterapia'
WHERE id = '44444444-4444-4444-4444-444444444444' AND first_name = 'Dra. Fisioterapeuta';
