-- Niche Minds: Initial Seed Data (15 Interest Categories & 8 Seed Communities)

insert into public.interests (name, category, is_custom) values
  ('Technology', 'Technology & Science', false),
  ('Artificial Intelligence', 'Technology & Science', false),
  ('Programming', 'Technology & Science', false),
  ('Science', 'Technology & Science', false),
  ('Space', 'Technology & Science', false),
  ('Psychology', 'Technology & Science', false),
  ('Philosophy', 'Humanities & Culture', false),
  ('History', 'Humanities & Culture', false),
  ('Politics', 'Humanities & Culture', false),
  ('Literature', 'Humanities & Culture', false),
  ('Economics', 'Humanities & Culture', false),
  ('Fitness', 'Arts & Lifestyle', false),
  ('Gaming', 'Arts & Lifestyle', false),
  ('Music', 'Arts & Lifestyle', false),
  ('Movies', 'Arts & Lifestyle', false)
on conflict (name) do nothing;

insert into public.communities (slug, name, category, description, cover_url, languages, channels, rules, is_private) values
  (
    'space-and-the-unknown',
    'Space & The Unknown',
    'Space',
    'Orbital mechanics, JWST deep-field spectroscopy, backyard telescopes across Odisha, and Samanta Chandrasekhar’s naked-eye astronomical calculations.',
    '/images/cover_astrophysics.jpg',
    'English',
    array['# general-cosmos', '# observational-gear', '# orbital-math'],
    array['Keep discussions curious and respectful.', 'Share data or citations for empirical claims.', 'No self-promotion or spam links.'],
    false
  ),
  (
    'psychology-lab',
    'Psychology Lab',
    'Psychology',
    'Deep dives into episodic memory, cognitive bias, attention hygiene, and behavioral science without pop-psych clichés.',
    null,
    'English & Odia',
    array['# cognitive-science', '# study-notes', '# book-club'],
    array['Cite studies or clearly mark personal hypotheses.', 'Never offer clinical medical diagnoses.'],
    false
  ),
  (
    'tech-after-hours',
    'Tech After Hours',
    'Technology',
    'Systems architecture, local-first software, open-source tooling, and calm engineering craft after classes or work.',
    null,
    'English & Hindi',
    array['# systems-craft', '# local-first', '# open-source'],
    array['Critique architectures, never people.', 'Share reproducible benchmarks when comparing tools.'],
    false
  ),
  (
    'history-unpacked',
    'History Unpacked',
    'History',
    'Kalinga maritime trade, temple architecture, ancient trade routes, and primary-source historical analysis.',
    null,
    'Odia & English',
    array['# kalinga-maritime', '# architecture', '# primary-sources'],
    array['Distinguish primary historical records from folklore.', 'Stay respectful across regional perspectives.'],
    false
  ),
  (
    'philosophy-corner',
    'Philosophy Corner',
    'Philosophy',
    'Slow reading circles comparing Upanishadic inquiry, Buddhist logic, and Stoic ethics.',
    null,
    'Odia, Hindi & English',
    array['# slow-reading', '# stoic-ethics', '# eastern-logic'],
    array['Engage with arguments charitably.', 'Welcome first-time readers asking foundational questions.'],
    false
  ),
  (
    'fitness-human-body',
    'Fitness & Human Body',
    'Fitness',
    'Evidence-based strength training, endurance physiology, sleep science, and sustainable movement habits.',
    null,
    'English & Hindi',
    array['# physiology', '# running-endurance', '# recovery-sleep'],
    array['No pseudoscientific supplement marketing.', 'Respect individual starting points.'],
    false
  ),
  (
    'ai-explorers',
    'AI Explorers',
    'Artificial Intelligence',
    'Mechanistic interpretability, small language models for Odia and regional languages, and alignment research.',
    null,
    'English & Odia',
    array['# general-ai', '# odia-nlp', '# interpretability'],
    array['Share eval splits and methodology when claiming results.', 'Zero hype or clickbait threads.'],
    false
  ),
  (
    'gaming-universe',
    'Gaming Universe',
    'Gaming',
    'Narrative design, indie game mechanics, retro preservation, and thoughtful critiques beyond console wars.',
    null,
    'English & Hindi',
    array['# game-design', '# indie-gems', '# lore-analysis'],
    array['Mark major story spoilers clearly.', 'Keep critique focused on craft and design.'],
    false
  )
on conflict (slug) do nothing;
