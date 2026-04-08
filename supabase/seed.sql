-- Occasions islamiques (repères calendaires — jours fixes du calendrier hijri)
insert into public.islamic_occasions (hijri_month, hijri_day, name_fr, name_ar, type, fasting_recommended)
values
  (1, 1, 'Nouvel an hijri', 'رأس السنة الهجرية', 'special', false),
  (1, 10, 'ʿĀshūrāʾ', 'عاشوراء', 'major', true),
  (3, 12, 'Mawlid un Nabawī', 'المولد النبوي', 'special', false),
  (7, 27, 'Isrāʾ et Miʿrāj', 'الإسراء والمعراج', 'special', false),
  (8, 15, 'Nisf Shaʿbān', 'نصف شعبان', 'special', true),
  (9, 1, 'Début du Ramadan', 'بداية رمضان', 'major', true),
  (9, 17, 'Journée de la bataille de Badr', 'غزوة بدر', 'special', false),
  (9, 27, 'Laylat al-Qadr (référence)', 'ليلة القدر', 'special', true),
  (10, 1, 'ʿĪd al-Fiṭr', 'عيد الفطر', 'eid', false),
  (12, 9, 'Jour de ʿArafah', 'يوم عرفة', 'major', true),
  (12, 10, 'ʿĪd al-Aḍḥā', 'عيد الأضحى', 'eid', false),
  (12, 11, 'Ayām al-tashrīq (1)', 'أيام التشريق', 'special', false),
  (12, 13, 'Ayām al-tashrīq (fin)', 'أيام التشريق', 'special', false);
