CREATE TABLE IF NOT EXISTS survey_responses (
 id TEXT PRIMARY KEY,
 submitted_at TEXT NOT NULL,
 locale TEXT NOT NULL CHECK(locale IN ('es','en')),
 service TEXT NOT NULL,
 rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
 attention TEXT NOT NULL CHECK(attention IN ('excellent','good','fair','poor')),
 outcome TEXT NOT NULL CHECK(outcome IN ('yes','partial','no')),
 comments TEXT NOT NULL DEFAULT '',
 customer_name TEXT NOT NULL DEFAULT '',
 email TEXT NOT NULL DEFAULT '',
 marketing_consent INTEGER NOT NULL CHECK(marketing_consent IN (0,1)),
 privacy_version TEXT NOT NULL,
 marketing_consent_at TEXT,
 notification_status TEXT NOT NULL DEFAULT 'pending' CHECK(notification_status IN ('pending','accepted','failed')),
 notification_id TEXT,
 CHECK(marketing_consent = 0 OR (email <> '' AND marketing_consent_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS survey_submitted_at ON survey_responses(submitted_at);
CREATE INDEX IF NOT EXISTS survey_notification_status ON survey_responses(notification_status);
