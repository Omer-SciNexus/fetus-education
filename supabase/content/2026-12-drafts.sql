-- Little Bloom content expansion, December 2026: 40 DRAFTS for editorial review.
--
-- 14 original stories, 18 activities and 8 relaxation scripts. Nothing here is published:
-- every item gets a single version with status 'draft' and no published version, so members
-- never see it. Editors find the drafts in /admin (Content tab), review them, and publish the
-- ones they approve through the normal workflow (docs/content/editorial-workflow.md).
--
-- Written to the content guidance (plan section 8.2): no claims about the baby's development,
-- no movement challenges, no copyrighted music, solo steps always, a transcript for every
-- audio script. None of it is health-related. Rights: original works by the project.
--
-- Safe to run more than once, locally (it is part of the seed) or once in the hosted SQL
-- editor: an item whose slug already exists is skipped, and nothing existing is changed.

create function pg_temp.add_draft(
  p_slug text, p_kind text, p_category text,
  p_title text, p_summary text, p_body text,
  p_solo text, p_together text, p_reflection text, p_minutes int,
  p_transcript text default null)
returns void
language plpgsql
as $$
declare
  v_item uuid;
begin
  if exists (select 1 from public.content_items where slug = p_slug) then
    return;
  end if;
  insert into public.content_items (slug, kind, category)
  values (p_slug, p_kind, p_category)
  returning id into v_item;
  insert into public.content_versions (
    item_id, version, status, title, summary, body, solo_steps, together_steps,
    reflection_prompt, duration_minutes, transcript, revision_note)
  values (
    v_item, 1, 'draft', p_title, p_summary, p_body, p_solo, p_together,
    p_reflection, p_minutes, p_transcript,
    'Draft from the December 2026 content expansion. Needs editorial review before publishing.');
end;
$$;

-- ===========================================================================
-- Stories to read aloud (kind 'story'). Original works; rights held by the project.
-- ===========================================================================

select pg_temp.add_draft('the-snail-who-took-the-long-way', 'story', 'story',
  'The Snail Who Took the Long Way', 'A slow journey turns out to be full of things worth seeing.',
$t$The Snail Who Took the Long Way

Every morning the animals of the meadow raced to the big oak tree. The hare got there first, then the squirrel, then the blackbird, who flew.

The snail got there last. Always last.

"Why do you take so long?" asked the hare one day.

The snail thought about it. "I stopped to look at a raindrop on a clover leaf," it said. "It had the whole sky inside it. Then I watched a ladybird climb a stem. Then I rested under a mushroom, because it was shaped like a little roof."

The hare was quiet for a moment. "I didn't see any of that," it said.

The next morning the hare walked beside the snail. It took the whole morning to reach the oak tree. The hare saw the raindrop, and the ladybird, and the little mushroom roof.

"That," said the hare, when they finally arrived, "was the best race I ever lost."

The end.$t$,
  '', '', 'What would you stop to look at on a slow walk?', 4);

select pg_temp.add_draft('the-quilt-of-small-squares', 'story', 'story',
  'The Quilt of Small Squares', 'A quilt where every square holds a memory.',
$t$The Quilt of Small Squares

Grandmother Wren kept a quilt at the end of her bed. It was not grand. It was made of small squares, each one different.

"This blue one," she said, "was from the shirt I wore on the day I learned to swim. This yellow one was a kitchen curtain in our first home. This one with the tiny stars was a scarf someone lent me on a cold evening and never asked to have back."

Every square had a story. Some were happy, some were a little sad, and some were just ordinary days that she wanted to keep.

"What will you add next?" asked the child beside her.

Grandmother Wren smiled. "Something from today," she said. "Today is worth a square too."

So they found a scrap of green ribbon from the parcel that had come that morning, and they stitched it on, slowly, side by side.

The end.$t$,
  '', '', 'Which ordinary day would you sew into a quilt?', 4);

select pg_temp.add_draft('the-bear-who-collected-sounds', 'story', 'story',
  'The Bear Who Collected Sounds', 'A bear fills a jar with the sounds it loves best.',
$t$The Bear Who Collected Sounds

Bramble the bear had a glass jar with a cork lid. It was empty, or so it seemed.

"What do you keep in there?" asked the owl.

"Sounds," said Bramble. "Listen."

In the morning, Bramble held the jar out in the rain and caught the patter on the leaves. At lunchtime, it caught the bubbling of the stream. In the afternoon, it caught a friend laughing at a joke, and the hum of bees in the clover.

In the evening, by the fire, it caught the gentle tick of the kettle as it warmed.

"But a jar cannot hold a sound," said the owl.

Bramble pressed the cork in, and held the jar close. "Mine can," it said. "Every time I look at it, I remember them all."

The owl looked at the jar for a long time. Then it went home to find a jar of its own.

The end.$t$,
  '', '', 'Which sound from today would you keep in a jar?', 4);

select pg_temp.add_draft('the-night-the-stars-came-down', 'story', 'story',
  'The Night the Stars Came Down', 'The stars visit a still pond for one quiet night.',
$t$The Night the Stars Came Down

On most nights the pond in the wood was dark and busy. Frogs splashed, reeds rustled, and the wind made little waves.

But one night everything was still. The frogs were sleeping. The reeds stood straight. The wind had gone somewhere far away.

And the stars came down.

They did not fall. They simply appeared, one by one, in the smooth black water. A small star by the lily pad. A bright one near the old stone. A whole silver river of them across the middle.

A moth landed on the bank and looked. A mouse came out of the long grass and looked. Even the old heron, who had seen everything, stood quite still and looked.

Nobody said a word. Nobody needed to.

In the morning the wind came back, and the pond was busy again. But the mouse, the moth and the heron remembered the night the stars came down, and they were glad they had been there.

The end.$t$,
  '', '', 'When did you last notice something quiet and beautiful?', 4);

select pg_temp.add_draft('the-little-cloud', 'story', 'story',
  'The Little Cloud', 'A small cloud finds out it is useful just as it is.',
$t$The Little Cloud

High above the hills floated a little cloud. The big clouds were grey and heavy and important. They made rain for the fields and thunder for the mountains.

"I can't make rain," said the little cloud sadly. "I'm too small."

It drifted over a farm, where a woman was hanging out washing in the hot sun. The little cloud passed over her, and for a moment she was in cool shade.

"Oh, that's nice," she said, and smiled up at the sky.

It drifted over a playground, where a dog was panting in the heat. The little cloud's shadow fell across the grass, and the dog lay down in it with a happy sigh.

By evening, the little cloud had made a hundred small shadows, and a hundred small moments of rest.

The sun set and turned the little cloud pink and gold. And the little cloud thought that perhaps being small was not so bad after all.

The end.$t$,
  '', '', 'What small kindness made a difference to you recently?', 4);

select pg_temp.add_draft('the-lighthouse-keepers-cat', 'story', 'story',
  'The Lighthouse Keeper''s Cat', 'A cat keeps watch with the lighthouse through a long night.',
$t$The Lighthouse Keeper's Cat

At the top of the lighthouse, where the big lamp turned and turned, lived a grey cat called Pebble.

Every evening, the keeper climbed the winding stairs, lit the lamp, and sat in his chair. And every evening, Pebble climbed up after him and sat in the window.

Together they watched the sea. They watched the fishing boats come home, their little lights bobbing. They watched the moon rise out of the water like a slow balloon.

When the fog rolled in, the keeper sounded the low horn, and Pebble's ears twitched at every note.

"You are a good lighthouse cat," said the keeper.

Pebble did not answer, because cats rarely do. But when the last boat was safely in the harbour, she curled up on the keeper's lap and purred, as if to say: we did it again.

Outside, the great light kept turning, all night long.

The end.$t$,
  '', '', 'Who keeps watch over you, in big or small ways?', 4);

select pg_temp.add_draft('the-tree-with-one-red-leaf', 'story', 'story',
  'The Tree with One Red Leaf', 'One leaf changes early and finds it is not alone.',
$t$The Tree with One Red Leaf

At the end of summer, a tree by the river was still completely green. All except one leaf, which had turned bright red overnight.

"Why am I different?" worried the red leaf. "Everyone else is green."

The leaves around it rustled kindly. "You're just a little early," they said. "That's all."

The red leaf was not sure. It hid behind a branch whenever the wind blew.

But each morning, something happened. A sparrow landed beside it. A child walking by pointed and said, "Look, the first red one!" An old man stopped on the bridge and smiled up at it.

A week later, another leaf turned red. Then another, and another. Soon the whole tree glowed orange, gold and crimson.

"You see?" said the leaves. "You showed us the way."

The red leaf held on tight in the autumn breeze, proud and bright.

The end.$t$,
  '', '', 'When have you been a little early, or a little different?', 4);

select pg_temp.add_draft('the-hedgehog-who-made-a-map', 'story', 'story',
  'The Hedgehog Who Made a Map', 'A hedgehog draws a map of the places it loves most.',
$t$The Hedgehog Who Made a Map

Hazel the hedgehog found a large leaf, a stick of charcoal, and a quiet afternoon.

"I'm going to make a map," she said.

She drew her home under the woodpile first, with a little curl of smoke for warmth. Then the path to the garden, and the flowerbed where the best beetles lived. Then the gap in the fence, and the puddle that showed the sky.

She drew the bench where an old lady sometimes left out a saucer of water. She drew the apple tree, and the soft patch of moss where she liked to rest.

When she had finished, she held up the leaf and looked at it.

It was not a map of the whole world. It was much better than that. It was a map of everywhere she loved.

She tucked it under the woodpile, so she would never forget the way.

The end.$t$,
  '', '', 'What would be on a map of the places you love?', 4);

select pg_temp.add_draft('the-window-seat', 'story', 'story',
  'The Window Seat', 'A window seat watches the year go by.',
$t$The Window Seat

In a tall old house there was a window seat with a faded cushion. It had been there for a very long time, and it liked to watch.

In winter it watched the snow fall, slow and soft, and the street go quiet and white.

In spring it watched the blossom on the cherry tree, and the birds building nests in the gutter.

In summer it watched children chalking pictures on the pavement, and people eating ice creams too quickly.

In autumn it watched the leaves blow past like little boats on the wind.

People came and sat on it, too. Someone reading. Someone with a cup of something warm. Someone who just wanted to look outside and think.

The window seat never minded who came. It simply held them, and let them look, and waited for the next season to come round again.

The end.$t$,
  '', '', 'Which season is outside your window right now?', 4);

select pg_temp.add_draft('the-river-and-the-stone', 'story', 'story',
  'The River and the Stone', 'A river learns that it does not have to rush.',
$t$The River and the Stone

A young river ran down the hillside, splashing and hurrying. "Quick, quick, quick," it sang. "I must get to the sea."

In the middle of the river sat a large, smooth stone.

"Why are you in such a hurry?" asked the stone.

"Because the sea is waiting," said the river.

"The sea has been waiting for a very long time," said the stone. "It will wait a little longer."

The river slowed down to think about this. And as it slowed, it noticed things it had rushed past before: the fish resting in the shadows, the ferns leaning over the bank, a kingfisher flashing blue.

The river still went to the sea, of course. Rivers always do. But now it took its time, curling round stones and pausing in pools.

And the sea, when it arrived, was very glad to see it.

The end.$t$,
  '', '', 'What would you notice if you slowed down a little?', 4);

select pg_temp.add_draft('the-postbox-at-the-end-of-the-lane', 'story', 'story',
  'The Postbox at the End of the Lane', 'A little red postbox carries letters full of news.',
$t$The Postbox at the End of the Lane

At the end of a winding lane stood a small red postbox. It wore a little cap of moss and had a slot like a smile.

Every day people came to post their letters. A birthday card for a cousin far away. A thank-you note in careful handwriting. A postcard with a picture of the sea.

The postbox never read them, of course. That would not be polite. But it could feel what was inside. Some letters were light and fizzy with good news. Some were heavy with missing someone. Some were warm all the way through.

Each afternoon the post van came, and the letters went off on their journeys, over hills and across towns and into other people's hands.

And the little postbox stood at the end of the lane, empty again, smiling its slot of a smile, ready to carry whatever came next.

The end.$t$,
  '', '', 'Who would you write a letter to today?', 4);

select pg_temp.add_draft('the-fox-who-hummed', 'story', 'story',
  'The Fox Who Hummed', 'A fox hums a tune that nobody taught it.',
$t$The Fox Who Hummed

In the woods there lived a fox who hummed. Nobody knew where the tune came from. It wasn't a song the birds sang, or the wind, or the stream.

"Where did you learn that?" asked the rabbit.

"I didn't learn it," said the fox. "It's just mine."

The fox hummed while it walked. It hummed while it watched the sunset. It hummed, very softly, while it curled up to sleep.

One day the rabbit tried humming too. It came out wobbly and strange, and the rabbit laughed. But it kept going, and soon it had a tune of its own: short and hoppy, like a rabbit.

Then the badger found a low, rumbly tune. The wren found a quick, bright one.

By the end of the summer the whole wood was humming, each animal its own tune, all of them together.

And the fox, listening, thought it was the loveliest music it had ever heard.

The end.$t$,
  '', '', 'Is there a tune you hum without thinking?', 4);

select pg_temp.add_draft('the-baker-who-baked-at-dawn', 'story', 'story',
  'The Baker Who Baked at Dawn', 'A baker starts every day before the town wakes up.',
$t$The Baker Who Baked at Dawn

Long before the sun came up, the windows of the little bakery glowed yellow. Inside, the baker was already at work.

She mixed flour and water and a pinch of salt. She kneaded the dough with floury hands, folding and pressing, folding and pressing. She shaped round loaves and long ones, and buns with a swirl of cinnamon.

While the town slept, the oven warmed the whole room. The smell of fresh bread drifted out under the door and down the empty street.

A cat on a wall lifted its nose. A milkman paused on his round. Upstairs, a child half-woke, smelled the bread, smiled, and went back to sleep.

When the sun finally rose, the shelves were full. The baker opened the door, turned the sign to OPEN, and sat down for a moment with a cup of something warm.

"Good morning," she said to the street. And the day began.

The end.$t$,
  '', '', 'What smell reminds you of a happy morning?', 4);

select pg_temp.add_draft('the-goodnight-garden', 'story', 'story',
  'The Goodnight Garden', 'Saying goodnight to everything in the garden, one by one.',
$t$The Goodnight Garden

When the sky turned lavender and the first star appeared, it was time to say goodnight to the garden.

"Goodnight, sunflowers," whispered the evening breeze. The sunflowers bowed their heavy heads.

"Goodnight, sweet peas." The sweet peas curled their tendrils tight.

"Goodnight, little vegetable patch, with your rows of sleepy carrots and your round, dozing cabbages."

"Goodnight, old wheelbarrow. Goodnight, watering can. Goodnight, bench under the apple tree."

The snail tucked itself into its shell. The blackbird sang one last song from the top of the fence. The moths came out to take their turn.

"Goodnight, garden," said the breeze, softer now.

And the garden, wrapped in the blue of the evening, settled down to dream of rain and sunshine and everything that would grow tomorrow.

The end.$t$,
  '', '', 'What would you say goodnight to tonight?', 3);

-- ===========================================================================
-- Activities (kind 'activity'). Solo steps always; together steps where they fit.
-- ===========================================================================

-- voice ---------------------------------------------------------------------
select pg_temp.add_draft('tell-the-story-of-today', 'activity', 'voice',
  'Tell the story of today', 'Turn an ordinary day into a short spoken story.',
  'Every day has a beginning, a middle and an end, even a quiet one. Telling it out loud, in your everyday voice, is a simple way to pause and notice it.',
$t$Find a comfortable spot.
Start with "Today began when…" and describe the morning.
Say one thing that happened in the middle of the day.
End with where you are right now.
Stop whenever you like. Short is perfect.$t$,
$t$Take turns telling the story of your day.
Add one detail to each other's stories.
Finish by choosing a title for the day together.$t$,
  'Give today a title.', 5);

select pg_temp.add_draft('read-a-recipe-aloud', 'activity', 'voice',
  'Read a recipe aloud', 'A favourite recipe, read slowly, like a story.',
  'Recipes have a lovely rhythm: a list of good things, then a few careful steps. Reading one aloud is a calm, ordinary way to use your voice.',
$t$Choose a recipe you like: from a book, a card, or your memory.
Read the list of ingredients slowly.
Read the steps, pausing between each one.
If you like, describe how it smells or tastes when it is ready.$t$,
$t$One of you reads the ingredients, the other reads the steps.
Talk about when you last made it, or when you might.$t$,
  'Which dish would you like to share with your family one day?', 5);

select pg_temp.add_draft('the-weather-report', 'activity', 'voice',
  'Give a weather report', 'A playful, made-up forecast for the day ahead.',
  'A light-hearted way to talk: give a weather report like a presenter, but make it about your day, your mood, or your plans.',
$t$Look out of the window, or think about the day.
Give a short "forecast": sunny spells of tea, a chance of a nap.
Keep it silly or keep it gentle, whatever suits you.
Sign off like a presenter: "Back to you."$t$,
$t$Each give a forecast for your own day.
Then give one for the day you will spend together.$t$,
  'What is the forecast for this week?', 3);

select pg_temp.add_draft('describe-a-favourite-place', 'activity', 'voice',
  'Describe a favourite place', 'Take a spoken tour of somewhere you love.',
  'Describing a place out loud, slowly and in detail, can be a little journey in itself. It can be somewhere real, from long ago, or a place you hope to visit.',
$t$Choose a place that makes you feel at ease.
Describe what you would see first.
Add the sounds, the smells and the temperature.
Say why you love it.$t$,
$t$Describe your places to each other.
Ask one question about the other person's place.
Talk about a place you would like to go together.$t$,
  'Which place would you like to share one day?', 5);

-- family --------------------------------------------------------------------
select pg_temp.add_draft('a-call-to-someone-you-love', 'activity', 'family',
  'A call to someone you love', 'Ask a family member or friend to share a memory.',
  'The people around you hold stories you may never have heard. A short call, with one good question, can bring one to light.',
$t$Choose someone to call or message: a relative, an old friend, a neighbour.
Ask them for a memory: "What was I like as a child?" or "What was your first home like?"
Listen without rushing.
If you like, save what they told you as a memory.$t$,
$t$Choose one person each to call.
Afterwards, share what you each heard.$t$,
  'What story did you hear?', 10);

select pg_temp.add_draft('a-family-recipe-card', 'activity', 'family',
  'Write a family recipe card', 'Keep a dish that matters to your family.',
  'Many families have a dish that turns up at every gathering. Writing it down, with a line about who made it and when, turns it into a keepsake.',
$t$Choose a dish your family often made or still makes.
Write the ingredients and steps as well as you remember them.
Add one line: who made it, and when you ate it.
Save it as a memory, or keep the card somewhere safe.$t$,
$t$Each choose a dish from your own family.
Swap the cards and talk about the memories behind them.
Pick one to cook together.$t$,
  'Whose cooking do you remember best?', 15);

select pg_temp.add_draft('a-photo-from-before', 'activity', 'family',
  'Describe a photo from before', 'Talk about a photo from your own childhood.',
  'Old photos hold more than faces: the clothes, the room, the weather that day. Describing one out loud can bring back things you had forgotten.',
$t$Find a photo from your childhood, or one of your family from long ago.
Describe what you can see, as if to someone who cannot.
Say what you remember, or what you imagine, about that day.
If you like, save a memory about it.$t$,
$t$Each bring a photo from your own childhood.
Describe your photos to each other.
Find one thing they have in common.$t$,
  'What do you notice in the photo now that you did not before?', 10);

select pg_temp.add_draft('a-map-of-home', 'activity', 'family',
  'Draw a map of home', 'Sketch the places near you that you love.',
  'Not a proper map: a personal one. The bench, the shop, the tree, the corner where the light is best. The places that make up your everyday life.',
$t$Take a piece of paper and a pen.
Draw your home in the middle.
Add the nearby places you love, with a word or two for each.
Keep it simple. Wobbly lines are fine.$t$,
$t$Draw the map together, adding places in turn.
Each add one place the other might not know you love.$t$,
  'Which place on your map would you most like to share?', 10);

-- music ---------------------------------------------------------------------
select pg_temp.add_draft('hum-a-childhood-song', 'activity', 'music',
  'Hum a song from your childhood', 'A tune you remember, hummed in your own voice.',
  'Many people carry tunes from their own childhood: a lullaby, a playground song, something from the radio. Humming one softly is a simple way to share a bit of your past. Use your own voice at a comfortable volume; no speakers or headphones on the belly.',
$t$Think of a tune you remember from when you were small.
Hum it softly, at a comfortable volume.
If you remember any words, sing them, or make some up.
Say a sentence about where the tune comes from.$t$,
$t$Each hum a tune from your own childhood.
Guess where the other's tune comes from.$t$,
  'Where does your tune come from?', 5);

select pg_temp.add_draft('make-up-a-tiny-song', 'activity', 'music',
  'Make up a tiny song', 'Four short lines, any tune, no skill needed.',
  'You do not need to be musical. A tiny song can be four lines about breakfast, the weather or the cat. Silly is welcome. Sing in your own voice, at a comfortable volume.',
$t$Choose something to sing about: your morning, a pet, the view.
Make up four short lines. They do not need to rhyme.
Sing them to any tune, or to a tune you know.
Sing it again tomorrow if you liked it.$t$,
$t$Make up two lines each.
Put them together and sing the whole song.$t$,
  'What would you call your song?', 5);

select pg_temp.add_draft('a-gentle-rhythm', 'activity', 'music',
  'Tap a gentle rhythm', 'A slow, quiet rhythm with your fingertips.',
  'Rhythm can be calming: the tick of a clock, footsteps, rain. Tapping a slow rhythm with your fingertips on a table or your knee is a quiet way to settle.',
$t$Sit comfortably and rest your hands on a table or your knees.
Tap a slow, steady rhythm with your fingertips.
Try a pattern: tap, tap, rest. Tap, tap, rest.
Let it slow down until you stop.$t$,
$t$One of you taps a rhythm; the other copies it.
Swap, and take turns leading.$t$,
  'How do you feel after a few minutes of rhythm?', 3);

-- reflect -------------------------------------------------------------------
select pg_temp.add_draft('three-words-for-this-week', 'activity', 'reflect',
  'Three words for this week', 'Sum up the week in three words.',
  'Some weeks are hard to put into sentences. Three words can be enough to remember how a week felt.',
$t$Think back over the last seven days.
Choose three words that describe the week.
Write them down, or say them aloud.
If you like, add one sentence about why.$t$,
$t$Each choose three words for your week.
Compare them. Are any the same?$t$,
  'Which of your three words would you like to see next week too?', 3);

select pg_temp.add_draft('a-letter-to-future-you', 'activity', 'reflect',
  'A letter to future you', 'Write to yourself, a year from now.',
  'Writing to your future self is a way of noticing where you are now: what you are thinking about, hoping for and finding hard. It is only for you.',
$t$Start with "Dear me, a year from now".
Write about this week: what you are doing, and how you feel.
Write one hope and one question.
Save it as a private memory to read again later.$t$,
$t$Write your letters separately.
Decide together whether to share them now, or a year from now.$t$,
  'What do you hope future you remembers?', 10);

select pg_temp.add_draft('what-i-want-to-pass-on', 'activity', 'reflect',
  'Something I want to pass on', 'A tradition, a saying or a value worth keeping.',
  'Families pass things on: recipes, sayings, ways of celebrating, ways of being kind. Naming one you would like to keep can be a small, meaningful moment.',
$t$Think of something from your own family or life that you value.
It might be a tradition, a saying, a skill or a habit.
Write it down, with a line about where it comes from.
Save it as a memory.$t$,
$t$Each name one thing you would like to pass on.
Talk about how it might look in your family.$t$,
  'What would you like to pass on?', 5);

select pg_temp.add_draft('a-list-of-small-joys', 'activity', 'reflect',
  'A list of small joys', 'Five tiny things that made life a little better.',
  'Small joys are easy to miss: the first sip of a warm drink, a song on the radio, clean sheets. Listing a few can change how a day feels.',
$t$Write the numbers one to five.
Next to each, write one small thing you enjoyed recently.
The smaller, the better.
Keep the list somewhere you will see it.$t$,
$t$Write your lists separately.
Read them to each other, and add one joy you share.$t$,
  'Which small joy surprised you?', 5);

-- calm ----------------------------------------------------------------------
select pg_temp.add_draft('a-slow-warm-drink', 'activity', 'calm',
  'A slow warm drink', 'Five minutes with a warm drink and nothing else to do.',
  'Drinking something warm, slowly and without distractions, can be a small daily pause. Choose any drink you enjoy.',
$t$Make a warm drink you enjoy.
Hold the cup in both hands and notice its warmth.
Take small sips, slowly.
Put your phone out of reach until the cup is empty.$t$,
$t$Make a drink for each other.
Sit together without screens until you have both finished.$t$,
  'What did you notice during your pause?', 5);

select pg_temp.add_draft('window-watching', 'activity', 'calm',
  'Window watching', 'A few quiet minutes looking out of a window.',
  'Looking out of a window, without needing to do anything, is one of the simplest pauses there is.',
$t$Find a window and sit or stand comfortably.
Look at something far away, then something close.
Notice anything that moves: a bird, a cloud, a leaf.
Stay as long as you like.$t$,
$t$Look out of the same window together.
Take turns naming one thing you notice.$t$,
  'What did you see that you would normally miss?', 3);

select pg_temp.add_draft('five-senses-pause', 'activity', 'calm',
  'A five senses pause', 'Notice one thing for each of your senses.',
  'A gentle way to arrive in the present moment, wherever you are. There is no right answer for any of the senses.',
$t$Notice one thing you can see.
Notice one thing you can hear.
Notice one thing you can feel, like the chair beneath you.
Notice one thing you can smell, and one thing you can taste.
Take one slow breath, then carry on with your day.$t$,
$t$Take turns naming one thing for each sense.
See whether you noticed the same things.$t$,
  'Which sense was easiest to notice today?', 3);

-- ===========================================================================
-- Relaxation scripts (kind 'audio'). Transcripts only until audio is recorded;
-- each recording needs a rights-register record before it can be published.
-- ===========================================================================

select pg_temp.add_draft('arriving-in-the-morning', 'audio', 'calm',
  'Arriving in the morning', 'A short script to start the day gently.', '', '', '', '', 3,
$t$Before the day begins, take a moment to arrive.

Find a comfortable position, sitting or lying down.

Notice the light in the room. Is it bright, or soft, or still grey?

Notice the sounds: perhaps traffic, birds, or a quiet house.

You don't need to plan anything yet. Just notice that a new day is here.

Think of one small thing you are looking forward to, however small.

When you are ready, stretch in any way that feels comfortable, and begin your day at your own pace.$t$);

select pg_temp.add_draft('a-walk-by-the-sea', 'audio', 'calm',
  'A walk by the sea', 'An imagined walk along a quiet shore.', '', '', '', '', 5,
$t$Make yourself comfortable, and let your eyes close if that feels right.

Imagine you are standing at the edge of a quiet beach. The sand is cool and soft.

Ahead of you the sea stretches out, calm and blue-grey. Small waves fold onto the shore and slide back again.

Begin to walk slowly along the water's edge. Notice the sound of the waves, coming and going.

A gull calls somewhere far off. The air smells of salt.

You find a smooth stone and hold it in your hand. It is cool and heavy and has been shaped by the sea for a very long time.

Walk a little further, at your own pace. There is nowhere you need to be.

When you are ready, let the beach fade, notice the room around you, and open your eyes.$t$);

select pg_temp.add_draft('loosening-the-shoulders', 'audio', 'calm',
  'Loosening the shoulders', 'Letting go of a little tension in the neck and shoulders.', '', '', '', '', 4,
$t$Sit comfortably, with your feet resting on the floor if you can. Only move in ways that feel comfortable for you, and skip anything that doesn't.

Notice your shoulders. Are they lifted towards your ears?

Let them drop, just a little.

Let your jaw soften. Let your tongue rest in your mouth.

If it feels comfortable, slowly roll your shoulders back once, and then let them settle.

Let your hands rest heavy in your lap.

Notice the weight of your arms, supported.

Take a slow breath in, and as you breathe out, let your shoulders soften a little more.

When you are ready, carry this looser feeling into the rest of your day.$t$);

select pg_temp.add_draft('counting-soft-things', 'audio', 'calm',
  'Counting soft things', 'A gentle counting script for winding down.', '', '', '', '', 3,
$t$Get comfortable, and let your breathing find its own pace.

We are going to count soft things, slowly, from one to ten.

One: a pillow.
Two: a cloud.
Three: a cat curled up asleep.
Four: fresh snow.
Five: a warm blanket.
Six: moss on a stone.
Seven: a feather.
Eight: a peach.
Nine: a ball of wool.
Ten: the quiet at the end of the day.

If your mind wandered, that is completely fine.

Rest here for as long as you like.$t$);

select pg_temp.add_draft('rain-on-the-roof', 'audio', 'calm',
  'Rain on the roof', 'Imagine being warm and dry while rain falls outside.', '', '', '', '', 4,
$t$Make yourself comfortable, and imagine you are somewhere warm and dry.

Outside, it has begun to rain. Not a storm, just a steady, gentle rain.

Listen to it on the roof: a soft, even patter.

Listen to it on the window: small taps, and drops sliding down the glass.

You don't need to go anywhere. You are inside, and the rain is outside.

Let the sound of it fill the space around you.

Perhaps there is a blanket over your knees, or a warm drink nearby.

Rest here, listening, for as long as you like.

When you are ready, let the rain fade, and come back to the room.$t$);

select pg_temp.add_draft('letting-the-day-settle', 'audio', 'calm',
  'Letting the day settle', 'A short evening script to let the day go.', '', '', '', '', 4,
$t$The day is nearly over. Find a comfortable position.

Think of the day like a jar of water with sand in it, shaken up.

You don't need to do anything to it. Just let it rest.

Slowly, the sand begins to settle. The water clears.

If thoughts about today come, notice them, and let them sink slowly to the bottom.

Things you did. Things you didn't get to. All of it can rest now.

Tomorrow will come in its own time.

Let your breathing slow, and let the water be still.$t$);

select pg_temp.add_draft('a-kind-word-for-yourself', 'audio', 'calm',
  'A kind word for yourself', 'A moment of kindness, turned inwards.', '', '', '', '', 3,
$t$Sit or lie comfortably, and take a slow breath.

Think of how you might speak to a good friend who has had a long week.

Now say something like that to yourself, quietly or in your head.

It might be: "You are doing your best." Or: "It's alright to rest." Or simply: "Well done for today."

Choose words that feel true to you.

Say them once more, slowly.

Notice how it feels to hear something kind.

When you are ready, carry those words with you.$t$);

select pg_temp.add_draft('the-quiet-room', 'audio', 'calm',
  'The quiet room', 'Imagine a room of your own, made just for resting.', '', '', '', '', 5,
$t$Make yourself comfortable, and imagine a door in front of you.

Behind it is a quiet room, made just for you.

Open the door and step inside.

Notice the light. Perhaps it is soft and golden, or cool and blue.

Notice what is in the room: a comfortable chair, a window, plants, books, or nothing at all.

The room is completely quiet, except for the sounds you choose.

Find the most comfortable place in the room, and rest there.

You can come back here whenever you like.

When you are ready, walk back through the door, close it gently, and return to the room you are really in.$t$);
