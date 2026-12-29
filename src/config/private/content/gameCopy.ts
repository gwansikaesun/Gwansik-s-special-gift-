import type { PersonalConfig } from '../../schema';

/* Private content: game whispers, café orders and the steps scene. */

export const privateGames: PersonalConfig['games'] = {
  garden: {
    goldenMessage: 'Yen Ae-sun! Intha tangerine vida nee tha romba sweetu. 🤍',
    comboMessage: 'Adengappa, yen Pavii! Semma! 🫣',
    loseMessage: 'Paravala yen kothamallii. Game tha lose panna, en heart ah illa.',
    highScoreMessage: "That's my girl! Semma proud of you, madam! 🤍",
    levelMessage: 'Super Pavii! Un Gwan-sik is proud of you.',
    gameOverMessages: [
      'Basket full, heart full. Semma played, yen Pavii. 🤍',
      'Konjam rest eduthuko. Tangerines inga ye irukum, naan um inga than irupann.',
      'Neeye en favourite tangerine, theriyuma?',
      'One more round venuma? Un Gwan-sik ready.',
      'En kothamallii semma played today. Proud of you.',
    ],
  },
  foodie: {
    krishnaLoveMessages: [
      'Pasikutha madam? Vaanga sapdalaam.',
      'Unaku food, enaku nee. Perfect combination.',
      'Foodie madam is unstoppable!',
      'Un sirippu tha en favourite. 🤍',
    ],
    comboMessages: [
      'Adengappa foodie madam! Semma speed! 🫣',
      'Unaku food, enaku nee... combo vera level.',
      'Foodie madam is unstoppable!',
      'Innum innum... en foodie ku ellame kidaikum.',
      'Samosa, momos, biryani... ellam unakku than.',
      'Ithu enna speed, madam! Proud of you.',
    ],
    gameOverMessages: [
      'Semma played, yen foodie madam. Ippo oru real snack break eduthuko. 🤍',
      'Konjam rest, konjam sapadu. Aprom innoru round venum na, naan ready.',
      'Unaku food, enaku nee. Ithu than always best combination.',
      'That was fun, Pavii. Enaku un smile paakum chance kidaicha podhum.',
    ],
    startMessages: [
      'Pasikutha madam? Vaanga sapdalaam.',
      'Foodie madam, your table is ready. Collect all the tasty things!',
    ],
  },
  cafe: {
    krishnaOrders: [
      {
        line: 'One coffee, two samosas, and konjam time with you.',
        drink: 'coffee',
        ingredients: ['milk', 'sugar'],
        snacks: { samosa: 2, biscuit: 0 },
        after: 'Konjam time with you... adhu than enaku favourite part of the order. 🤍',
      },
      {
        line: 'Tea venum madam... aprm nee en pakathula irkanum.',
        drink: 'tea',
        ingredients: ['milk', 'sugar'],
        snacks: { samosa: 0, biscuit: 0 },
        after: 'Tea with you beside me... full cup, full heart. 🤍',
      },
      {
        line: 'Coffee, samosa, nee, naa. Vera enna venum?',
        drink: 'coffee',
        ingredients: ['milk', 'sugar'],
        snacks: { samosa: 1, biscuit: 0 },
        after: 'Coffee, samosa, nee, naa. Vera enna venum? 🤍',
      },
    ],
    usualSpotMessage: 'Some of my favourite memories are just ordinary moments spent with you.',
    usualSpotLabel: 'Our Usual Spot',
    remarksPerfect: [
      'Semma! Exactly what I wanted. Thank you, akka. 🤍',
      'Perfect ah iruku! Neeye than best barista.',
      'Ithu than enaku venum. Super!',
      'Smells so good... thank you so much!',
      'One more reason to come back here.',
    ],
    remarksPartial: [
      'Almost there! Aana paravala, thank you. 🤍',
      'Konjam different, aana un kai la irundha ellam pidikum.',
      'Ithu enna irundhalum... thanks da.',
      'Seri, ithu ye okay. Next time exact ah podalam.',
    ],
    remarksWrong: [
      'Aiyo... ithu en order illa. Aana tension aagadha, thank you!',
      'Hmm... konjam wrong order mari, aana paravala.',
      'Naan coffee sonnen... ithu enna? Seri, paravala.',
      'Almost correct ah irundhuchu. Innum konjam care eduthupom.',
    ],
    krishnaServed: [
      'Enaku idhu ellam favourite than, Pavii. Nee panna ellam special. 🤍',
      'Coffee, samosa, nee... vera enna venum? Ithu than perfect combo. 🤌🏻',
      'Un kai la irundhu vantha ellam enaku romba sweet. Thank you, madam. 🤍',
      'Ithu oru ordinary moment... aana enaku ithu than most favourite.',
      'Semma iruku, yen Kanmani. Un Gwan-sik satisfied. 🤍',
    ],
    endMessages: [
      'Shift mudinjiduchu, yen Pavii. Semma work madam. 🤍',
      'Café full ah warm ah iruku... nee irundha ale ellam happy.',
      'Enaku oru coffee, unaku oru break. Vaanga ukandhu sapdalaam.',
      'You made our little café feel like home today.',
    ],
  },
  match: {
    completeMessages: [
      "Of all the perfect matches, you're still my favourite.",
      'Semma memory, madam! Enaku ellam correct ah nyabagam iruku.',
      'Every pair found its match. A little like us, no?',
      'Un brain ku oru hug. Super played, yen Kanmani. 🤍',
      'Tangerine, coffee, samosa, nee... ellam perfect match than.',
      'Ithu pola than namba ellam onna match aaguradu. 🤍',
    ],
  },
};

export const privateSteps: PersonalConfig['steps'] = {
  title: 'Those Little Steps',
  subtitle: 'Our quiet corner in the middle of all the noise.',
  reveal: 'Some steps lead to classrooms. These led me a little closer to you.',
  messages: [
    'Those little moments when the rest of the world seemed to disappear.',
    'En pakathula nee irkarthu mattum pothum.',
    'Some places become special because of the person beside us.',
  ],
  objects: [
    { id: 'tree', label: 'The tree', note: 'Indha maram kizhe veyil konjam kammi. Aana unna paakumbodhu ellame cool than.' },
    { id: 'window', label: 'The classroom window', note: 'Window side seat kidaicha, unna paakure chance konjam adhigam.' },
    { id: 'noticeboard', label: 'The noticeboard', note: 'Notice board la enna irukunu enaku theriyadhu. Aana antha side la nee irukka nu therinja podhum.' },
    { id: 'stairs', label: 'The stairs', note: 'Indha steps la ukandhu nee pesumbodhu, time konjam fast ah pogura mari irukum.' },
    { id: 'beside', label: 'The space beside Gwan-sik', note: 'Indha pakkam eppovume unakaga than. Eppo vanthaalum occupy pannalam. 🤍' },
  ],
  quietLines: [
    'Inga countdown illa, score illa. Summa iru. Naan un pakkathula irupann. 🤍',
    'Konjam neram summa irundhalum, un kooda irundha pothum.'
  ],
};
