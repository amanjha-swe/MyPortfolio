CREATE TABLE IF NOT EXISTS milestone_stories (id integer PRIMARY KEY, entries jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS milestone_media (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), webp text NOT NULL);
