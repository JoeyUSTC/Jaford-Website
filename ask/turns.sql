CREATE TABLE ask_turns (
  id INTEGER PRIMARY KEY,
  session_id TEXT NOT NULL,
  turn_no INTEGER NOT NULL,
  received_utc TEXT NOT NULL,
  ip TEXT,
  question TEXT NOT NULL,
  prior_answers INTEGER NOT NULL,
  consent TEXT NOT NULL,
  model TEXT NOT NULL,
  finished_utc TEXT,
  http_status INTEGER,
  answer TEXT,
  model_text TEXT,
  refs_json TEXT
);
--> statement-breakpoint
CREATE INDEX ask_session_turn ON ask_turns(session_id, id);
