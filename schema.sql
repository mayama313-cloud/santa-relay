CREATE TABLE IF NOT EXISTS totals (pool TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tickets (
 token TEXT PRIMARY KEY, season TEXT NOT NULL, ip TEXT NOT NULL,
 started INTEGER NOT NULL, seq INTEGER NOT NULL, used INTEGER, successor TEXT
);
CREATE INDEX IF NOT EXISTS frequency ON tickets(ip,used);
CREATE INDEX IF NOT EXISTS expiration ON tickets(started);
CREATE TRIGGER IF NOT EXISTS delivered AFTER UPDATE OF used ON tickets
WHEN OLD.used IS NULL AND NEW.used IS NOT NULL
BEGIN
 INSERT INTO totals VALUES(NEW.season,1)
 ON CONFLICT(pool) DO UPDATE SET n=n+1;
 INSERT INTO tickets(token,season,ip,started,seq)
 VALUES(NEW.successor,NEW.season,NEW.ip,NEW.started,NEW.seq+1);
END;