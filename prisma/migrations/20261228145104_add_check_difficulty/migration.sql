ALTER TABLE quests ADD CONSTRAINT add_check_difficulty CHECK (difficulty IN ('easy', 'medium', 'hard'));
