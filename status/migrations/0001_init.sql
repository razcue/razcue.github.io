-- The monitor's memory and the results shown on the page, as JSON
CREATE TABLE IF NOT EXISTS documents (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Checks per service and UTC day, for the 90 days of history
CREATE TABLE IF NOT EXISTS daily (
  service TEXT NOT NULL,
  day TEXT NOT NULL,
  checks INTEGER NOT NULL DEFAULT 0,
  failed INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (service, day)
);
