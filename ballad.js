/* A balada em inglês: quadras escritas para o inglês, com rima própria no segundo e no quarto verso, e não traduzidas.
   O código guardado na partida aponta a quadra pela posição, então cada lista tem o mesmo tamanho da portuguesa em balada.js
   e a quadra de mesma posição só usa letras que a portuguesa também usa. Assim a mesma partida é cantada nos dois idiomas.
   Como lá, nada supõe se alguém é ele ou ela, e quadra nova entra sempre no fim, nos dois arquivos. */
const BALLAD = {
  vinte: [
    ['one', 'A twenty, clean, upon the die:\nthe table gave a groan.\nSo {s} took the opening turn\nas if it were a throne.'],
    ['ate', 'The die came up a perfect score,\nno room for a debate.\nThe first turn went to {s}, then,\nby courtesy of fate.'],
    ['ee', 'A twenty! someone had to shout,\nand all leaned in to see\nthe grin that {s} wore to say:\nthat one was meant for me.'],
    ['ound', 'A twenty on the opening roll\nwill hush a table round.\nThen {s} smiled down at the die\nand put a land on the ground.'],
    ['ore', 'The die said twenty, plain as day.\nIt can’t say any more.\nSo {s} led the evening off\nand did not hide the score.']],
  baixo: [
    ['in', 'With only {r} upon the die\nyou don’t expect to win.\nBut {s} had the best of it,\nand so we did begin.'],
    ['ow', 'The highest roll was {r}, no more,\na sad and sorry show.\nYet low as that was, {s} still\nwas first of all to go.'],
    ['est', 'The table rolled, and rolled so poor\nthat {r} was the best.\nIt fell to {s}, by that much,\nto start before the rest.'],
    ['eep', 'Good fortune hadn’t left its bed,\nthe dice were half asleep:\n{r} was enough for {s}\nto take the opening leap.'],
    ['old', 'The dice that night were made of ice,\nthe luck was thin and cold.\nStill, {s} took the lead with {r},\nif truth is to be told.']],
  dado: [
    ['ance', 'The die went dancing on the wood\nand {r} ended the dance.\nSo {s} had the opening turn\nby nothing more than chance.'],
    ['ue', 'Be quiet now, the lyre is mine\nand every word is true:\nthe die said {r}, {s} went,\nand all the trouble grew.'],
    ['art', 'Whoever tops the dice with {r}\nneeds no one’s leave to start.\nSo {s} took the opening turn\nand played it like an art.'],
    ['all', 'We let the dice decide the thing,\nand let them have the call:\nwith {r}, it was {s} who\nwent first before us all.'],
    ['and', 'The die spun round and made its choice:\non {r} it came to stand.\nThen {s} drew the opening card\nand laid the opening land.'],
    ['ay', 'All stories have to start somewhere,\nand ours begins today\nwith {r} on the die for {s},\nwho led us on our way.'],
    ['oad', 'The number {r} was the sign,\nand out the party strode:\nwith {s} walking at the front\nalong a stony road.'],
    ['air', 'A die will never keep a secret,\nits judgment’s always fair:\nit rolled to {r}, looked at {s},\nand said: begin from there.'],
    ['ed', 'The die ran quick across the wood,\nthen {r} was what it said.\nAnd that is how, with no more fuss,\n{s} got ahead.']],
  comeco: [
    ['est', 'The table filled, and every hand\nwas held close to the chest.\nThen {s} took the opening turn\nand never thought to rest.'],
    ['ight', 'The cards were dealt, the candle lit,\nno patience left that night.\nSo {s} set the wheel in motion\nand led us to the fight.'],
    ['eck', 'We shuffled up our destinies\nand cut each other’s deck.\nThen {s} laid the opening land\nwith nothing yet to wreck.'],
    ['ue', 'The cards had hardly settled down\nwhen looks of hunger flew.\nThen {s} was the first to move,\nand smiled like one who knew.'],
    ['ide', 'Somebody had to be the first,\nand no one would decide.\nThen {s} took the step alone,\nthe rest fell in beside.'],
    ['ell', 'With {s} let the tale begin,\nthe one I’ve come to tell:\na land laid down, a breath drawn in,\nand all of it was well.'],
    ['oke', 'Before the first of all the blows\na moment hung like smoke.\nThe silence held until the turn\nof {s}, when it broke.']],
  mesa: [
    ['ing', 'Now listen, for the lyre recalls\nhow all of this took wing:\nto battle rode {c} that night,\nand one was left to sing.'],
    ['an', 'Around the table there were {c},\nand so the tale began:\nwith {l} life in every chest\nand one quite tiny plan.'],
    ['ong', 'So {c} sat down, and every one\nwas itching to do wrong.\nIf I should tell you how it ends\nI’d go and spoil the song.'],
    ['ange', 'With {l} life for every soul\nwalked {c} into range.\nRemember well that number, friends,\nit’s just about to change.'],
    ['art', 'I don’t remember who went first,\nit hardly plays a part.\nI do remember {c} of them,\nand each played from the heart.'],
    ['ate', 'Around the table there were {c}.\nThe hour was early, or late:\nwhen cards are moving hand to hand\nthe clock can sit and wait.'],
    ['ook', 'Now tune your ears, for here’s a page\nfrom out the minstrel’s book:\nthere were {c} around the board,\nand how the table shook!']],

  golpe: [
    ['ade', 'When {a} raised the sword on high,\npoor {d} stood in its shade:\na single blow, and {n} it was,\nand no reply was made.'],
    ['alk', '{a}’s commander didn’t come\nto sit around and talk:\nit went for {d}, took {n},\nand left them white as chalk.'],
    ['all', 'Remember {a}’s mighty blow,\nit echoes down the hall:\nit cost {d} {n} in one go,\nwithout a warning call.'],
    ['udge', 'While {d} put faith in luck,\n{a} was nursing a grudge:\nit came to {n}, all at once,\nand luck refused to budge.'],
    ['een', 'When {a} came for {d} at last\nthe iron was sharp and keen:\nstraight through for {n}, no small talk,\nand not a word between.'],
    ['um', 'Said {a}: I’m attacking {d}.\nThe words had hardly come\nwhen {n} damage followed them\nas steady as a drum.'],
    ['ind', 'Of all the blows that fell that night\none lingers in my mind:\nwhen {a} hit {d} for {n},\nand it was far from kind.'],
    ['ed', '{a} sent the commander in.\n{d} saw, and never fled:\nthe damage came to {n} there,\nand nothing more was said.'],
    ['ore', 'If you had looked across at {d}\nyou’d see a closing door:\n{a} was coming in with {n},\nas no one had before.'],
    ['ame', 'The hardest hit of all the night\nwas one no one could claim\nto see ahead: {n}, by {a},\nwith {d} the only aim.']],
  perda: [
    ['ide', 'There came a blow, the heaviest one,\nno shelter far or wide:\n{d} lost {n} life at once\nand had nowhere to hide.'],
    ['ap', 'From where it came I couldn’t say,\nI only heard the slap:\nthere went {n} of {d}’s life.\nThe string was set to snap.'],
    ['ore', 'So {n} life just disappeared\nand no one could be sure.\n{d} looked around the table,\nthe table at the floor.'],
    ['ine', '{d} had it all in hand,\nor claimed it was all fine,\nuntil a tumble took {n}\nand ran right through the line.'],
    ['et', 'If {d} talks a little low,\nhere’s what you should not forget:\nit was {n}, all in a single go,\nand it isn’t over yet.'],
    ['all', 'There’s many a stumble that’s a trip,\nand then there is a fall.\nThe one {d} took was {n} deep,\nthe steepest of them all.'],
    ['ook', 'There is a number crossed in red\ninside of {d}’s book:\nit’s {n} life no longer there,\nand one blow all it took.'],
    ['eeze', 'The life of {d} took to the air\nlike leaves upon the breeze:\n{n} gone in just the one puff,\nas quickly as a sneeze.']],
  onda: [
    ['ee', 'A wave rose up from {a}’s side\nthat no one there could see:\nit pulled {n} from each life around\nand took them out to sea.'],
    ['ain', 'It rained down fire on everyone,\na fair and even rain:\nit took {n} from each life around,\nand {a} was the hurricane.'],
    ['ick', '{a} would not choose a target,\nand no one got to pick:\nit was {n} for each and all,\nso run, and make it quick.'],
    ['ake', '{a} struck the table hard\nand set the hall to quake:\nthere went {n} from each life around,\nfor pure fairness’ sake.'],
    ['ust', 'When {a} opened up both arms\nthe ceiling turned to dust:\nit dropped {n} on every head\nin one tremendous gust.'],
    ['air', 'The blows of {a} have no aim,\nthey land just everywhere:\nthe damage came to {n} each,\nan equal, honest share.'],
    ['ill', '{a} came around to everyone\nto settle up the bill:\nit was {n} a head, in cash,\nand some are paying still.']],
  gotas: [
    ['op', 'It was a war of leaky taps,\nno blow to make hearts stop:\na point or two, now here, now there,\nand life went drop by drop.'],
    ['atch', 'Nobody swung a hammer here,\nthey fought it scratch by scratch:\na nibble here, a nibble there,\nuntil it burned the thatch.'],
    ['one', 'There was no master stroke to tell,\nno thunder, not a groan,\njust patience like the patient rain\nthat hollows out the stone.'],
    ['eet', 'Death didn’t gallop in that night,\nit came on its own two feet:\nby one and one, by two and two,\nand slowly took its seat.']],

  queda: [
    ['ong', '{f} was the first to fall.\nThe string gave out ere long.\nThe staff was left with silence where\nthere used to be a song.'],
    ['ap', 'The string of {f} was the first\nto stretch and then to snap.\nThe lyre is missing one good note\nand plays around the gap.'],
    ['air', '{f} took an early leave,\nand we all stopped to stare:\none lonely string was swinging loose,\nand humming in the air.'],
    ['ent', 'And who was first to go? {f}.\nThe string was pulled and bent,\nit let out one last crack of sound,\nand that was how it went.'],
    ['ice', '{f} was first to join the ranks\nof those who pay the price:\nthe cards face down, a drink in hand,\nand plenty of advice.'],
    ['ound', 'Someone has got to fall the first,\ntradition is quite sound.\nTonight the honor was for {f}\nto go and test the ground.'],
    ['air', '{f} has left the table now\nand all the table’s cares.\nThere’s room enough to stretch our legs\nacross the empty chairs.'],
    ['ou', '{f} was the first of strings\nto take a final bow.\nWho falls first gets to be the crowd,\nand is the happiest now.'],
    ['ack', 'For {f}, the song was shorter,\nthere was no turning back.\nBut who falls first has this at least:\nthe choosing of the snack.']],
  dupla: [
    ['une', 'So {f} and {g} both went down,\nand neither one too soon:\ntwo strings gave way in just one blow\nand left us out of tune.'],
    ['uck', 'Then {f} and {g} went down as one,\ntogether out of luck.\nTwo strings that used to ring all night\nfell quiet as they were struck.'],
    ['end', 'Then {f} and {g}, hand in hand,\nwent walking to the end:\nthere went one string, and then one more,\nas friend goes after friend.'],
    ['ink', 'Down went {f}, and then {g},\ntogether past the brink.\nYou would have missed the whole collapse\nif you had stopped to blink.'],
    ['ue', 'First it was {f}, then {g},\nas if they’d heard their cue:\ntwo broken strings upon the wind,\na song arranged for two.']],

  virada: [
    ['ore', '{v} was hanging on at {m}\nwith death outside the door.\nIt knocked, it had the wrong address,\nand came around no more.'],
    ['im', 'Down to {m} life, {v} drank\nthe cup up to the brim,\nthen walked back slowly from the edge\nwhen all the lights were dim.'],
    ['ack', '{v} was sitting there at {m}\nwhen everyone grew slack:\nthe table turned away too soon,\nand then the tale turned back.'],
    ['et', 'With only {m} life remaining\nno one would place a bet.\n{v} kept the answer hidden:\nthe time had not come yet.'],
    ['ell', 'I saw {v} with {m} life left\nbeside the deepest well.\nThe well called out the name, and heard:\nnot tonight, farewell.'],
    ['ed', 'So {v} was left with only {m},\na life hung by a thread.\nBut strings pulled tight can hold a lot,\nand hold they did instead.'],
    ['air', '{v} was sitting there at {m},\nthe rest began to share\nthe things that would be left behind.\nLook who still has the chair.']],
  duelo: [
    ['ade', 'So many times at {d}’s door\nhas {a}’s commander stayed\nthat by the end it knew the road\nwithout a hand on the blade.'],
    ['eet', 'Between {a} and {d} there was\na score they had to meet:\nthe damage came to {n} in all,\nand no one kept the receipt.'],
    ['ooz', 'With every target in the room\n{a} had a world to choose,\nbut it was {d}, {n} in all,\nwho went home with the bruise.'],
    ['ove', 'What {a} had in store for {d}\nwas not a lack of love,\nbut {n} damage, all the same,\ncame raining from above.'],
    ['ice', 'It landed once, it landed twice,\nthen came back to be precise:\n{a} would not let go of {d},\nand {n} was the price.'],
    ['ind', 'If you go out to look for {a},\nit’s {d} you first must find:\nthe damage there was {n} strong,\nand always the same kind.']],
  fonte: [
    ['ink', '{p} found a hidden spring\nand bent right down to drink:\nit gave {n} life in just one gulp,\nand death took time to think.'],
    ['ure', '{p} came upon a remedy\nwe envied, to be sure:\nit was {n} life all at once,\nas quick as any cure.'],
    ['ow', 'While everyone was losing life\n{p} thought it best to grow:\nand gained {n} life, all at once,\nwith no one to thank or owe.'],
    ['ale', 'Between one blow and then the next\n{p} let out more sail:\nit was {n} life on the books\nand wind to tell the tale.'],
    ['y', '{p} has struck a bargain with\nthe cellar or the sky:\nthere came {n} life all at once,\nand no one told us why.']],
  longa: [
    ['ow', 'An hour went by, and then one more,\nthe candle guttered low,\nand still no one put down their cards\nor made a move to go.'],
    ['all', 'The clock gave up on keeping time\nand slept upon the wall.\nThe game ran on, and on, and on,\nand no one rose at all.'],
    ['old', 'What once was cold had gotten warm,\nand what was hot was cold,\nand still the game went on and on,\nand no one thought to fold.'],
    ['ome', 'Some games are hardly anecdotes,\nand others are a tome.\nThis one came in a dozen parts\nbefore we all went home.']],

  farto: [
    ['ile', 'And {v} won it, with {L} life\nand quite an easy smile.\nThe table wants another go,\nthe lyre will rest a while.'],
    ['air', 'And {v} finished up at {L},\nwith life enough to spare.\nSome wins will cost you sweat and tears.\nThis didn’t muss a hair.'],
    ['ine', 'With {L} life, {v} came home\nand crossed the finish line.\nThey say there was a gust of wind,\nbut all the rest was fine.'],
    ['oud', '{v} won with life to burn,\nand told it to the crowd:\nthe count was {L}, every one\nread slowly and out loud.']],
  fio: [
    ['ory', '{v} made it to the end\nwith {L} life left, and glory.\nIt was that close, it was a hair,\nbut that’s what makes a story.'],
    ['and', 'With {L} life left, {v} was\nthe last who still could stand.\nA breath of wind, and this would be\na song for another hand.'],
    ['eet', 'With only {L} life remaining,\nbut never in defeat!\nFor {v} it was a victory\nthat came with sweat and heat.'],
    ['in', '{v} won with {L} life left\nand the shadow of a grin.\nThe string was worn so very fine\nthe tune was wearing thin.']],
  ligeiro: [
    ['up', 'It went by fast: the coffee was\nstill steaming in the cup\nwhen {v}, with the game all won,\nwas packing the cards up.'],
    ['ast', 'You blink, you miss it: hardly had\nit opened, it was past.\nSo {v} took the victory,\nand took it very fast.'],
    ['eeze', 'A short and sharp affair it was,\nas sudden as a sneeze:\n{v} won it all so quick\nthey want a recount, please.']],
  fim: [
    ['ung', 'And when the dust had settled down\nand the final string had rung,\nit was the theme of {v} we heard,\nand so the win was sung.'],
    ['ight', 'Now put the cards back in their box,\nthe night has said good night.\nThe table is {v}’s now, and\nthe table saw the fight.'],
    ['ay', 'So {v} is left at the table\nand no one else to play.\nLet’s hope the next one isn’t far:\nwe’ve debts enough to pay.'],
    ['ame', 'Go ask the lyre who won tonight\nand it will tell the name:\nit was {v}. As for the rest,\nthey lost, but not to shame.'],
    ['eer', 'So raise your glasses, every one,\nthe end of it is here:\nthe glory goes to {v} tonight,\nthe dishes, to who’s near.'],
    ['ue', 'And so the ballad finds its end,\nas honest ballads do:\nit was {v} who won the game,\nand all I sang was true.'],
    ['ain', '{v} has taken home the game,\nand here is the refrain:\nif you don’t like the way it went\nthen shuffle up again.'],
    ['own', 'Tonight the glory is {v}’s.\nTomorrow? A new crown.\nBut {v} is the name we’ll sing\nuntil the lights go down.'],
    ['ing', '{v} owns the final string,\nand how that string can sing!\nThe rest, already on the mend,\nwant one more go at the thing.'],
    ['op', '{v} has signed the evening off\nand put the name on top.\nWhoever wants to write above\nmust first make {v} stop.']],
  empate: [
    ['ow', 'Nobody won, and that’s all right:\nsome nights we never know.\nThe lyre will put its strings away\nuntil the next we go.'],
    ['ong', 'No victory and no defeat:\nthe table got along.\nSo put away the cards and grudges,\nand leave us with the song.'],
    ['end', 'There is no name inside my verse,\nno winner to commend.\nSome stories are the better for\nnot having any end.'],
    ['all', 'The lyre went looking for a name\nand found no name at all:\ntonight the win is everyone’s,\nand everyone stands tall.']],
  fatal: [
    ['ast', '{a} came in swinging for {n},\nand that hit was the last:\n{d} let go of all the cards,\nthe game already past.'],
    ['ark', 'Then {a} came with {n} in hand\nand {d}’s sky went dark.\nSome blows will leave you with a scar.\nThis didn’t leave a mark.'],
    ['ent', 'One swing, and {n} was in it:\nthe last of it was spent.\n{a} picked up the iron again,\nand down {d} went.'],
    ['um', '{d} was adding up the odds,\nbut {n} is quite a sum:\nthere {a}’s commander wrote the end,\nand all the strings went dumb.'],
    ['ore', 'Against a hit of {n} there is\nnot much you can do any more:\n{a} looked at {d} once,\nand {d} knew the score.']],
  veneno: [
    ['ade', 'It wasn’t lightning that took {f},\nand it wasn’t any blade:\nit was a slow and steady drip,\nthe way that poison’s made.'],
    ['ill', 'There still was life enough to spend,\nbut {f} had gone still:\nthe poison came to settle up\nand would not split the bill.'],
    ['ame', 'No fire was seen, no iron drawn,\nand {f} fell all the same:\na chill was climbing up the veins,\nand poison was its name.'],
    ['en', '{f} still had plenty of strength\nto fight it out, but then\nthe poison finished what it owed:\nit only counts to ten.'],
    ['ound', 'Beware of those who bring you down\nand never make a sound:\nit was the poison, sip by sip,\nthat brought {f} to the ground.']],
  ferro: [
    ['un', '{f} had life enough to spare\nand still the game was done:\nfrom one commander, all you get\nto take is twenty-one.'],
    ['ore', '{a}’s commander sure can count,\nand kept a careful score:\nit gave {f} twenty-one,\nand then it hit no more.'],
    ['aw', 'The life of {f} was plentiful,\nbut still the sword saw a flaw:\nfrom one commander, twenty-one,\nand that’s the ancient law.']],
  intocado: [
    ['un', 'It rained down blows on everyone,\nbut {v} felt nearly none.\nSome people hide inside the dark,\nand others in the sun.'],
    ['ate', 'The war came up to {v}’s house\nand hardly touched the gate.\nThe one who barely took a hit\ngot up to celebrate.'],
    ['ed', 'And while the table came to blows,\nand while the table bled,\n{v} was walking down the side\nwith no scratch, straight ahead.'],
    ['eer', 'Nobody laid a hand on {v}.\nWas it kindness, or was it fear?\nBy the time the table noticed that,\nthe end was already here.']],
  ponta: [
    ['ore', 'Who opened up has locked the place,\nit’s happened once before:\n{v} was the first one in\nand last one out the door.'],
    ['un', '{v} began the game, and then\ncame back to see it done.\nThe table, somewhere in between,\ntried hard to spoil the fun.'],
    ['ine', 'The opening step is but a step,\nyet {v} used it fine:\nthe first in line when it began,\nand first at the finish line.'],
    ['oot', '{v} sang the opening verse\nand then the last, to boot,\nand walked out of the tale again\nupon the same right foot.']],
  azar: [
    ['irst', 'What good is all the luck you need\nto be the one who’s first?\nGo on and ask {f} that,\nwho hit the ground the worst.'],
    ['y', '{f} was the one who said hello,\nand first to say goodbye:\ncame walking in by the front door\nand out in the wink of an eye.'],
    ['ound', 'To start is no advantage, friends,\nas {f} quickly found:\nthe first to put a card in play,\nthe first upon the ground.']],
  lider: [
    ['own', '{p} was sitting way up high\nwith {n}, and wore the crown.\nBut from up there, as all could see,\nit’s such a long way down.'],
    ['eep', '{p} had climbed the way to {n},\nthe road no longer steep.\nBut people with that much to lose\nhad better learn not to sleep.'],
    ['ight', 'With {n} life in hand, {p}\nwas shining, oh so bright.\nBut those who glow amid the dark\nare easy to keep in sight.'],
    ['ong', '{p} had {n} life, the game\nwas almost won all along.\nBut almost, as we surely know,\nhas never made a song.'],
    ['un', 'You’d look at {p} with {n} life\nand think the game was won.\nThe table looked and thought the same,\nand that’s when it came undone.']],
  vinganca: [
    ['et', '{d} struck first, and {a} waited,\nfor time collects a debt:\nthe answer came in iron, and\nit hasn’t finished yet.'],
    ['est', 'Who hits forgets it soon enough,\nwho’s hit will never rest:\nwhat {a} once received from {d}\nwas paid with interest.'],
    ['ent', 'So {a} kept every single blow\nthat {d} had ever sent,\nand then returned them all in iron,\ndown to the final cent.'],
    ['ote', '{d} hit once and wandered off,\nand never took a note.\nBut {a} did, and gave it back\nexactly as it was wrote.'],
    ['ow', 'Go plant a blow on {a} and see\nwhat kind of crop will grow:\nit was {d} who sowed the seed,\nand reaped it row by row.']],
  silencio: [
    ['all', 'There came a time without a fight,\nno one would strike at all:\neach one was busy stacking bricks\nand peeking over the wall.'],
    ['end', 'There was an hour of quiet then,\nwhen all of us would pretend\nto have no cards, to have no plans,\nto be everybody’s friend.'],
    ['ark', 'For quite a time the only sound\nwas breathing in the dark:\nnobody wished to be the hand\nthat went and lit the spark.'],
    ['ap', 'The war lay down and closed its eyes\nto have a little nap.\nThen someone moved a card, and it\nsprang up out of our lap.']],
  volta: [
    ['ore', '{p} had gone and left the tale.\nThe tale left open the door:\nso {p} went and tied the string,\nand sat back down once more.'],
    ['ed', '{p} was gone, the cards were packed,\nthe last goodbye was said,\nwhen death went back and read it through\nand took a name off the dead.'],
    ['ast', 'They spoke of {p} as someone who\nbelonged now to the past.\n{p} just sat down again and said:\nyou buried me too fast.']],
  final: [
    ['ore', 'Two names were left, {v} and {g},\nto settle up the score:\ntwo strings pulled tight above the same\nsmall patch of tavern floor.'],
    ['all', 'It’s {g} who came the closest to\n{v}, who had it all:\nthe last to go, and on both feet.\nNow that’s the way to fall.'],
    ['air', 'So {v} and {g} were left alone\nwith thunder in the air.\nWhen all the dust came drifting down\njust one string sounded there.'],
    ['ate', '{g} arrived at the final door,\nand the door said: here you wait.\nTo this side goes {v}, it said,\nto that one goes your fate.']],
  derradeiro: [
    ['est', 'And for the final chapter, {v}\nhad saved the very best:\nto {g} it dealt {n} at once,\nand laid the tale to rest.'],
    ['all', 'And {g} was still resisting there,\nthe last and weary wall.\nThen {v} came with {n} in hand,\nand that was the end of it all.'],
    ['ill', '{v} waited for the moment, and\nit came, as moments will:\nit landed {n} hard on {g},\nand then the lyre was still.']]
};
