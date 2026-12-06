-- Raise the per-family recording count from 10 to 25.
--
-- Today suggests recording a "little conversation" every day, but 10 recordings filled up
-- in under two weeks. The byte cap is the real storage guard and stays unchanged at
-- 20,000,000 bytes per family, so the pilot's worst case is still 25 x 20 MB = 500 MB of
-- the 1 GB free storage (plan section 5.2). At the recorder's 48 kbps, a two-minute
-- recording is about 0.7 MB, so 25 of them fit inside the byte cap.
update private.limits set value = 25 where key = 'max_recordings_per_family';
