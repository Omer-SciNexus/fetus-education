# Recording guide

How to turn a written relaxation script or lullaby into audio that plays in Little Bloom.
The app is ready for it: the player, the transcript, the offline rules and the rights check
are all in place. What is missing is a person reading the scripts.

**What to record**

- The relaxation scripts in [recording-scripts.md](./recording-scripts.md), each with the file
  name to use. Regenerate that list with `npm run content:scripts` after any script changes.
- Optionally, the three lullabies in `src/lib/prompts.ts` (Twinkle, Twinkle; Sleep, Baby,
  Sleep; Hush, Little Baby). They are public-domain words, but **the recording is new work
  and needs its own release**.

## 1. Before recording

- **Choose the voice.** One calm, unhurried voice for every script makes the set feel like one
  thing. A parent, a friend or a volunteer is fine; it does not need to be a professional.
- **Get a signed release** from that person (wording below). Keep it with the pilot records.
- **Read the script once out loud** before recording. If a sentence feels awkward, change it
  in `/admin` first, as a new draft version, so the transcript and the audio always match.

## 2. Recording

- **Equipment:** a phone voice-memo app is enough. Hold or rest the phone about 20 to 30 cm
  from the mouth, slightly to the side to avoid breath noise.
- **Room:** small and soft. Curtains, cushions, a bed or a wardrobe of clothes absorb echo.
  Turn off fans, fridges where possible, and notifications.
- **Pace:** slow, about two thirds of normal speaking speed. Where the script has a blank line,
  pause for one slow breath (about three seconds).
- **Voice:** warm and quiet, as if to someone sitting close by. Never whispered.
- **Mistakes:** pause, then re-read the whole sentence. Cut the mistake when editing.
- **No music or sound effects** unless you hold the rights to them, and none is needed.

## 3. Preparing the file

Each file should be **mono, AAC in `.m4a`, about 80 kbps, loudness about −16 LUFS**, with the
silence trimmed from the start. A five-minute script is then under 3 MB.

With [ffmpeg](https://ffmpeg.org/) (any recent version):

```bash
ffmpeg -i raw-recording.m4a \
  -af "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-16:TP=-1.5:LRA=11" \
  -ac 1 -ar 48000 -c:a aac -b:a 80k \
  public/editorial-assets/audio/<slug>.m4a
```

Listen to the result all the way through, on a phone speaker and on headphones.

## 4. Adding it to the app

1. Put the file at the path from the script pack, `public/editorial-assets/audio/<slug>.m4a`,
   and commit it with the release date in the message. Files over 25 MiB will not deploy.
2. In `/admin` → **Rights**, add a record: **asset path** `/editorial-assets/audio/<slug>.m4a`,
   **title**, **creator** (the person recorded), **license** ("Voice recording, release signed
   <date>") and **allowed uses** ("Little Bloom app and website").
3. Open the script in `/admin`, start a new version, set **Audio path** to
   `/editorial-assets/audio/<slug>.m4a`, and keep the transcript identical to the recording.
4. Review and publish as usual. **Publishing fails if the rights record is missing.**
5. Play it in the app on an iPhone (Safari) and an Android phone (Chrome).

**Lullabies** are not in the content workflow, so the rights check cannot stop a mistake.
Add the rights record anyway (step 2), then add `audio: { path, credit }` to the lullaby in
`src/lib/prompts.ts`. A unit test checks that the file exists and the credit is filled in.

## How audio behaves in the app

- It **never auto-plays**, and the transcript is always one tap away.
- Audio is **not saved for offline use**. The installed app's service worker leaves audio
  requests to the network, because phones fetch audio in pieces and Safari refuses a saved
  whole file. The transcript still works offline.
- The Talk page already says that no speakers or headphones on the belly are needed. Keep
  recordings at a normal speaking volume so that stays true.

## Voice recording release (template)

> I, [name], agree that the recordings I make of Little Bloom scripts and lullabies, made on
> [date(s)], may be used by [operator name] in the Little Bloom app and its website, without
> payment, for as long as Little Bloom runs. I may ask for my recordings to be removed from
> future versions at any time by writing to [support email]. I confirm that the recordings
> contain only my own voice.
>
> Signed: ______________________ Date: ______________

Replace the bracketed parts, as in the privacy notice. This template has not been checked
by a lawyer.
