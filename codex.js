// Slack Water: what people wrote down. USB drives and notebook pages, found about the city, read once and kept in the Codex.
// id, group, how it was kept (u: USB drive, p: page), title, who, text
const CODEX = [
  // ---- creatures, from the people who hunt them
  [
    'lark1',
    'c',
    'p',
    'Mudlarks, first winter',
    'Ezra Hoyt, trapper',
    'Counted nineteen in the gutter on Congress Street. They were not hunting. They were lying in a row with their mouths open, facing upriver. When I coughed they all got up at once, like men late for work. Shot the first one that crouched. The rest waited to see how that went.'
  ],
  [
    'lark2',
    'c',
    'u',
    'Voice memo: do not run',
    'Nell Fitch, Pickers',
    'If you hear them clicking, that is them deciding who goes first. So look at one. Pick one and look at it. They hate being the one. I got four blocks like that, walking backwards, and I fell over a hydrant and that is how I lost the boot.'
  ],
  [
    'wader',
    'c',
    'p',
    'Wader, below the falls',
    'Tobias Corliss, hunter',
    'Took it for an umbrella caught in a tree. It opened. There is a second where it holds itself wide like it wants you to admire it, and then it comes straight, and it cannot turn. Step left. I have a photograph of the hole it put in a bus shelter.'
  ],
  [
    'toll',
    'c',
    'p',
    'The one with the bell',
    'Cora Bakker, ferry crew',
    'We used to think the Mudlarks came to noise. They do not. They come to him. He walks the same six corners and rings at each. I followed him a whole night. At the last corner he checked a watch that was not there.'
  ],
  [
    'fitter',
    'c',
    'u',
    'Fitter, test footage notes',
    'Survey field team 4',
    'Subject motionless for 41 minutes under observation. Operator blinked. Subject 2.1 meters closer. We repeated this with two operators blinking in turn, and it worked until both of them laughed. Recommendation: nobody funny on the next team.'
  ],
  [
    'mule',
    'c',
    'p',
    'Why I quit the towpath',
    'Rufus Delaney, hauler',
    'It still has the harness on. It still leans into it. I think it is pulling something, and I think whatever it is pulling is still coming. When it charges it goes straight, because that is all a towpath ever asked of it. Stand by a wall and move late.'
  ],
  [
    'gullet',
    'c',
    'p',
    'Sluice fourteen',
    'Lockkeeper log, second watch',
    'Gasket on fourteen has gone missing. Gasket on fourteen has been found. It was in the pump house and it had eaten the grease. When it rears its head back, get something solid between you. What it spits is silt, and it sets.'
  ],
  [
    'spindle',
    'c',
    'p',
    'Loom floor, third story',
    'Hattie Dunmore, collar worker',
    'It keeps the floor swept. I want that written down, because nobody believes me. Eight legs of good loom steel and it sweeps. Then it went very still and I remembered my grandmother saying a thing goes still for one of two reasons.'
  ],
  [
    'stoker',
    'c',
    'u',
    'Boiler room audio, transcribed',
    'Wheelwright apprentice',
    '(Hammering.) Big Marguerite says there is a man in there. I said there was a man in there. She said no, listen, he is still shoveling. (Hammering stops.) If it stops walking and opens its front, get behind something. When it dies, get further.'
  ],
  [
    'vacant',
    'c',
    'u',
    'Untitled, 0:47',
    'No name on the drive',
    'It had a name tag. I got close enough to read it and there was nothing on it, only the place where a name had been rubbed off by a thumb. I could only touch it while I was looking at it. I do not want to talk about the rest.'
  ],
  [
    'crab',
    'c',
    'p',
    'Silt crab recipe',
    'Wes, camp cook',
    'Do not. I tried it so you do not have to. The meat is fine for a minute and then you taste the river on the night it stopped. Also they come in fives, and the other four remember.'
  ],
  [
    'boar',
    'c',
    'p',
    'Quillback sign',
    'Old hand, Albia woods',
    'Look for bark rubbed off at hip height and quills in the mud all pointing the same way. It lowers its head and paws twice. Not once. Twice. That is your time to get a tree behind you, because it does not steer and trees do not care.'
  ],
  [
    'orb',
    'c',
    'u',
    'Stray Charge, incident 9',
    'Dr. Imogen Pell, Hill Survey',
    'It followed Dr. Easton down the corridor at walking pace, matched her at a run, and stopped when she stopped. She put her keys on the floor and backed away. It took the keys. We have not been able to open that cabinet since, and I have decided we never needed to.'
  ],
  [
    'rider',
    'c',
    'p',
    'They ride them now',
    'Ninth Cordon picket',
    'Two shapes in the tree line. I called it in as hogs. Then one of the hogs had a man on it with a crossbow, sitting easy as a bus driver. The hog went for Miller and the man went for me. Shoot the hog and you still have the man, and he is annoyed.'
  ],
  // ---- factions, mostly on each other
  [
    'f_pick',
    'f',
    'p',
    'On the Pickers',
    'Ninth Cordon intelligence, handwritten',
    'They sold us our own boots. I have checked the serial numbers. When I raised this with the woman at the Arcade she gave me a discount, and I want it on record that it was a very good discount.'
  ],
  [
    'f_lock',
    'f',
    'u',
    'Night operator, federal dam',
    'Ansel Roy, recording himself',
    'Shift log. Water level, unchanged. Water level, unchanged. My relief is eleven hundred days late. I have written him up. If he comes through that door I am going to hug him, and then I am going to hand him the write-up.'
  ],
  [
    'f_cord',
    'f',
    'p',
    'Letter, not sent',
    'Private, Green Island Bridge',
    'They told us two weeks. Major Quill still reads the relief schedule out every Monday, and every Monday it says pending. We stand up straight for it. I do not know who we are keeping in any more, or out. The coffee is all right.'
  ],
  [
    'f_surv',
    'f',
    'u',
    'Mudlark ears',
    'Picker, on the Hill Survey',
    'They will pay forty dollars for a creature ear and sixty if you can say which way it was facing. So I say north. It is always north. Somewhere up that hill there is a very beautiful map, and it is mostly me.'
  ],
  [
    'f_whel',
    'f',
    'p',
    'The wheel moved',
    'Wheelwright, South Troy',
    'Sixty feet of wheel, and it turned the width of my hand. No water. We all put our tools down. Marguerite walked up and put her palm flat on it, like you would with a horse, and said: not yet. It has not moved since. I think it heard her.'
  ],
  [
    'f_coll',
    'f',
    'p',
    'Why the collars',
    'Found in a Shack, Frear Park',
    'You ask why we wear them. My mother sewed ten thousand of these and never owned one. When the works burned, the collars came down over the street like snow, clean as anything. So we put them on. Starch says you should be hard to wrinkle.'
  ],
  [
    'f_meri',
    'f',
    'u',
    'Quarterly call, partial',
    'Meridian Recovery',
    '...so on the asset side, the river stopping has been net positive. Next slide. This is a photograph of a man holding a piece of drift worth more than the block he is standing on. Next slide. We bought the block. Colm, are you on? You are on mute, Colm.'
  ],
  [
    'f_calm',
    'f',
    'p',
    'I sat with them for a day',
    'Medic, name crossed out',
    'They do not preach. They pour a glass of water and put it in front of you, and everybody looks at it. After an hour I noticed the surface was not shaking, not even when a truck went by. I left. I think about that glass more than I would like.'
  ],
  [
    'f_under',
    'f',
    'p',
    'Under Waterford',
    'Lockkeeper, fifth lock',
    "They sing on the hour. We used to sing back, for a joke. One night somebody sang back from inside the lock wall, on our side, in Ansel's voice, and Ansel was standing next to me with his mouth shut. We do not sing now."
  ],
  [
    'f_raw',
    'f',
    'p',
    'What the Rawbone left',
    'Hunter, Albia',
    'A deer skull on a post, washed clean, with a hunting license wired to it. The license was from before. The photograph on it was of a man in a good shirt, smiling. I think he put it up himself. I think it was a resignation.'
  ],
  [
    'f_gap',
    'f',
    'p',
    'Why we moved to the Gap',
    'Painted on the inside of a barn door, Moonlawn Road',
    'Albia went quiet. You can not eat quiet. Here the orchard drowns things on one side and the Sink walks them out on the other and all of it has to come past us. Set the wire low. Cut them loose if they are laughing.'
  ],
  [
    'f_cart',
    'f',
    'u',
    'Moving day',
    'Stallholder, River Street Pickers',
    'Eleven carts, two trips, uphill the whole way. Dot rode up front with the street sign across her knees. We are River Street, she says, wherever we put it down. The Rawbone left us four dry sheds, a well, and a row of hooks that nobody has asked about.'
  ],
  [
    'f_elite',
    'f',
    'u',
    'Regarding the armored ones',
    'Cordon quartermaster',
    'To whoever keeps asking: no, you may not have one. There are three suits. The men inside them walk the fence, eat standing up and do not chat. I asked one if he was hot. He considered it for a long time and said, the suit is hot.'
  ],
  [
    'f_truce',
    'f',
    'p',
    'The potato truce',
    'Two hands, two inks',
    'Agreed between the Pickers and the Wheelwrights at the Arcade gate in Albia: nobody shoots on Sunday until the potatoes are divided. (Second ink:) The potatoes have been divided. (First ink:) They have not. (Second ink:) It is still Sunday, then.'
  ],
  // ---- anomalies
  [
    's_under',
    'a',
    'p',
    'There is a river in the road',
    'Bridge crew, Congress Street',
    'The pavement was dry. My hat blew off, slid thirty feet, went round twice and folded in half. If you are caught, do not fight for the edge you came in by. Run across it at a slant, the way they taught us at the beach.'
  ],
  [
    's_press',
    'a',
    'p',
    'Counting the Press',
    'Hattie Dunmore, collar worker',
    'It is the same rhythm as the machine on the second floor. Down, and four, and down. My hands knew before I did. The shadow goes dark a breath ahead. Go right after it lands. Never go because you are tired of waiting.'
  ],
  [
    's_jar',
    'a',
    'u',
    'Bell Jar, no audio',
    'Survey field team 2',
    'This recording has no sound because there was none. Note for the archive: Pvt. Hale fired six times inside the boundary. No discharge. The rounds were found chambered and cold. He describes the experience as very embarrassing.'
  ],
  [
    's_loom',
    'a',
    'p',
    'Walk',
    'Nailed to a post on Fifth Avenue',
    'WALK. My brother was the fastest boy at Lansingburgh High. WALK. It does not mind you if you are slow. There is one word on this sign and I will keep repainting it.'
  ],
  [
    's_shift',
    'a',
    'u',
    'Second Shift, my notes',
    'Dr. Lem Easton, Hill Survey',
    'It repeats what you did about two seconds ago, and it burns. I waved. It waved. I felt fond of it. Then I turned round to leave by the way I came, and of course that is exactly where it was.'
  ],
  [
    's_high',
    'a',
    'p',
    'Tide table for a street',
    'June Garnet, schoolteacher',
    'I timed it with the children for a week. In, out, in, out, and nobody for miles with a wet basement. When it is out you can cross. When it is in you come out brown to the knees and cross with everyone for a day.'
  ],
  [
    's_lamp',
    'a',
    'p',
    'Gaslight',
    'Retired lineman',
    'The city pulled that lamp in 1920. My grandfather was on the crew. He had the glass on his mantel. So you tell me what is standing at the corner, lit, with the glass in it. I stepped under to look. I came to four blocks off with no eyebrows.'
  ],
  [
    's_gyre',
    'a',
    'p',
    'It gives things back',
    'Picker, Hoosick Street',
    'Throw it a bit of scrap. It chokes, spits out everything it has been holding, and goes slack for as long as it takes to say a decent prayer. I have had a toaster, a wedding shoe and eleven good rifle rounds out of the one on Hoosick.'
  ],
  [
    's_volt',
    'a',
    'u',
    'Outage report, 1977',
    'Utility archive, digitized',
    'Crew removed downed line at the corner and capped the feed. (Later note:) Crew removed the same line again. (Later note, different hand:) There has not been a line here for forty years. Please stop sending me to remove it.'
  ],
  [
    's_gust',
    'a',
    'p',
    'Updraft',
    'Roofer, Prospect Park',
    'I have come off three roofs in my life. This was the first time I went onto one. One bit of scrap uses it up. I keep a pocketful of washers now, and my wife says I jingle.'
  ],
  [
    's_ember',
    'a',
    'p',
    'Pilot lights',
    'Oswin Pike, gasholder caretaker',
    'Little blue flames at the ankle, waiting on gas that was shut off before my father was born. They get it from somewhere when you step close. I talk to them. I say, not today, and I throw a bolt from the doorway.'
  ],
  [
    's_hollow',
    'a',
    'p',
    'A gap my size',
    'No signature',
    'It did not hurt. I stood in it on purpose for a minute, because it was exactly as wide as me and I was tired. When I came out I could not remember the word for my own street. It came back. Do not stand in them on purpose.'
  ],
  [
    's_quiet',
    'a',
    'u',
    'The Quiet, session 3',
    'Dr. Imogen Pell, Hill Survey',
    'Color loss begins at the edge, sound soon after. Subjects report a feeling of being politely asked to leave. One subject reported a feeling of being politely asked to stay. We ended the session. Find a hollow place and break it, and it lets go for a few seconds.'
  ],
  [
    's_arc',
    'a',
    'p',
    'Arc Field',
    'Farmhand, Brunswick',
    'The cows would not go in that corner of the field for two years before any of this. Two years. We called them stupid. I have apologized to the ones that are left.'
  ],
  [
    's_veil',
    'a',
    'p',
    'Silt Veil',
    'Ferry crew, Lansingburgh',
    'It hangs like laundry nobody took in. You can put your arm through it and your arm is fine. Then you cough for a week and what you cough is river. Break it with something thrown, and wait for it to fall.'
  ],
  [
    's_adrift',
    'a',
    'u',
    'Places we left off the map',
    'Hill Survey, internal',
    'Three sites where the ground is not resting on anything. We argued about whether to mark them. Dr. Pell said a mark is a promise that it will be there next time. So no marks. If you find one, sit down for a while. They are not dangerous. They are just not finished.'
  ],
  // ---- the city, before
  [
    'l_mon',
    'l',
    'u',
    'Walking tour, stop 1',
    'Audio guide, before the Stand',
    'Welcome to Monument Square. The column went up in 1891 for the soldiers and sailors of Rensselaer County, and the figure on top is sounding a call to arms. Look up as you walk. In Troy, the good parts are above the shop signs. Please mind the traffic.'
  ],
  [
    'l_hall',
    'l',
    'u',
    'Walking tour, stop 2',
    'Audio guide, before the Stand',
    'The Music Hall opened in 1875, on top of a savings bank. Nobody designed the sound. It simply came out perfect, and people have been afraid to change so much as a seat cushion ever since. If the door is open, step in and clap once.'
  ],
  [
    'l_gas',
    'l',
    'u',
    'Walking tour, stop 5',
    'Audio guide, before the Stand',
    'This round brick building from 1873 held no people at all. It held gas, for the lamps and stoves of a rich city, in an iron tank that rose and fell inside the walls. For years after, circuses used it for practice. It is that kind of building.'
  ],
  [
    'l_burden',
    'l',
    'p',
    "School report: Mr. Burden's wheel",
    'Troy, fifth grade',
    "Henry Burden had a water wheel 60 feet tall. It ran his iron works, and his machine could make a horseshoe about every second. The Union army used them. My dad says you could hear the works from his great grandpa's house. You can not hear anything there now. The End."
  ],
  [
    'l_collar',
    'l',
    'p',
    'Placard draft, collar exhibit',
    'Museum volunteer, before the Stand',
    'The story goes that in the 1820s Hannah Montague got tired of washing whole shirts for the sake of a dirty collar, so she cut the collars off. Within a lifetime the city was making them for most of the country. (Pencil:) Can we say she was annoyed? I would like to say she was annoyed.'
  ],
  [
    'l_sam',
    'l',
    'u',
    'Walking tour, stop 7',
    'Audio guide, before the Stand',
    'Samuel Wilson packed meat for the army in the War of 1812. The barrels were stamped U.S., and the men joked that it stood for Uncle Sam. He is buried up at Oakwood under a plain stone. The hat came later. He would probably have found the hat a bit much.'
  ],
  [
    'l_oak',
    'l',
    'p',
    'Postcard from Oakwood',
    'To Pearl, before the Stand',
    'You can see the whole river from up here, both ways, with the falls at Cohoes on a clear day. The chapel is all marble and colored glass inside. I sat for an hour. It is the most peaceful place I have ever been. I would not mind staying. Love, Vernon.'
  ],
  [
    'l_appr',
    'l',
    'p',
    'The Approach',
    'Student, RPI, before the Stand',
    'Counted the stairs again on the way up to the exam. They built this in 1907 so the city and the school would have a front door to each other. By the third landing I have no thoughts about cities or schools. I only have knees.'
  ],
  [
    'l_hart',
    'l',
    'p',
    'Overdue',
    'Slip in a library book',
    'Hart Memorial Library. This item is overdue. (Below, in pencil:) I know. I am on the stairs under the big window with the light coming through it, and I am not finished. (Below that, in another hand:) Take your time. The desk closed in October.'
  ],
  [
    'l_mel',
    'l',
    'u',
    'Walking tour, stop 11',
    'Audio guide, before the Stand',
    "Herman Melville lived in this house in Lansingburgh as a young man, a stone's throw from the river, and wrote his first two books here after he came home from the sea. He taught school for a while as well. The sea paid better."
  ],
  [
    'l_nick',
    'l',
    'u',
    'Walking tour, stop 3',
    'Audio guide, before the Stand',
    'Two days before Christmas in 1823, the Troy Sentinel printed a poem with no name on it, about a visit from St. Nicholas. You know the one. Every reindeer you have ever met came through a newspaper office on this street.'
  ],
  [
    'l_fire',
    'l',
    'p',
    'The other bad day',
    'Local history notes',
    'May 10, 1862. A spark from a locomotive caught the covered bridge, and the wind did the rest. More than five hundred buildings in one afternoon. They were laying new brick within weeks. People here have practice, is what I am saying. This town knows how to have a terrible day.'
  ],
  [
    'l_ars',
    'l',
    'p',
    'Arsenal, visitor log',
    'Watervliet, before the Stand',
    'Making cannon on this spot since 1813, sir. No, you cannot touch it. No, you cannot sit on it. Yes, everyone asks. (Last entry, October:) River is very low today. River is very low and very still. Will check again after lunch.'
  ],
  [
    'l_flight',
    'l',
    'p',
    "Boater's diary, Waterford",
    'Summer, before the Stand',
    'Five locks, one on top of the other, and at the end you have climbed a hill in a boat. A hundred and sixty-nine feet. The lock tender knew everyone by hull. I asked him what he did when it was slow. He said, it is water, it is never slow.'
  ],
  [
    'l_poe',
    'l',
    'p',
    'The falls at the Poesten Kill',
    "Millwright's ledger",
    'This creek ran every mill on the hill. It fell, we caught it, it fell again. A creek does not know what it is worth. I came up today to look, and it is still falling. It is the only water in Troy that is. I did not tell anyone.'
  ],
  // ---- the night it happened, and after
  [
    'e_tide',
    'n',
    'p',
    'October',
    "Ferry pilot's logbook",
    'High tide 11:52. Slack water 11:58. I have written slack water in this book nine thousand times. It lasts a few minutes, the river stands there, and then it goes back out. It is 4 in the morning. It has not gone back out.'
  ],
  [
    'e_siren',
    'n',
    'u',
    '911 call, partial',
    'Rensselaer County, that night',
    'Sir, I understand the river has stopped. Is anyone hurt? ...Sir, is it on fire? ...Then I am not sure who I would send. (Pause.) Hold on. I am looking out of my window. Hold on.'
  ],
  [
    'e_turn',
    'n',
    'p',
    'About the sirens',
    'Taped inside a stairwell door',
    'If you hear them, you have a few minutes. Inside is best, a fire is good, a cellar is a coin toss. It feels like the tide is trying again and cannot get it right. When it passes, the street is the same street with some of the furniture moved. Learn it again.'
  ],
  [
    'e_drift',
    'n',
    'u',
    'What is drift worth',
    'Dot Verhoeven, to new pickers',
    'It is what the river was carrying when it stopped, if you ask me. Hopes and bolts. Put it in a lead tin or it leaks. Somebody up the hill will pay for it, and somebody up the hill from them will pay more. Do not ask what they do with it. I asked. Do not ask.'
  ],
  [
    'e_bus',
    'n',
    'p',
    'Last bus',
    'Driver, route 22',
    'They said everybody out by six. I ran it four times past the end of my shift and there were still people at the stop, and some of them waved me on. An old lady on Second Street said, somebody has to be here when it goes back out. So I parked the bus.'
  ]
];
const CXG = [
    ['c', 'Creatures'],
    ['f', 'Factions'],
    ['a', 'Anomalies'],
    ['l', 'Landmarks'],
    ['n', 'The Stand']
  ],
  CXI = Object.fromEntries(CODEX.map(e => [e[0], e])),
  CXK = { u: 'usb', p: 'page' };
Object.assign(ITEMS, {
  usb: {
    name: 'USB drive',
    kg: 0,
    val: 24,
    t: 'lore',
    d: 'Somebody kept something on this. Read it, and it goes in your Codex.'
  },
  page: {
    name: 'Notebook page',
    kg: 0,
    val: 18,
    t: 'lore',
    d: 'Somebody wrote this down. Read it, and it goes in your Codex.'
  }
});
SIZE.usb = SIZE.page = [1, 1];
MATK.usb = 'metal';
MATK.page = 'cloth';
Object.assign(ART, {
  usb: () =>
    '<g transform="rotate(-24 20 20)"><path d="M4 12h22v16H4q-2-8 0-16z" fill="#2b3034" stroke="#0f0d0d" stroke-width="1.4"/><path d="M26 14.500h11v11H26z" fill="#a7a49b" stroke="#0f0d0d" stroke-width="1.4"/><path d="M29 17h2.500v2.500H29zM29 21.500h2.500V24H29z" fill="#2b2826"/><path d="M8 15h13v6H8z" fill="#cdbf9b"/><path d="M10 17h8M10 19h5" stroke="#4a3f33" stroke-width=".9"/><circle cx="22.500" cy="25" r="1.500" fill="#6fe08f"/></g>',
  page: () =>
    '<g transform="rotate(9 20 20)"><path d="M8 4h20l5 5v27H8z" fill="#cfc3a2" stroke="#17120f" stroke-width="1.4"/><path d="M28 4v5h5z" fill="#a4987a" stroke="#17120f" stroke-width="1"/><path d="M12 13h16M12 17.500h17M12 22h13M12 26.500h16M12 31h9" stroke="#4d4338" stroke-width="1.300"/><path d="M5.500 8h4M5.500 14h4M5.500 20h4M5.500 26h4M5.500 32h4" stroke="#6d675e" stroke-width="1.700"/><path d="M22 27q6 1 8 7" stroke="#7d2a1c" stroke-width="1.200" fill="none"/></g>'
});

/* ---------- where they turn up ---------- */
const cdx = () => (G.cdx ??= { got: {}, un: {} }),
  loreLeft = k => {
    const d = cdx();
    return (
      CODEX.filter(e => CXK[e[2]] === k && !d.got[e[0]]).length -
      [...G.inv, ...(G.stash || [])].reduce((a, i) => a + (i.k === k ? i.n || 1 : 0), 0)
    );
  };
const loreKind = () => {
  const L = ['usb', 'page'].filter(k => loreLeft(k) > 0);
  return L.length > 1 ? (rnd() < 0.4 ? 'usb' : 'page') : L[0];
};
let onShelf = 0;
{
  const l0 = luckBag;
  luckBag = L => {
    const r = l0(L),
      k = rnd() < (onShelf ? 0.2 : 0.035) && loreKind();
    if (k) give(k, 1, r || L);
    return r;
  };
  timed.before(o => {
    if (o.label === 'Searching the shelf') {
      const d0 = o.done;
      o = {
        ...o,
        done() {
          onShelf = 1;
          try {
            d0();
          } finally {
            onShelf = 0;
          }
        }
      };
    }
  });
}
{
  const d0 = die;
  die = (e, by) => {
    const last = corpses.at(-1);
    d0(e, by);
    const c = corpses.at(-1);
    if (!e.man || !c || c === last || !c.man) return;
    if (rnd() < (e.elite ? 0.4 : e.rk > 4 ? 0.16 : 0.09)) {
      const k = loreKind();
      if (k) give(k, 1, c.inv);
    }
  };
}
function scatterLore() {
  const d = cdx();
  if (d.pl) return;
  d.pl = [];
  for (let i = 0; i < 9000 && d.pl.length < 54; i++) {
    const x = rnd() * W,
      y = rnd() * H;
    if (!freeAt(x, y, 12) || !dryAt(x, y, 14) || !blockAt(x, y) || d.pl.some(p => hyp(p[0] - x, p[1] - y) < 700))
      continue;
    d.pl.push([Math.round(x), Math.round(y), rnd() < 0.4 ? 'usb' : 'page']);
  }
  const R_ = ROOMS.filter(q => q.fl !== undefined && q.b && !FK.includes(q.b.f) && q.w);
  for (let i = 0; i < 900 && d.pl.length < 92 && R_.length; i++) {
    const q = pick(R_),
      x = q.x + q.w * R(0.2, 0.8),
      y = q.y + q.h * R(0.2, 0.8);
    if (freeAt(x, y, 14) && !d.pl.some(p => hyp(p[0] - x, p[1] - y) < 160))
      d.pl.push([Math.round(x), Math.round(y), rnd() < 0.4 ? 'usb' : 'page']);
  }
}
{
  startWorld.after(() => {
    try {
      scatterLore();
    } catch (e) {
      console.warn(e);
    }
  });
}
const lorePl = () => (G.cdx?.pl || []).filter(p => Math.abs(p[0] - G.x) < 640 && Math.abs(p[1] - G.y) < 640);
let lpC = [],
  lpT = -9;
const lpNear = () => {
  if (tick - lpT > 0.5 || tick < lpT) {
    lpT = tick;
    lpC = lorePl();
  }
  return lpC;
};
{
  const i0 = interact;
  interact = () => {
    const o = i0();
    let b = null,
      bd = 46;
    for (const p of lpNear()) {
      const d = hyp(p[0] - G.x, p[1] - G.y);
      if (d < bd) {
        bd = d;
        b = p;
      }
    }
    return b && (!o || bd < 24)
      ? { t: 'lore', p: b, x: b[0], y: b[1], l: b[2] === 'usb' ? 'Pick up USB drive' : 'Pick up page' }
      : o;
  };
  const u0 = doUse;
  doUse = () => {
    const o = interact();
    if (o?.t !== 'lore') return u0();
    const d = cdx();
    d.pl = d.pl.filter(p => p !== o.p);
    lpT = -9;
    if (loreLeft(o.p[2]) < 1) {
      note('Too wet to read.', 3);
      return;
    }
    give(o.p[2]);
    stats();
    foley(o.p[2] === 'usb' ? 'can' : 'cloth', 0.6);
    note(`${ITEMS[o.p[2]].name}. Read it from your pack or the Codex.`, 4);
  };
  drawExtras.after((Q, vis) => {
    for (const p of lpNear())
      if (vis(p[0], p[1]))
        Q.push([
          p[0] + p[1] - 6,
          7,
          () => {
            const q = iso(p[0], p[1]),
              L = lit(p[0], p[1]).map(v => v * 1.1 + 0.22),
              t = calm ? 0 : tick;
            X.save();
            X.translate(q[0], q[1]);
            X.fillStyle = 'rgba(5,3,4,.45)';
            X.beginPath();
            X.ellipse(1, 1.5, 7, 3.4, 0, 0, 7);
            X.fill();
            if (p[2] === 'usb') {
              X.rotate(-0.45);
              X.fillStyle = tint('#30363b', L);
              X.fillRect(-5, -2.4, 7, 4);
              X.fillStyle = tint('#b3b0a6', L);
              X.fillRect(2, -1.6, 3.4, 2.4);
              X.fillStyle = Math.sin(t * 4 + p[0]) > 0 ? '#8dffab' : '#2c5a39';
              X.fillRect(-3.8, -1.4, 1.6, 1.6);
            } else {
              X.transform(1, 0.5, -1, 0.5, 0, 0);
              X.fillStyle = tint('#d8cba8', L);
              X.fillRect(-4, -5, 8, 10);
              X.fillStyle = tint('#5a4e40', L);
              for (let i = 0; i < 4; i++) X.fillRect(-2.8, -3.2 + i * 2, i === 3 ? 3.5 : 5.6, 0.7);
            }
            X.restore();
            const g = (t * 0.7 + p[0] * 0.01) % 3;
            if (g < 0.5) {
              const s = Math.sin((g / 0.5) * Math.PI) * 4.5;
              X.save();
              X.translate(q[0] + 2, q[1] - 3);
              X.strokeStyle = '#fff3cf';
              X.globalAlpha = 0.85;
              X.lineWidth = 1;
              X.beginPath();
              X.moveTo(-s, 0);
              X.lineTo(s, 0);
              X.moveTo(0, -s);
              X.lineTo(0, s);
              X.stroke();
              X.restore();
            }
          }
        ]);
  });
}

/* ---------- reading ---------- */
let cxCat = 'c',
  cxOpen = null;
function readLore(k) {
  const d = cdx(),
    L = CODEX.filter(e => CXK[e[2]] === k && !d.got[e[0]]);
  if (!count(k)) return;
  if (!L.length) {
    msg = 'Nothing on it you have not already read.';
    return;
  }
  take(k);
  const e = pick(L);
  d.got[e[0]] = G.day;
  delete d.un[e[0]];
  addXp(12);
  foley(k === 'usb' ? 'dial' : 'cloth', 0.7);
  foley('bell', 0.28, 0.12);
  view = null;
  tab = 'codex';
  cxCat = e[1];
  cxOpen = e[0];
  sel = null;
  msg = '';
  setTimeout(() => $('.cxa')?.scrollIntoView({ block: 'start' }), 0);
  try {
    onLore();
  } catch (e_) {
    oops(e_, 'codex');
  }
}
var onLore = () => {};
ACT.lread = v => {
  const i = find(v),
    k = i?.k || v;
  readLore(k);
};
ACT.cxcat = v => {
  cxCat = v;
  cxOpen = null;
  foley('cloth', 0.4);
};
ACT.cxo = v => {
  cxOpen = v;
  foley('cloth', 0.5);
  setTimeout(() => $('.cxa')?.scrollIntoView({ block: 'start' }), 0);
};
ACT.cxb = () => {
  cxOpen = null;
  foley('cloth', 0.3);
};
TABS.codex = 'Codex';
const cxMed = e =>
  `<i class="cxm ${e[2]}">${ART[CXK[e[2]]] ? `<svg viewBox="0 0 40 40">${ART[CXK[e[2]]]()}</svg>` : ''}</i>`;
PAGE.codex = () => {
  const d = cdx(),
    n = CODEX.filter(e => d.got[e[0]]).length,
    held = ['usb', 'page'].filter(k => count(k)),
    e = cxOpen && d.got[cxOpen] && CXI[cxOpen];
  const top = `<div class="cxh"><div><h2>Codex</h2><small>${n} of ${CODEX.length} found</small></div>${held.map(k => btn('lread', `Read ${ITEMS[k].name.toLowerCase()} <b>${count(k)}</b>`, k, '', 0, 'go')).join('')}</div><div class="cxp"><i style="width:${(n / CODEX.length) * 100}%"></i></div>`;
  if (e)
    return `${top}<article class="cxa ${e[2]}">${btn('cxb', 'Back to the list')}<div class="cxt">${cxMed(e)}<div><h3>${e[3]}</h3><small>${e[4]}</small></div></div><p>${e[5]}</p></article>`;
  const G_ = CODEX.filter(q => q[1] === cxCat),
    have = G_.filter(q => d.got[q[0]]),
    miss = G_.length - have.length;
  return `${top}<div class="seg cxs">${CXG.map(([k, l]) => {
    const A = CODEX.filter(q => q[1] === k);
    return btn(
      'cxcat',
      `${l} <u>${A.filter(q => d.got[q[0]]).length}/${A.length}</u>`,
      k,
      '',
      0,
      k === cxCat ? 'on' : ''
    );
  }).join(
    ''
  )}</div><div class="cxl">${have.map(q => `<button data-a="cxo" data-v="${q[0]}">${cxMed(q)}<span><b>${q[3]}</b><small>${q[4]}</small></span></button>`).join('')}${miss ? `<div class="cxn">${miss} still out there. Look on shelves, on the fallen, and on the ground.</div>` : ''}</div>`;
};
{
  const s0 = sheet;
  sheet = (i, ex) => {
    const h = s0(i, ex);
    return i && ITEMS[i.k]?.t === 'lore' && ex === undefined && G.inv.includes(i)
      ? h.replace('<div class="acts">', `<div class="acts">${btn('lread', 'Read', i.k, '', 0, 'go')}`)
      : h;
  };
}
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>.cxh{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.cxh>div{margin-right:auto}.cxh h2{margin:0}.cxh small{color:#b3a48e}.cxh button b{margin-left:4px}.cxp{height:4px;border-radius:2px;background:#2b2420;margin:10px 0 14px;overflow:hidden}.cxp i{display:block;height:100%;background:#c9a35a}.cxs{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:6px}.cxs button{white-space:nowrap}.cxs u{text-decoration:none;opacity:.65;font-size:.85em;margin-left:3px}.cxl{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin-top:12px}.cxl>button{display:flex;align-items:center;gap:11px;text-align:left;padding:9px 12px;min-height:58px}.cxl span{display:flex;flex-direction:column;min-width:0}.cxl small{color:#b3a48e;font-weight:400}.cxm{flex:none;width:34px;height:34px}.cxm svg{width:100%;height:100%;display:block}.cxn{align-self:center;color:#9d917f;padding:10px 4px}.cxa{max-width:640px;margin:0 auto}.cxt{display:flex;gap:14px;align-items:center;margin:14px 0 4px}.cxt h3{margin:0}.cxt small{color:#b3a48e}.cxt .cxm{width:46px;height:46px}.cxa p{font-size:17px;line-height:1.62;padding:18px 20px;border-radius:4px;white-space:pre-line}.cxa.p p{background:#d2c6a6;color:#2b231b;box-shadow:inset 0 0 40px #8a744633,0 6px 18px #0007}.cxa.u p{background:#111614;color:#bfe3cb;border:1px solid #2c4536}</style>`
);
