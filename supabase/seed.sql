-- oneUPONzero: Initial Seed Data (85+ Interest Topics across 9 Realms & 13 Seed Communities)

insert into public.interests (name, category, is_custom) values
  -- Mythology & Traditions
  ('Mythology', 'Mythology & Traditions', false),
  ('Indian Mythology', 'Mythology & Traditions', false),
  ('Greek Mythology', 'Mythology & Traditions', false),
  ('Norse Mythology', 'Mythology & Traditions', false),
  ('Egyptian Mythology', 'Mythology & Traditions', false),
  ('Folklore & Legends', 'Mythology & Traditions', false),
  ('Ancient Epics', 'Mythology & Traditions', false),
  ('Comparative Religion', 'Mythology & Traditions', false),

  -- Sciences & Cosmos
  ('Science', 'Sciences & Cosmos', false),
  ('Space', 'Sciences & Cosmos', false),
  ('Astronomy', 'Sciences & Cosmos', false),
  ('Astrophysics', 'Sciences & Cosmos', false),
  ('Physics', 'Sciences & Cosmos', false),
  ('Quantum Physics', 'Sciences & Cosmos', false),
  ('Chemistry', 'Sciences & Cosmos', false),
  ('Biology', 'Sciences & Cosmos', false),
  ('Genetics', 'Sciences & Cosmos', false),
  ('Neuroscience', 'Sciences & Cosmos', false),
  ('Mathematics', 'Sciences & Cosmos', false),
  ('Earth & Climate', 'Sciences & Cosmos', false),
  ('Marine Biology', 'Sciences & Cosmos', false),

  -- Technology & Engineering
  ('Technology', 'Technology & Engineering', false),
  ('Artificial Intelligence', 'Technology & Engineering', false),
  ('Machine Learning', 'Technology & Engineering', false),
  ('Programming', 'Technology & Engineering', false),
  ('Cybersecurity', 'Technology & Engineering', false),
  ('Robotics', 'Technology & Engineering', false),
  ('Open Source', 'Technology & Engineering', false),
  ('Systems Architecture', 'Technology & Engineering', false),
  ('Game Development', 'Technology & Engineering', false),
  ('Web & Cloud', 'Technology & Engineering', false),
  ('UI/UX Design', 'Technology & Engineering', false),

  -- Mind, Philosophy & Society
  ('Psychology', 'Mind, Philosophy & Society', false),
  ('Philosophy', 'Mind, Philosophy & Society', false),
  ('Stoicism', 'Mind, Philosophy & Society', false),
  ('Ethics', 'Mind, Philosophy & Society', false),
  ('Logic & Reasoning', 'Mind, Philosophy & Society', false),
  ('Politics', 'Mind, Philosophy & Society', false),
  ('Economics', 'Mind, Philosophy & Society', false),
  ('Sociology', 'Mind, Philosophy & Society', false),
  ('Geopolitics', 'Mind, Philosophy & Society', false),
  ('Law & Policy', 'Mind, Philosophy & Society', false),
  ('Urbanism', 'Mind, Philosophy & Society', false),

  -- History & Civilizations
  ('History', 'History & Civilizations', false),
  ('Ancient History', 'History & Civilizations', false),
  ('Indian History', 'History & Civilizations', false),
  ('Archaeology', 'History & Civilizations', false),
  ('Anthropology', 'History & Civilizations', false),
  ('World Civilizations', 'History & Civilizations', false),
  ('Art History', 'History & Civilizations', false),
  ('Linguistics', 'History & Civilizations', false),

  -- Books, Film & Storytelling
  ('Literature', 'Books, Film & Storytelling', false),
  ('Poetry', 'Books, Film & Storytelling', false),
  ('Creative Writing', 'Books, Film & Storytelling', false),
  ('Science Fiction', 'Books, Film & Storytelling', false),
  ('Fantasy', 'Books, Film & Storytelling', false),
  ('Movies', 'Books, Film & Storytelling', false),
  ('World Cinema', 'Books, Film & Storytelling', false),
  ('Anime & Manga', 'Books, Film & Storytelling', false),
  ('Theater & Drama', 'Books, Film & Storytelling', false),
  ('Journalism', 'Books, Film & Storytelling', false),

  -- Visual Arts, Music & Design
  ('Music', 'Visual Arts, Music & Design', false),
  ('Classical & Indie Music', 'Visual Arts, Music & Design', false),
  ('Photography', 'Visual Arts, Music & Design', false),
  ('Filmmaking', 'Visual Arts, Music & Design', false),
  ('Digital Art', 'Visual Arts, Music & Design', false),
  ('Architecture', 'Visual Arts, Music & Design', false),
  ('Graphic Design', 'Visual Arts, Music & Design', false),

  -- Games, Strategy & Curiosity
  ('Gaming', 'Games, Strategy & Curiosity', false),
  ('Chess', 'Games, Strategy & Curiosity', false),
  ('Board Games', 'Games, Strategy & Curiosity', false),
  ('Puzzles & Logic', 'Games, Strategy & Curiosity', false),
  ('Worldbuilding', 'Games, Strategy & Curiosity', false),
  ('Trivia & Quiz', 'Games, Strategy & Curiosity', false),
  ('Unexplained Mysteries', 'Games, Strategy & Curiosity', false),

  -- Health, Sports & World
  ('Fitness', 'Health, Sports & World', false),
  ('Nutrition', 'Health, Sports & World', false),
  ('Mental Wellness', 'Health, Sports & World', false),
  ('Meditation & Mindfulness', 'Health, Sports & World', false),
  ('Running & Endurance', 'Health, Sports & World', false),
  ('Cooking & Gastronomy', 'Health, Sports & World', false),
  ('Travel & Geography', 'Health, Sports & World', false),
  ('Entrepreneurship', 'Health, Sports & World', false),
  ('Personal Finance', 'Health, Sports & World', false),
  ('Sustainability', 'Health, Sports & World', false)
on conflict (name) do update
  set category = excluded.category,
      is_custom = false;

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
  ),
  (
    'mythology-and-folklore',
    'Mythology & Folklore',
    'Mythology',
    'Comparative myths, Puranic epics, Greek and Norse pantheons, regional Odia folk tales, and Jungian symbolism.',
    null,
    'English, Hindi & Odia',
    array['# comparative-myth', '# ancient-epics', '# regional-folklore'],
    array['Respect living cultural traditions and faiths.', 'Share sources or textual traditions when referencing epics.'],
    false
  ),
  (
    'literature-and-worldbuilding',
    'Literature & Worldbuilding',
    'Literature',
    'Slow book clubs, poetry, fantasy magic systems, hard sci-fi worldbuilding, and creative writing craft.',
    null,
    'English & Odia',
    array['# book-club', '# creative-writing', '# worldbuilding'],
    array['Mark major plot spoilers clearly.', 'Give constructive, kind feedback on drafts.'],
    false
  ),
  (
    'science-and-physics-circle',
    'Science & Physics Circle',
    'Science',
    'Quantum mechanics, evolutionary biology, neuroscience, pure mathematics, and climate science explained clearly.',
    null,
    'English & Hindi',
    array['# physics-math', '# biology-mind', '# climate-earth'],
    array['Distinguish established science from open hypotheses.', 'Ask foundational questions freely without judgment.'],
    false
  ),
  (
    'cinema-anime-and-music',
    'Cinema, Anime & Music',
    'Movies',
    'Slow cinema, Satyajit Ray, Studio Ghibli, independent music production, and deep soundtrack analyses.',
    null,
    'English, Hindi & Odia',
    array['# world-cinema', '# anime-manga', '# sound-and-score'],
    array['Tag endings and plot twists with spoiler warnings.', 'Critique craft, not taste.'],
    false
  ),
  (
    'economics-and-builders',
    'Economics & Builders',
    'Economics',
    'Macroeconomics, indie startups, sustainable business models, personal finance, and public policy.',
    null,
    'English & Hindi',
    array['# macro-markets', '# indie-builders', '# policy-notes'],
    array['No crypto shilling or get-rich-quick pitches.', 'Back arguments with data or clear reasoning.'],
    false
  )
on conflict (slug) do nothing;
