-- Parent PIN hardening: store a PBKDF2 hash instead of the plaintext PIN,
-- and throttle verification attempts. Legacy plaintext rows keep working:
-- the first successful verify migrates them to a hash and nulls parent_pin.
ALTER TABLE parents ADD COLUMN parent_pin_hash TEXT;
ALTER TABLE parents ADD COLUMN parent_pin_salt TEXT;
ALTER TABLE parents ADD COLUMN pin_fail_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE parents ADD COLUMN pin_locked_until INTEGER;
