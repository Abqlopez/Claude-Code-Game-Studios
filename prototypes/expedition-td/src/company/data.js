// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 5 data: trust numbers, what each leader likes, camp talk and bonds ------------
const TRUST = { start: 30, like: 10, dislike: -10, win: 2, complain: 20, argue: 10, full: 100 };
const BOND_N = { gift: 0.1, hit: 0.12, cut: 0.12, split: 0.5, regen: 0.01, levels: [1, 1.5, 2], every: 2, max: 2 };
// key: [likes, dislikes, camp line, kind reply, bad reply]
const COMPANY = {
  ryo: ['Winning with the gate untouched', 'A leader dying for good', 'Ryo: "You ever carry a mistake you can\'t fix?"', 'Some. Walk with me.', 'No. Get some sleep.'],
  vanguard: ['Winning without losing a follower', 'Losing 10+ followers in one battle', 'Voss: "Count them. All of them."', 'I counted. Twice.', 'They are just hands.'],
  brynja: ['Beating a big enemy with her there', 'Sitting out 5 battles', 'Brynja: "Fight me. Right now."', 'Best of three.', 'Grow up.'],
  hask: ['Sharing a fire', 'Being rushed', 'Hask: "Sit. The stew takes as long as it takes."', 'Good. I\'ll wait.', 'Eat on the road.'],
  cassia: ['Winning without a scratch on the gate', 'Losing a battle', 'Cassia: "What\'s my cut?"', 'An honest half.', 'You get what I give.'],
  lucian: ['Honest replies', 'Lies', 'Lucian: "Are you afraid right now?"', 'Yes. A little.', 'Not at all.'],
  everdean: ['Kind replies to spirits', 'Cruel replies to spirits', 'EverDean: "A spirit wants to say goodbye. Will you listen?"', 'Of course.', 'Tell it to leave.'],
  aldous: ['Nobody going down', 'Absorbing a Remnant', 'Aldous: "Do you think I should write to them?"', 'Yes. They would want it.', 'Forget them.'],
  morwenna: ['Making a bond', 'A bonded leader dying', 'Morwenna: "The thread itches when people leave."', 'Then I will stay close.', 'Cut it off.'],
  octavia: ['Saving every villager', 'Losing villagers', 'Octavia: "Funny, right? How nobody blames me."', 'It isn\'t funny. It isn\'t your fault.', 'Ha. Sure.'],
  kestrane: ['Old journal pages', 'Ignored warnings', 'Kestrane: "My machine said a word again. Care to hear it?"', 'Write it down. Carefully.', 'Just try it and see.'],
  rosalind: ['Playing along with Benedict', 'The jack-in-the-box breaking', 'Rosalind: "Benedict wants to know your favorite song."', 'Hum it with him.', 'It is a box.'],
  ottoline: ['Joking back', 'Being brushed off', 'Ottoline: "If I turn into bees, do I still owe you money?"', 'Every bee pays.', 'Not now.'],
  osric: ['Asking about Elspeth', 'Being called an animal', 'Osric: "I almost forgot the color of her eyes."', 'Tell me about Elspeth.', 'Beasts forget.'],
  wilhelmina: ['Finding Earth\'s warnings', 'Hiding what Nature did', 'Wilhelmina: "My god has been quiet. Would you lie to me about why?"', 'No. Here is what I saw.', 'It is nothing.'],
};
// pairs are written a|b in alphabetical order
const PRESET_BONDS = { 'brynja|hask': 'Old Trade Road', 'everdean|ryo': 'Nobody\'s Following You', 'aldous|osric': 'Safe Distance', 'morwenna|rosalind': 'Big Sisters', 'kestrane|wilhelmina': 'What Earth Left Behind' };
const HIDDEN_BONDS = { 'octavia|vanguard': 'Everyone Crosses', 'cassia|octavia': 'Special Order', 'lucian|ottoline': 'No Heartbeat' };
const CHANGED_WORLD = new Set('thornback hollowhare glasswing mireslug cairnback veilmoth lanternfry petrel tortoise basilisk jackal scarab gravehound crawler toad aurochs spiderling harekit crablet shard'.split(' '));
