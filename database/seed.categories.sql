TRUNCATE TABLE categories RESTART IDENTITY CASCADE;

INSERT INTO categories (name) VALUES ('Main Quests'), ('Side Quests'), ('Hard Quests'), ('This isnt true');
