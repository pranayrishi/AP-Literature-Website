// Every word on the site lives in this file.
// Edit the text here; the layout, the 3D yard and the animations follow.

export const project = {
  play: 'Fences',
  author: 'August Wilson',
  title: 'Building the Fence',
  topic: 'Identity and Masculinity',
  course: 'AP Literature final project',
  // Replace with your names and period.
  members: ['Group member one', 'Group member two', 'Group member three', 'Group member four'],
  classPeriod: 'Period —',
};

export const innings = [
  { n: 1, name: 'The question' },
  { n: 2, name: 'The evidence' },
  { n: 3, name: 'The men' },
  { n: 4, name: 'The contradiction' },
  { n: 5, name: 'The craft' },
  { n: 6, name: 'The fence' },
  { n: 7, name: 'The world' },
  { n: 8, name: 'The argument' },
  { n: 9, name: 'The reflection' },
];

export const hero = {
  direction: 'The lights come up on a dirt yard. Pittsburgh, 1957.',
  cue: 'Scroll to build the fence',
};

export const question = {
  direction: 'A man stands in his yard with a pile of lumber and no hurry to use it.',
  heading: 'What does it cost to be a man in this yard?',
  assigned:
    'How do societal expectations of masculinity influence the way individuals define themselves and interact with others?',
  why: [
    'Every argument in the Maxson yard is an argument about what a man is. Troy measures himself by a paycheck, a roof, and never backing down, and each person who loves him pays for that measurement in a different way.',
    'Asking where the measuring stick came from (a sharecropper father, a segregated ballpark, a 1950s wage) explains the play’s hardest fact: a man who loves his family keeps wounding it, and believes the wounding is the love.',
  ],
};

export const thesis = {
  direction: 'He picks up the first board.',
  label: 'Our thesis',
  text: 'Through Troy, Cory, and Gabriel, August Wilson suggests that a manhood built only from toughness, provision, and control works like a fence: it shelters a family while it walls its builder off from the people he means to protect.',
  turn: 'A man’s identity, the play reveals, is not finished until his strength can make room for tenderness.',
};

export const evidence = [
  {
    id: 'ev-pitch',
    call: 'The pitch',
    where: 'Act One, Scene Three',
    direction: 'Cory holds the board. Troy holds the saw. Neither looks up.',
    heading: 'A son asks to be liked and is handed a bill',
    happens:
      'While the two of them work on the fence, Cory asks his father why he has never liked him. Troy answers with a lecture. Liking, he says, was never part of the arrangement. He feeds, clothes, and houses Cory because that is a man’s job, and Cory had better stop going through life worrying about whether people like him.',
    matters:
      'Cory asks for affection in the plainest words he has, and Troy can only answer in the vocabulary of obligation. The provider’s code has given him a way to prove love and no way to say it. The speech is also sincere: Troy believes this hard lesson is the most protective thing a Black father in 1957 can give a son. Care and injury arrive in the same sentence.',
  },
  {
    id: 'ev-strike1',
    call: 'Strike one',
    where: 'Act One, Scene Four',
    direction: 'Payday. The bottle goes around. Troy tells the one about his father.',
    heading: 'Manhood is inherited in a fight',
    happens:
      'Troy tells Lyons and Bono about the sharecropper who raised him: a man who cared most about getting the cotton in, who worked his children as soon as they could walk, but who stayed when leaving would have been easier. That sense of responsibility, Troy says, is the one thing his father gave him. At fourteen he fought the man, was beaten unconscious, and walked away from home for good. He names that as the day he became a man. The scene ends with Cory furious that his father has gone to the coach and ended his football season. Troy’s answer is to call strike one.',
    matters:
      'Troy inherits two things at once: the definition (duty without tenderness) and the method (a boy becomes a man by standing up to the one before him and losing everything). Wilson places the memory and the first strike in the same scene so the audience watches the inheritance change hands. Masculinity here is taught, which means it could have been taught differently.',
  },
  {
    id: 'ev-strike2',
    call: 'Strike two',
    where: 'Act Two, Scene One',
    direction: 'Rose stands very still. Troy keeps talking about baseball.',
    heading: 'A marriage described as one man’s at-bat',
    happens:
      'Troy tells Rose he is going to be a father by another woman, and explains himself in baseball terms. He came into the world already behind in the count, he says, has stood safe on first base for eighteen years, and with Alberta saw a chance to steal second. Rose answers that she has been standing in the same spot for the same eighteen years, with wants of her own that she buried in him, in ground she long ago knew was hard. When Troy grabs her arm, Cory steps in and knocks his father down. Troy calls strike two.',
    matters:
      'The ballfield metaphor turns a marriage into a solo performance: one batter, one base, nobody else on the field. Rose’s reply shows what that picture of manhood leaves out, which is that someone else was in the game the whole time. Wilson gives her the scene’s clearest thinking, so the audience measures Troy’s idea of a man against the person it erased.',
  },
  {
    id: 'ev-strike3',
    call: 'Strike three',
    where: 'Act Two, Scene Four',
    direction: 'Troy sits on the steps, blocking them. Cory wants past.',
    heading: 'The father wins the bat and loses the yard',
    happens:
      'Troy is drinking alone on the back steps when Cory refuses to ask his permission to pass. Cory tells him he no longer counts in this house, a house bought, he points out, with Uncle Gabriel’s injury money. Cory picks up the bat. Troy takes it from him, stands over him with it raised, and stops himself. He orders his son out and tells him his belongings will be waiting on the far side of the fence. Alone, Troy takes his batting stance and dares Death to come for him.',
    matters:
      'The scene repeats the one Troy described from his own fourteenth year, with the roles reversed. He wins the fight the way his father won, and the prize is the same: an empty yard. The fence that was meant to hold the family in now marks the line his son has been put across. Troy’s version of manhood has done exactly what it was built to do and left him with no one to protect.',
  },
];

export const characters = [
  {
    id: 'cory',
    name: 'Cory Maxson',
    role: 'The son',
    direction: 'He comes in from practice still carrying his helmet.',
    heading: 'He cannot refuse the inheritance, only choose what to keep',
    rows: [
      {
        k: 'What he believes and wants',
        v: 'Cory believes the world has changed since his father’s playing days and that a college recruiter is proof of it. More than the scholarship, he wants his father to approve of him.',
      },
      {
        k: 'The decision that defines him',
        v: 'He keeps playing against Troy’s orders, takes the bat to his father, and leaves home. He comes back eight years later as a Marine corporal and tells Rose he will not attend the funeral; he needs to say no to Troy once. Rose answers that staying away will not make him a man. He stays, and sings his father’s old song about a dog named Blue with the half-sister he has just met.',
      },
      {
        k: 'What Wilson says through him',
        v: 'Cory runs from one hard school of manhood straight into another: the Marines. What frees him is neither the uniform nor the refusal. It is a song, sung with a child, which is the first tender thing any Maxson man does in public. Wilson suggests a son becomes his own man by sorting the inheritance, keeping the song and setting down the bat.',
      },
    ],
  },
  {
    id: 'gabriel',
    name: 'Gabriel Maxson',
    role: 'The brother',
    direction: 'He enters singing, a trumpet tied at his waist, chasing dogs no one else can see.',
    heading: 'The soldier nobody treats as a man opens the gate',
    rows: [
      {
        k: 'What he believes and wants',
        v: 'Wounded in the Second World War and left with a metal plate in his head, Gabriel believes he is the archangel whose trumpet will tell Saint Peter to open the gates. He wants a key of his own, and he worries that moving out has made his brother angry with him.',
      },
      {
        k: 'How others see him',
        v: 'Soldiering is the most traditional proof of manhood there is, and it leaves Gabriel unable to perform any part of the role. The neighborhood treats him as a child, the police arrest him for disturbing the peace, and Troy, who built the house with Gabriel’s three-thousand-dollar settlement, signs the paper that sends him to a hospital.',
      },
      {
        k: 'What Wilson says through him',
        v: 'Gabriel has no pride to defend and nothing to win. In the last moments of the play his trumpet makes no sound, so he dances and cries out instead, and the heavens open. Wilson hands the play’s single act of grace to the one man who stands entirely outside the code, and so asks what all the others have been guarding.',
      },
    ],
  },
  {
    id: 'rose',
    name: 'Rose Maxson',
    role: 'The view from outside the code',
    direction: 'She hangs the wash and watches the fence not get built.',
    heading: 'She keeps the account that Troy’s manhood never opens',
    rows: [
      {
        k: 'What she believes and wants',
        v: 'Rose wants the people she loves held close, which is why the fence is her idea. She believes a marriage is a place where two people set down what they want and tend it together.',
      },
      {
        k: 'The decision that defines her',
        v: 'When Troy brings home the motherless baby, Rose agrees to raise the child and, in the same breath, ends her life as his wife. She takes on the responsibility and withdraws the intimacy.',
      },
      {
        k: 'What Wilson says through her',
        v: 'Rose shows that strength and domination are different things. She carries more than Troy does and never once needs someone to lose. In the last scene she tells Cory that his father meant to do more good than harm, and that what he took for a shadow was himself growing up. She is the proof that the play’s idea of adulthood is larger than its idea of manhood.',
      },
    ],
  },
];

export const complexity = {
  id: 'troy',
  name: 'Troy Maxson',
  role: 'Character complexity',
  direction: 'Night. One light. He talks to someone who is not there.',
  heading: 'The man who preaches responsibility and cannot bear its weight',
  qa: [
    {
      q: 'What does he believe or want?',
      a: 'Troy believes a man is the sum of the responsibilities he meets. Nobody owes him anything, he bends for no one, and he will be big enough to wrestle Death itself. He wants to spare Cory the disappointment that broke his own heart.',
    },
    {
      q: 'What actions complicate that belief?',
      a: 'The man of duty has an affair because Alberta’s house is the one place he can laugh and forget the bills. The self-made provider owns his home because his brother was wounded, and later signs that brother away. The worker who challenges his employer for the right to drive a truck is the father who sends his son’s recruiter home. He calls that protection; Rose and Cory hear the fear of being outdone.',
    },
    {
      q: 'Why might Wilson have built the contradiction?',
      a: 'A simple villain would let the audience dismiss the code he lives by. Wilson makes Troy funny, brave, hardworking, and truly wronged by a segregated country, so the code looks like what it once was: a tool for surviving. The contradiction shows the tool has outlived its use. Everything the provider’s role forbids (need, fear, joy) does not disappear. It leaks out sideways as betrayal.',
    },
    {
      q: 'How does this change the reading of the play?',
      a: 'It closes off the easy verdict that Troy is a bad father. The play becomes a tragedy of inheritance, in which the armor a man was handed is also his cage. That double nature is the center of our thesis, and it is the reason the fence can mean two opposite things at once.',
    },
  ],
};

export const craft = [
  {
    id: 'craft-language',
    choice: 'Dialogue and repetition',
    direction: 'He draws a diamond in the dirt with the end of the bat.',
    heading: 'Baseball is the only language Troy has',
    moment:
      'Troy counts strikes against his son (Act One, Scene Four; Act Two, Scene One), describes Death as a fastball he can handle, and confesses his affair as an attempt to steal second (Act Two, Scene One).',
    how: 'Wilson repeats the idiom until the audience can hear its limits. In baseball someone has to lose, a batter stands alone, and the count only runs one way. Each time Troy reaches for it, the people in front of him turn into opponents or spectators.',
    reveals:
      'The culture that shaped Troy gave him a rich vocabulary for contest and none for closeness. The plot alone would report that he cheated and threw his son out. The repeated language shows why both acts felt reasonable to him, and Rose’s answering image of planting in hard ground gives the audience the vocabulary he lacks.',
  },
  {
    id: 'craft-directions',
    choice: 'Stage directions',
    direction: 'The trumpet is raised. Nothing comes out of it.',
    heading: 'The play ends when the talking stops',
    moment:
      'Wilson’s first description of Troy is of a large man still trying to fill out his own size. His last stage direction (Act Two, Scene Five) gives Gabriel a trumpet with no sound, a moment of terrible recognition, and then a slow dance and a wordless cry that open the sky.',
    how: 'For two acts the stage has belonged to Troy’s talk: stories, boasts, verdicts. In the final direction Wilson moves the play out of words altogether and into the body of the character least able to argue.',
    reveals:
      'Identity as Troy lived it was a performance of size and speech. By writing the resolution as movement that no one on stage could explain, Wilson suggests that what redeems the family lies outside that performance, in ritual, memory, and surrender. Dialogue could only have described this. A stage direction makes the audience witness it.',
  },
  {
    id: 'craft-setting',
    choice: 'Setting',
    direction: 'The whole world is one yard wide.',
    heading: 'We never leave the yard',
    moment:
      'Every scene takes place between the porch and the unfinished fence. The garbage route, the commissioner’s office, the ballpark, Alberta’s house, and the hospital all stay offstage.',
    how: 'Wilson keeps the public places where men prove themselves out of sight and holds the audience at home, where the results arrive. We hear about Troy’s victory at work in a sentence; we watch what he does on the back steps for two hours.',
    reveals:
      'The single setting turns a private yard into the real test of a man. It also makes the title literal, since the only thing that changes on stage from scene to scene is how much fence there is. The space itself keeps count of what Troy’s idea of manhood is building and whom it is closing off.',
  },
];

export const fence = {
  direction: 'The same boards. It depends where you are standing.',
  heading: 'One fence, two sides',
  intro:
    'This yard is our visual interpretation. You have been building it since the first board. Now choose where to stand.',
  sides: [
    {
      id: 'inside',
      button: 'Stand inside the yard',
      name: 'Armor',
      pair: 'Protection, belonging',
      claim:
        'From inside, the fence is what a man builds for the people he loves. It is Troy’s kind of manhood at its best: hard on the outside so that something soft can live behind it.',
      evidence: [
        {
          who: 'Rose',
          where: 'Act One',
          text: 'The fence is her request. She wants her family held close, inside a line she can see.',
        },
        {
          who: 'Bono',
          where: 'Act Two, Scene One',
          text: 'He explains it to Troy and Cory: some people put up fences to keep others out, and some to keep their own people in. Rose, he says, is the second kind.',
        },
        {
          who: 'Troy',
          where: 'Act Two, Scene Two',
          text: 'After Alberta dies in childbirth, he tells Death he will build the fence around what is his and to stay on the other side until it is time.',
        },
      ],
    },
    {
      id: 'outside',
      button: 'Stand outside it',
      name: 'Cage',
      pair: 'Confinement, exclusion',
      claim:
        'From outside, the same boards are the limit of what Troy will let himself feel and whom he will let near. The hardness that guards the family also decides who is no longer family.',
      evidence: [
        {
          who: 'Troy',
          where: 'Acts One and Two',
          text: 'He puts the work off for most of the play. He finishes it only after he has broken faith with the person who asked for it.',
        },
        {
          who: 'Cory',
          where: 'Act Two, Scene Four',
          text: 'The first use of the finished fence is as the place where a son’s belongings will be left for him.',
        },
        {
          who: 'Troy',
          where: 'Act Two, Scenes Four and Five',
          text: 'The last time we see him he is alone inside it, squared up against a visitor only he can see. When the lights come up on 1965 the fence is whole and he is gone.',
        },
      ],
    },
  ],
  synthesisHeading: 'What the two readings do to each other',
  synthesis: [
    'Neither side is the wrong one. The boards that keep Rose’s family in are the boards that keep Cory out, and Troy could not have built the first fence without building the second. That is what makes the symbol more than a label: it changes with the person looking and the scene they are standing in.',
    'It is also our thesis in lumber. Troy’s manhood is real protection and real confinement at once. And Wilson adds one more piece of hardware to finish the thought. A fence that only keeps in and keeps out is a wall. The play ends with a gate opening, worked by the one man who never wore the armor.',
  ],
};

export const world = {
  direction: 'Beyond the fence, the city goes on in every direction.',
  heading: 'The yard is bigger than it looks',
  then: {
    label: '1957',
    heading: 'A country that withheld the usual proofs',
    body: [
      'The ideal American man of the 1950s was a breadwinner with a steady wage and a house of his own. Segregation kept that ideal in front of Black men while blocking the roads to it. Troy starred in the Negro Leagues during the years the major leagues were closed to him; Jackie Robinson crossed the color line in 1947, when Troy was past forty. On the garbage route in 1957, the men who drive are white until he files a complaint.',
      'When a society honors one kind of man and denies you the means to be him, the pieces within reach (the paycheck, the roof, the refusal to bend) become everything. Troy’s rigidity is what that pressure looks like inside one household.',
    ],
  },
  now: {
    label: 'Today',
    heading: 'The same rules, still enforced',
    facts: [
      {
        stat: 'Most',
        text: 'young men surveyed in the United States, United Kingdom, and Mexico for the 2017 Man Box study said they still feel pushed to be self-sufficient, act tough, and stick to rigid roles.',
        source: 'Heilman, Barker and Harrison, The Man Box (2017)',
        url: 'https://www.equimundo.org/wp-content/uploads/2017/03/TheManBox-KeyFindings-EN-EQMO.pdf',
      },
      {
        stat: '4×',
        text: 'The suicide rate among American men is about four times the rate among women. Men are half the population and nearly 80 percent of suicide deaths.',
        source: 'Centers for Disease Control and Prevention',
        url: 'https://www.cdc.gov/suicide/facts/data.html',
      },
      {
        stat: '2018',
        text: 'The American Psychological Association issued its first practice guidelines for boys and men, warning that being raised toward stoicism, dominance, and self-reliance can keep men from seeking help.',
        source: 'APA Guidelines for Psychological Practice with Boys and Men',
        url: 'https://www.apa.org/about/policy/boys-men-practice-guidelines.pdf',
      },
    ],
    body: [
      'Troy cannot say he is frightened, so he picks a fight with Death. He cannot say he is lonely, so he finds Alberta. The figures above describe the same silence at the scale of a country. The play’s answer has also begun to show up in public: professional athletes, the heirs to Troy’s own trade, now speak openly about panic and depression, and are praised for it.',
      'Cory’s question at the gate in 1965 is the one each generation still faces: which parts of the inheritance to carry forward, and which to leave on the other side of the fence.',
    ],
    support: 'If any of this is close to home, you can call or text 988 in the U.S. at any hour to reach the Suicide and Crisis Lifeline.',
  },
};

export const frq = {
  direction: 'Five ways into the play. We chose one.',
  heading: 'The prompt that fits our reading best',
  prompts: [
    { id: 'A', name: 'Surroundings', gist: 'Cultural, physical, or geographical surroundings shape a character’s psychological or moral traits.' },
    { id: 'B', name: 'Justice', gist: 'A character responds in a significant way to justice or injustice.' },
    { id: 'C', name: 'The past', gist: 'A character must contend with some aspect of the past, personal or societal.' },
    { id: 'D', name: 'A symbol', gist: 'One symbol functions in the work and reveals something about its characters or themes.' },
    { id: 'E', name: 'Moral ambiguity', gist: 'A morally ambiguous character plays a pivotal role.' },
  ],
  chosen: 'A',
  why: 'Our question asks how a society’s expectations shape the way a man defines himself. Prompt A asks the same thing in the College Board’s terms: how surroundings shape psychological and moral traits. Several other prompts could be defended (Troy is morally ambiguous, and the fence is a symbol), but only this one makes the culture around Troy, and the yard he builds inside it, the subject of the argument.',
  paragraph:
    'In Fences, August Wilson shows that Troy Maxson’s hardness is less a temperament than a product of the places that made him. Each of his surroundings teaches the same lesson about what a man must be. On his father’s Alabama farm, a boy’s worth is the work he can do, and the only gift the father leaves is a grim sense of responsibility; Troy walks away at fourteen having learned that manhood is won by taking a beating and leaving. In the segregated ballparks of the Negro Leagues, his talent meets a color line, which convinces him that the world pays a Black man nothing he does not seize and guard. By 1957, in a dirt yard in Pittsburgh’s Hill District, after years on a garbage route where only white men drive, Troy has hardened these lessons into a creed: a man provides, a man does not bend, and affection is beside the point. That creed is why he answers Cory’s plea to be liked with a speech about duty, and why he ends his son’s football chance in the name of protecting him. Wilson makes the yard itself the evidence. The fence Troy builds to hold his family close is finished only after he has betrayed Rose, and its first use is to mark where Cory’s belongings will be left. By rooting Troy’s flaws in a culture that denied him every other proof of manhood, Wilson asks the audience to judge the surroundings along with the man, and suggests that strength shaped only by scarcity will protect a family and wound it in the same motion.',
};

export const reflection = {
  direction: 'Each of us, alone with the play.',
  heading: 'Individual reflections',
  note: 'Each group member answers these three questions independently.',
  questions: [
    {
      k: 'Wilson’s message',
      q: 'What is the most important idea August Wilson communicates through Fences? Use at least one specific moment from the play.',
    },
    {
      k: 'Character complexity',
      q: 'Which character’s perspective or experiences most complicate the play’s central conflicts, and how does that character challenge a simple interpretation?',
    },
    {
      k: 'The title',
      q: 'How has your understanding of the title changed after reading the play?',
    },
  ],
  // One entry per group member. Paste each person's own answers between the quotes.
  responses: [
    { name: project.members[0], answers: ['', '', ''] },
    { name: project.members[1], answers: ['', '', ''] },
    { name: project.members[2], answers: ['', '', ''] },
    { name: project.members[3], answers: ['', '', ''] },
  ],
  pending: 'This response will be added by its author.',
};

export const finale = {
  direction: '1965. Morning. The fence is finished.',
  heading: 'A fence needs a gate',
  body: [
    'Troy died the way he lived, with the bat in his hands. On the morning of his funeral the family he fenced in and fenced out is standing in the same yard: Rose, Lyons, Cory in his uniform, Raynell in her garden, and Gabriel, who has come to tell Saint Peter it is time.',
    'He lifts the trumpet and no sound comes. So he dances.',
  ],
  hold: 'Hold to open the gate',
  holdDone: 'The gate is open',
  closing:
    'Wilson does not tear the fence down. He opens it. Strength was never the trouble with Troy Maxson’s idea of a man. The trouble was that it had no way in.',
  walk: 'Walk the yard',
  leaveWalk: 'Leave the yard',
  walkHint: 'Drag to look around. Scroll or pinch to move closer.',
  restart: 'Return to the first board',
};

// ---------------------------------------------------------------------------
// Voices. These lines are ours, written in plain words; none is quoted from the play.
// The audio in public/voice is synthesized. To use your own recordings, save them
// over the files with the same names (line-troy.mp3, line-cory.mp3, and so on).
// ---------------------------------------------------------------------------
export const voice = {
  caption: 'in our words',
  credit: 'Voices are synthesized with the open-source Kokoro model. The lines the characters speak were written for this project.',
  lines: {
    cory: 'I spent eighteen years trying to get out from under his shadow. It took his funeral for me to see that the shadow was shaped like me.',
    gabriel: 'They took a piece of my head in the war, and my brother got a house out of it. That’s all right. I have my horn, and Saint Peter knows my name.',
    rose: 'I asked for a fence to keep the people I love close. I did not know I would end up standing inside it by myself.',
    troy: 'I gave this family everything a man is supposed to give. A roof. A paycheck. My whole back. Nobody ever told me there was supposed to be more than that.',
  },
};

// The four evidence scenes, staged. Each is a short exchange in our own words that
// follows what happens in the play; none of it is quoted. [speaker, line]
export const exchanges = {
  'ev-pitch': [
    ['cory', 'Can I ask you something? Have you ever liked me?'],
    ['troy', 'Nobody said liking was part of it. You eat. You have a bed. That is a man doing his job.'],
    ['troy', 'Stop worrying about who likes you. Worry about whether they do right by you.'],
  ],
  'ev-strike1': [
    ['troy', 'My father gave me work and nothing kind. But he stayed. I walked out at fourteen, and I have been a man ever since.'],
    ['cory', 'You went to my coach. You told him I was finished.'],
    ['troy', 'You let the job go and you lied to me about it. That is one strike. Do not get to three.'],
  ],
  'ev-strike2': [
    ['troy', 'Eighteen years I stood on first base. I saw a chance to steal second, and I took it.'],
    ['rose', 'I was standing right there beside you. Eighteen years. I had wants too, and I planted every one of them in you.'],
    ['troy', 'You put your hands on me, boy. That is two strikes.'],
  ],
  'ev-strike3': [
    ['cory', 'I am done asking your permission. You do not count in this house anymore.'],
    ['troy', 'Then you are a man. A man finds his own house. Your things will be on the other side of that fence.'],
    ['troy', 'And you, Death. Come when you are ready. I will be right here.'],
  ],
};
export const exchangeUi = { play: 'Play the scene', stop: 'Stop the scene', note: 'The scene in our words, acted out in the yard.' };

export const credits = {
  heading: 'Program notes',
  made: 'An original interpretation built for AP Literature. The yard, the figures, and the fence were modeled for this project.',
  voices: voice.credit,
  assets: 'Brick and pine textures come from the three.js examples library. The sky used for lighting is a Poly Haven HDRI (CC0), packaged by pmndrs.',
  works: [
    { text: 'Wilson, August. Fences. Plume, 1986.' },
    {
      text: 'Heilman, Brian, Gary Barker, and Alexander Harrison. The Man Box: A Study on Being a Young Man in the US, UK, and Mexico. Promundo-US and Unilever, 2017.',
      url: 'https://www.equimundo.org/wp-content/uploads/2017/03/TheManBox-KeyFindings-EN-EQMO.pdf',
    },
    {
      text: 'Centers for Disease Control and Prevention. “Suicide Data and Statistics.”',
      url: 'https://www.cdc.gov/suicide/facts/data.html',
    },
    {
      text: 'American Psychological Association. Guidelines for Psychological Practice with Boys and Men. 2018.',
      url: 'https://www.apa.org/about/policy/boys-men-practice-guidelines.pdf',
    },
    { text: 'College Board. AP English Literature and Composition free-response questions, Question 3 (Literary Argument).' },
  ],
};
