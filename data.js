// Waggle Ridge Rescue: game content. Facts checked against AKC breed pages,
// PBS NOVA, the ASPCA, the National Park Service and other reliable sources.
// Breed facts are written in the dog's own voice and never name the breed,
// so they double as "Who am I?" clues.

const GROUPS = {
  Sporting: 'Bred to help hunters find and fetch birds, often from water.',
  Hound: 'Hunters that follow a scent with their nose or chase by sight.',
  Working: 'Big, strong helpers that guard, pull carts and sleds, and rescue people.',
  Terrier: 'Brave, busy diggers first bred to chase rats, foxes and badgers.',
  Toy: 'Small companions bred mostly to sit on laps and keep people company.',
  'Non-Sporting': 'A mixed bunch whose jobs changed over time, from carriage dogs to companions.',
  Herding: 'Smart, fast workers that move sheep and cattle where farmers want them.'
};

// look: ears flop|point|round|fold, c1 main coat, c2 second colour,
// pat solid|spots|saddle|mask|patch|socks, fluff 0/1, snout short|med|long, tail up|curl|down
const BREEDS = [
  {id:'lab', name:'Labrador Retriever', group:'Sporting', origin:'Newfoundland, Canada, then Britain', size:'Large', job:'fetching fish and nets for fishermen, then birds for hunters',
   fact:'My thick otter-like tail works like a boat rudder when I swim.', look:{ears:'flop',c1:'#e9c16b',c2:'#f6e2b0',pat:'solid',snout:'med',tail:'down'}},
  {id:'golden', name:'Golden Retriever', group:'Sporting', origin:'Scotland', size:'Large', job:'gently carrying shot birds back to hunters without biting them',
   fact:'My soft mouth can carry an egg without cracking it, and I have a waterproof double coat.', look:{ears:'flop',c1:'#d99a3e',c2:'#f0c47a',pat:'solid',fluff:1,snout:'med',tail:'down'}},
  {id:'gsd', name:'German Shepherd Dog', group:'Herding', origin:'Germany', size:'Large', job:'herding and guarding sheep, later police and guide work',
   fact:'A cavalry officer named Max von Stephanitz started my breed in 1899.', look:{ears:'point',c1:'#b9772f',c2:'#2b211b',pat:'saddle',snout:'long',tail:'down'}},
  {id:'poodle', name:'Poodle', group:'Non-Sporting', origin:'Germany (made famous in France)', size:'Medium to large', job:'fetching ducks from cold water',
   fact:'My fancy show haircut started as a swim cut: bare legs for swimming, puffs to keep my joints warm.', look:{ears:'flop',c1:'#f4f0ea',c2:'#e3ddd3',pat:'solid',fluff:1,snout:'long',tail:'up'}},
  {id:'beagle', name:'Beagle', group:'Hound', origin:'England', size:'Small to medium', job:'tracking rabbits in packs, with hunters following on foot',
   fact:'The U.S. government has a team of us that sniffs luggage at airports for food that is not allowed into the country.', look:{ears:'flop',c1:'#c98a43',c2:'#ffffff',pat:'saddle',snout:'med',tail:'up'}},
  {id:'bulldog', name:'Bulldog', group:'Non-Sporting', origin:'England', size:'Medium', job:'once used in a cruel sport that was banned in 1835; now a calm companion',
   fact:'My short face means I overheat easily, so I like cool rooms and short walks on hot days.', look:{ears:'fold',c1:'#f2e6d8',c2:'#c9874a',pat:'patch',snout:'short',tail:'down'}},
  {id:'frenchie', name:'French Bulldog', group:'Non-Sporting', origin:'France (from small English bulldogs)', size:'Small', job:'keeping lace makers and city families company',
   fact:'My big "bat ears" stand straight up, and I have been one of the most popular breeds in the U.S. in recent years.', look:{ears:'round',c1:'#8a7a6e',c2:'#f1e9df',pat:'patch',snout:'short',tail:'down'}},
  {id:'dachshund', name:'Dachshund', group:'Hound', origin:'Germany', size:'Small', job:'digging into burrows after badgers',
   fact:'My name means "badger dog" in German, and my long body was made for tunnels.', look:{ears:'flop',c1:'#8c3f1d',c2:'#c06a3a',pat:'solid',snout:'long',tail:'down'}},
  {id:'husky', name:'Siberian Husky', group:'Working', origin:'Siberia (bred by the Chukchi people)', size:'Medium', job:'pulling light sleds fast over long distances',
   fact:'My eyes can be blue, brown, or one of each.', look:{ears:'point',c1:'#5b6470',c2:'#ffffff',pat:'mask',fluff:1,snout:'med',tail:'curl'}},
  {id:'border', name:'Border Collie', group:'Herding', origin:'The border between Scotland and England', size:'Medium', job:'herding sheep using a hard stare called "the eye"',
   fact:'One of us named Chaser learned the names of more than 1,000 toys.', look:{ears:'fold',c1:'#1f1f22',c2:'#ffffff',pat:'mask',fluff:1,snout:'long',tail:'down'}},
  {id:'greyhound', name:'Greyhound', group:'Hound', origin:'Ancient Middle East, later Britain', size:'Large', job:'chasing hares by sight',
   fact:'I can sprint at about 45 miles per hour, but I love long naps too.', look:{ears:'fold',c1:'#9aa0a8',c2:'#ffffff',pat:'socks',snout:'long',tail:'down'}},
  {id:'chihuahua', name:'Chihuahua', group:'Toy', origin:'Mexico', size:'Tiny', job:'being a loyal companion',
   fact:'I am the smallest dog breed, and I am named after a state in Mexico.', look:{ears:'point',c1:'#e8b77a',c2:'#f7e6cf',pat:'solid',snout:'short',tail:'curl'}},
  {id:'dane', name:'Great Dane', group:'Working', origin:'Germany', size:'Giant', job:'hunting wild boar, then guarding estates',
   fact:'Standing on my back legs, I can be taller than most grown-ups.', look:{ears:'flop',c1:'#c8a15f',c2:'#2a2420',pat:'mask',snout:'long',tail:'down'}},
  {id:'bloodhound', name:'Bloodhound', group:'Hound', origin:'Belgium and England', size:'Large', job:'following a person\'s scent trail for many miles',
   fact:'My long ears and droopy skin help sweep smells up toward my nose.', look:{ears:'flop',c1:'#a8572b',c2:'#3b2418',pat:'saddle',snout:'long',tail:'down'}},
  {id:'stbernard', name:'Saint Bernard', group:'Working', origin:'The Swiss Alps', size:'Giant', job:'finding travelers lost in snow near a mountain pass',
   fact:'A famous one of us named Barry is said to have saved more than 40 people.', look:{ears:'flop',c1:'#b5562a',c2:'#ffffff',pat:'patch',fluff:1,snout:'med',tail:'down'}},
  {id:'newfie', name:'Newfoundland', group:'Working', origin:'Newfoundland, Canada', size:'Giant', job:'pulling fishing nets and rescuing people from water',
   fact:'I have webbed feet and a water-resistant coat, perfect for swimming rescues.', look:{ears:'flop',c1:'#1d1b1c',c2:'#2d2a2b',pat:'solid',fluff:1,snout:'med',tail:'down'}},
  {id:'dalmatian', name:'Dalmatian', group:'Non-Sporting', origin:'Dalmatia, in today\'s Croatia', size:'Medium to large', job:'running beside horse-drawn carriages and fire wagons',
   fact:'My puppies are born pure white. The spots appear as they grow.', look:{ears:'flop',c1:'#ffffff',c2:'#1d1d1f',pat:'spots',snout:'long',tail:'down'}},
  {id:'aussie', name:'Australian Shepherd', group:'Herding', origin:'The western United States', size:'Medium', job:'herding livestock on ranches',
   fact:'Despite my name, my breed was developed in America, not Australia.', look:{ears:'fold',c1:'#7c8696',c2:'#ffffff',pat:'spots',fluff:1,snout:'med',tail:'down'}},
  {id:'corgi', name:'Pembroke Welsh Corgi', group:'Herding', origin:'Wales', size:'Small', job:'herding cattle by nipping at their heels',
   fact:'Queen Elizabeth II owned more than 30 dogs of my breed.', look:{ears:'point',c1:'#d9893b',c2:'#ffffff',pat:'mask',snout:'med',tail:'down'}},
  {id:'shiba', name:'Shiba Inu', group:'Non-Sporting', origin:'Japan', size:'Small', job:'hunting small animals in mountain brush',
   fact:'I am known for a loud, dramatic "scream" when I am excited or upset.', look:{ears:'point',c1:'#d47a33',c2:'#fbeedd',pat:'mask',snout:'med',tail:'curl'}},
  {id:'akita', name:'Akita', group:'Working', origin:'Japan', size:'Large', job:'hunting and guarding in northern Japan',
   fact:'A loyal dog of my breed named Hachiko waited at a Tokyo train station for his owner for about nine years.', look:{ears:'point',c1:'#c46a2d',c2:'#fbeedd',pat:'mask',fluff:1,snout:'med',tail:'curl'}},
  {id:'basenji', name:'Basenji', group:'Hound', origin:'Central Africa', size:'Small', job:'hunting by sight and scent',
   fact:'I hardly ever bark. Instead I make a yodel-like sound.', look:{ears:'point',c1:'#b8622b',c2:'#ffffff',pat:'socks',snout:'med',tail:'curl'}},
  {id:'pug', name:'Pug', group:'Toy', origin:'China', size:'Small', job:'being a companion for emperors',
   fact:'My wrinkly face and curly tail have been loved for more than 2,000 years.', look:{ears:'fold',c1:'#e3c79a',c2:'#2c2623',pat:'mask',snout:'short',tail:'curl'}},
  {id:'shihtzu', name:'Shih Tzu', group:'Toy', origin:'Tibet and China', size:'Small', job:'being a palace companion',
   fact:'My name means "little lion" in Chinese.', look:{ears:'flop',c1:'#f3ece2',c2:'#a77b4f',pat:'patch',fluff:1,snout:'short',tail:'curl'}},
  {id:'boxer', name:'Boxer', group:'Working', origin:'Germany', size:'Large', job:'guarding and working with police',
   fact:'When I play, I like to stand up and bat at things with my front paws.', look:{ears:'fold',c1:'#c47a3a',c2:'#ffffff',pat:'mask',snout:'short',tail:'down'}},
  {id:'rottie', name:'Rottweiler', group:'Working', origin:'Rottweil, Germany', size:'Large', job:'driving cattle to market and pulling butchers\' carts',
   fact:'My town of Rottweil gave me my name.', look:{ears:'fold',c1:'#1c1a1a',c2:'#9b5a2a',pat:'socks',snout:'med',tail:'down'}},
  {id:'dobie', name:'Doberman Pinscher', group:'Working', origin:'Germany', size:'Large', job:'protecting a tax collector on his rounds',
   fact:'My breed is named after Louis Dobermann, the tax collector who started it.', look:{ears:'point',c1:'#1f1a19',c2:'#a35a26',pat:'socks',snout:'long',tail:'down'}},
  {id:'yorkie', name:'Yorkshire Terrier', group:'Toy', origin:'Northern England', size:'Tiny', job:'catching rats in cloth mills and mines',
   fact:'A tiny war hero of my breed named Smoky helped lay telegraph wire in World War II.', look:{ears:'point',c1:'#3d4a5c',c2:'#c99a5b',pat:'mask',fluff:1,snout:'short',tail:'up'}},
  {id:'jrt', name:'Parson Russell Terrier', group:'Terrier', origin:'England', size:'Small', job:'chasing foxes out of their dens during hunts',
   fact:'A minister named Reverend John Russell started my breed in the 1800s.', look:{ears:'fold',c1:'#ffffff',c2:'#a8612c',pat:'patch',snout:'med',tail:'up'}},
  {id:'scottie', name:'Scottish Terrier', group:'Terrier', origin:'Scotland', size:'Small', job:'hunting foxes and badgers among rocks',
   fact:'A president\'s dog of my breed, Fala, was so famous he had his own secretary to answer his mail.', look:{ears:'point',c1:'#1f1f22',c2:'#2e2e33',pat:'solid',fluff:1,snout:'long',tail:'up'}},
  {id:'bernese', name:'Bernese Mountain Dog', group:'Working', origin:'Switzerland', size:'Large', job:'pulling carts of milk and cheese for farmers',
   fact:'I have three colors in my coat: black, white and rusty brown.', look:{ears:'flop',c1:'#1d1b1c',c2:'#ffffff',pat:'mask',fluff:1,snout:'med',tail:'down'}},
  {id:'afghan', name:'Afghan Hound', group:'Hound', origin:'Afghanistan and nearby mountains', size:'Large', job:'chasing fast animals over rocky mountains',
   fact:'My long silky coat kept me warm in cold mountain winters.', look:{ears:'flop',c1:'#e2c08d',c2:'#7a5a3a',pat:'mask',fluff:1,snout:'long',tail:'curl'}},
  {id:'pwd', name:'Portuguese Water Dog', group:'Working', origin:'Portugal', size:'Medium', job:'helping fishermen by herding fish into nets and carrying messages between boats',
   fact:'Two of my breed, Bo and Sunny, lived in the White House.', look:{ears:'flop',c1:'#1e1c1d',c2:'#ffffff',pat:'solid',fluff:1,snout:'med',tail:'up'}},
  {id:'samoyed', name:'Samoyed', group:'Working', origin:'Siberia', size:'Medium', job:'herding reindeer and pulling sleds',
   fact:'The corners of my mouth turn up, so people call it my "Sammy smile."', look:{ears:'point',c1:'#ffffff',c2:'#f1ece4',pat:'solid',fluff:1,snout:'med',tail:'curl'}},
  {id:'malamute', name:'Alaskan Malamute', group:'Working', origin:'Alaska', size:'Large', job:'hauling heavy sleds over long distances',
   fact:'I am the official state dog of Alaska.', look:{ears:'point',c1:'#6b6b70',c2:'#ffffff',pat:'mask',fluff:1,snout:'med',tail:'curl'}},
  {id:'xolo', name:'Xoloitzcuintli', group:'Non-Sporting', origin:'Mexico', size:'Small to large', job:'companion to the ancient Aztecs',
   fact:'Most of my breed is hairless, and my name comes from the Aztec language.', look:{ears:'point',c1:'#4a3d39',c2:'#5d4f49',pat:'solid',snout:'long',tail:'down'}},
  {id:'weim', name:'Weimaraner', group:'Sporting', origin:'Germany', size:'Large', job:'hunting large game, then birds',
   fact:'My shiny silver-gray coat earned me the nickname "gray ghost."', look:{ears:'flop',c1:'#a7a29c',c2:'#bab5af',pat:'solid',snout:'long',tail:'down'}},
  {id:'vizsla', name:'Vizsla', group:'Sporting', origin:'Hungary', size:'Medium', job:'pointing and fetching birds',
   fact:'I stick so close to my people that I am nicknamed the "Velcro dog."', look:{ears:'flop',c1:'#c0652d',c2:'#cf7740',pat:'solid',snout:'long',tail:'down'}},
  {id:'pom', name:'Pomeranian', group:'Toy', origin:'Pomerania (now parts of Germany and Poland)', size:'Tiny', job:'being a royal companion',
   fact:'My ancestors were much bigger sled-pulling dogs.', look:{ears:'point',c1:'#e5913e',c2:'#f4c27f',pat:'solid',fluff:1,snout:'short',tail:'curl'}},
  {id:'boston', name:'Boston Terrier', group:'Non-Sporting', origin:'Boston, Massachusetts', size:'Small', job:'being a friendly city companion',
   fact:'My black-and-white coat looks like a tuxedo, so I am called the "American Gentleman."', look:{ears:'round',c1:'#1f1d1e',c2:'#ffffff',pat:'mask',snout:'short',tail:'down'}},
  {id:'malinois', name:'Belgian Malinois', group:'Herding', origin:'Belgium', size:'Large', job:'herding, then police and military work',
   fact:'I have so much energy that I need a job every single day.', look:{ears:'point',c1:'#c58a45',c2:'#2a211c',pat:'mask',snout:'long',tail:'down'}},
  {id:'pyr', name:'Great Pyrenees', group:'Working', origin:'The Pyrenees mountains of France and Spain', size:'Giant', job:'guarding sheep from wolves and bears',
   fact:'I have double dewclaws on my back legs.', look:{ears:'flop',c1:'#ffffff',c2:'#f0e8d8',pat:'solid',fluff:1,snout:'med',tail:'down'}},
  {id:'wolfhound', name:'Irish Wolfhound', group:'Hound', origin:'Ireland', size:'Giant', job:'hunting wolves and elk',
   fact:'I am the tallest of all the breeds the American Kennel Club recognizes.', look:{ears:'fold',c1:'#8e8a83',c2:'#a39f97',pat:'solid',fluff:1,snout:'long',tail:'down'}},
  {id:'cocker', name:'Cocker Spaniel', group:'Sporting', origin:'England, then the United States', size:'Small to medium', job:'flushing birds called woodcocks out of bushes',
   fact:'My breed name comes from the woodcock, the bird I was bred to hunt.', look:{ears:'flop',c1:'#c98b4c',c2:'#ddae78',pat:'solid',fluff:1,snout:'med',tail:'up'}},
  {id:'chessie', name:'Chesapeake Bay Retriever', group:'Sporting', origin:'Maryland, United States', size:'Large', job:'fetching ducks from icy bay water',
   fact:'My oily, wavy coat sheds water, and I am the state dog of Maryland.', look:{ears:'flop',c1:'#7b4e2c',c2:'#8f5e37',pat:'solid',snout:'med',tail:'down'}},
  {id:'mutt', name:'Mixed Breed', group:'All', origin:'Everywhere', size:'Any size', job:'whatever they are best at, from cuddling to rescue work',
   fact:'I am a one-of-a-kind mix. Bobbie, a mixed-breed dog, walked about 2,500 miles home to Oregon in 1924.', look:{ears:'fold',c1:'#9b6a43',c2:'#f1e6d6',pat:'patch',snout:'med',tail:'up'}}
];

// Quiz questions. a[0] is the right answer. lvl 1 easier, 3 hardest.
const QUIZ = [
  // Dog science
  {c:'Science', lvl:1, q:'About how many scent receptors does a dog\'s nose have?', a:['Up to about 300 million','About 6 million','About 3,000','About 30'], why:'Dogs have up to about 300 million scent receptors. People have about 6 million.'},
  {c:'Science', lvl:1, q:'How do dogs mostly cool themselves down?', a:['Panting','Sweating all over','Rolling in mud','Wagging their tails'], why:'Dogs pant to cool off. They only sweat a little, mostly through their paw pads.'},
  {c:'Science', lvl:1, q:'Which colors can dogs see best?', a:['Blue and yellow','Red and green','Pink and orange','Only black and white'], why:'Dogs are not colorblind. They see mostly blues and yellows, while red and green look grayish or brownish.'},
  {c:'Science', lvl:1, q:'When newborn puppies are born, their eyes are…', a:['Closed','Wide open','Blue forever','Already seeing far'], why:'Puppies are born with eyes and ears closed. They open at around two weeks old.'},
  {c:'Science', lvl:2, q:'How many teeth does a grown-up dog usually have?', a:['42','32','28','52'], why:'Adult dogs have 42 teeth. Puppies have 28 baby teeth.'},
  {c:'Science', lvl:2, q:'Which wild animal are dogs most closely related to?', a:['The gray wolf','The fox','The coyote','The hyena'], why:'Dogs and gray wolves share a common wolf ancestor. Hyenas are not even in the dog family.'},
  {c:'Science', lvl:2, q:'What is special about a dog\'s nose print?', a:['It is unique, like a fingerprint','It is the same on every dog','It changes every day','It glows in the dark'], why:'The bumps and lines on each dog\'s nose make a pattern that is unique.'},
  {c:'Science', lvl:2, q:'Why does a dog\'s wet nose help it smell?', a:['Scent chemicals stick to the moisture','It keeps bugs away','It makes the nose cold','It helps the dog drink'], why:'Smell particles dissolve in the thin layer of mucus, which helps the nose pick them up.'},
  {c:'Science', lvl:2, q:'Dogs can hear sounds that people can\'t. What kind?', a:['Very high-pitched sounds','Only very low rumbles','Sounds under water only','Colors'], why:'Dogs hear much higher pitches than we do. That is how a "silent" dog whistle works.'},
  {c:'Science', lvl:2, q:'What do a dog\'s whiskers do?', a:['Sense tiny movements in the air and nearby objects','Help it taste food','Keep its face warm','Nothing at all'], why:'Whiskers are touch sensors. They help a dog feel what is close to its face, even in the dark.'},
  {c:'Science', lvl:3, q:'What is a dog\'s "third eyelid" for?', a:['Protecting and cleaning the eye','Seeing at night','Winking at friends','Sensing smells'], why:'The third eyelid, or nictitating membrane, sweeps across the eye to protect it and spread tears.'},
  {c:'Science', lvl:3, q:'A healthy dog\'s normal body temperature is about…', a:['101 to 102.5 °F','98.6 °F','95 °F','106 °F'], why:'Dogs run warmer than people, usually about 101 to 102.5 °F.'},
  {c:'Science', lvl:3, q:'What is the special smell organ in the roof of a dog\'s mouth called?', a:['Jacobson\'s organ (vomeronasal organ)','The taste dome','The sniff gland','The nasal hook'], why:'The vomeronasal, or Jacobson\'s, organ detects special chemical signals from other animals.'},
  {c:'Science', lvl:3, q:'Some trained dogs can alert their owners when…', a:['Their blood sugar is getting too low','Their homework is wrong','It will rain in a week','A phone battery is low'], why:'Diabetic alert dogs are trained to notice the smell changes that come with low blood sugar.'},
  {c:'Science', lvl:3, q:'Dogs became the first animals humans tamed. About how long ago?', a:['More than 15,000 years ago','About 500 years ago','About 2,000 years ago','About 100 years ago'], why:'Scientists agree dogs were tamed at least 15,000 years ago, long before farming.'},
  {c:'Science', lvl:3, q:'Where do dogs sweat?', a:['Mostly through their paw pads','Through their ears','Through their tongue','All over their fur'], why:'Dogs\' sweat glands are mostly in their paw pads. That is why they can leave damp paw prints on hot days.'},

  // Care and safety
  {c:'Care', lvl:1, q:'Which of these is poisonous to dogs?', a:['Chocolate','Plain carrots','Blueberries','Plain cooked chicken'], why:'Chocolate has theobromine, which dogs cannot break down well. Dark chocolate is the most dangerous.'},
  {c:'Care', lvl:1, q:'What should you do before petting a dog you don\'t know?', a:['Ask the owner first','Run up and hug it','Pat its head right away','Stare into its eyes'], why:'Always ask first, then let the dog sniff your hand. Many dogs prefer a scratch on the chest over a pat on the head.'},
  {c:'Care', lvl:1, q:'Why should you never leave a dog in a parked car on a warm day?', a:['The car heats up very fast and can be deadly','The dog might honk the horn','Dogs get bored','The seats get hairy'], why:'Even with windows cracked, a car can heat up dangerously in minutes.'},
  {c:'Care', lvl:1, q:'What should a dog always be able to get to?', a:['Fresh, clean water','Chocolate treats','A television','Its own phone'], why:'Dogs need fresh water all day, especially after exercise and on warm days.'},
  {c:'Care', lvl:2, q:'Which sugar-free sweetener in gum and candy is very dangerous for dogs?', a:['Xylitol','Salt','Honey','Cinnamon'], why:'Xylitol can make a dog\'s blood sugar crash and damage its liver, even in small amounts.'},
  {c:'Care', lvl:2, q:'How can you check if pavement is too hot for paws?', a:['Hold the back of your hand on it for 7 seconds','Pour juice on it','Look at the clouds','Ask a cat'], why:'If it is too hot for your hand, it is too hot for paws. Walk early or late on hot days.'},
  {c:'Care', lvl:2, q:'What does a microchip do?', a:['Holds an ID number so a lost dog can get home','Tracks the dog with GPS','Plays music','Makes the dog smarter'], why:'A vet or shelter scans the tiny chip to find the owner\'s contact information. It is not a GPS tracker.'},
  {c:'Care', lvl:2, q:'Which shot do dogs in most U.S. states need by law?', a:['Rabies','Flu','Chicken pox','Tetanus'], why:'Rabies vaccines protect dogs and people, and most states require them.'},
  {c:'Care', lvl:2, q:'Which fruit is toxic to dogs, even in small amounts?', a:['Grapes and raisins','Apple slices without seeds','Watermelon without seeds','Bananas'], why:'Grapes and raisins can cause kidney damage in dogs.'},
  {c:'Care', lvl:3, q:'Why do many vets recommend brushing a dog\'s teeth?', a:['To prevent gum disease, which is very common in dogs','To make their teeth sparkle for photos','To change their breath to mint','It isn\'t needed'], why:'Most dogs have some dental disease by middle age. Brushing with dog toothpaste helps.'},
  {c:'Care', lvl:3, q:'Why is human toothpaste a bad idea for dogs?', a:['It can contain xylitol and is meant to be spit out','It is too blue','Dogs hate mint','It makes teeth fall out'], why:'Dogs swallow toothpaste, so they need a dog-safe kind without xylitol.'},
  {c:'Care', lvl:3, q:'Dogs with very short faces, like pugs, are called…', a:['Brachycephalic','Dolichocephalic','Carnivorous','Nocturnal'], why:'Brachycephalic means "short-headed." These dogs can have trouble breathing in heat.'},

  // Training and behavior
  {c:'Training', lvl:1, q:'What is the best way to teach a dog a new trick?', a:['Reward the dog when it does the right thing','Yell when it gets it wrong','Practice for three hours straight','Only train when it is sleepy'], why:'Positive reinforcement, rewarding good behavior, is how dog trainers teach best.'},
  {c:'Training', lvl:1, q:'A dog with its front end down and its back end up is doing a…', a:['Play bow, inviting you to play','Warning','Stretch because it is angry','Sleep pose'], why:'The play bow says "Let\'s play!" Dogs do it to each other too.'},
  {c:'Training', lvl:2, q:'What does the click in clicker training tell a dog?', a:['"Yes, that exact thing!" A treat is coming','"Stop that"','"Go to bed"','"Time to eat dinner"'], why:'A click marks the exact moment the dog did the right thing, then a reward follows.'},
  {c:'Training', lvl:2, q:'How long should most training sessions be for a puppy?', a:['A few minutes, about 5 to 10','One hour','All afternoon','Ten seconds once a month'], why:'Short, happy sessions keep puppies focused. Stop while they still want more.'},
  {c:'Training', lvl:2, q:'A wagging tail always means a dog is happy. True?', a:['No, you have to read the whole body','Yes, always','Only on Tuesdays','Only for small dogs'], why:'A stiff, high, fast wag can mean a dog is tense. Look at the ears, eyes, mouth and body too.'},
  {c:'Training', lvl:2, q:'A dog yawning and licking its lips when it is not tired or hungry may be…', a:['Feeling stressed or worried','Showing off','Asking for a bath','Getting ready to sing'], why:'Yawning and lip licking are common "calming signals" that a dog feels uneasy.'},
  {c:'Training', lvl:3, q:'Ivan Pavlov\'s experiments showed dogs could learn to drool when they heard a…', a:['Signal that meant food was coming','Song they liked','Dog barking','Car engine'], why:'Pavlov found dogs connect a signal with food. This is called classical conditioning.'},
  {c:'Training', lvl:3, q:'When you see the whites of a dog\'s eyes as it looks sideways, it\'s called "whale eye." It usually means…', a:['The dog is uncomfortable and wants space','The dog wants to swim','The dog is very sleepy','The dog is happy'], why:'Whale eye is a warning sign. Give the dog space and tell a grown-up.'},
  {c:'Training', lvl:3, q:'In training, "heel" means the dog should…', a:['Walk close beside your leg','Lie down and roll over','Fetch a ball','Bark twice'], why:'"Heel" asks a dog to walk right next to you, usually on your left side.'},

  // History and famous dogs
  {c:'History', lvl:1, q:'Which dog was the first animal to orbit Earth?', a:['Laika','Lassie','Balto','Hachiko'], why:'Laika orbited Earth aboard the Soviet spacecraft Sputnik 2 in 1957.'},
  {c:'History', lvl:1, q:'In 1925, sled dogs raced to deliver medicine to which Alaska town?', a:['Nome','Juneau','Anchorage','Seattle'], why:'Teams of sled dogs carried diphtheria medicine to Nome in a relay across frozen Alaska.'},
  {c:'History', lvl:2, q:'Which sled dog led his team on the longest, most dangerous stretch of the 1925 medicine run?', a:['Togo','Balto','Buddy','Barry'], why:'Togo, a Siberian Husky, ran the longest and riskiest part. Balto led the final leg into Nome.'},
  {c:'History', lvl:2, q:'Where is there a famous statue of Balto?', a:['Central Park in New York City','The Eiffel Tower','The White House lawn','Mount Rushmore'], why:'Balto\'s statue has stood in Central Park since 1925.'},
  {c:'History', lvl:2, q:'Hachiko waited at a train station for his owner for about nine years. In which city?', a:['Tokyo','London','Paris','Chicago'], why:'Hachiko waited at Shibuya Station in Tokyo, where his statue stands today.'},
  {c:'History', lvl:2, q:'What long sled dog race runs about 1,000 miles across Alaska each year?', a:['The Iditarod','The Tour de France','The Kentucky Derby','The Boston Marathon'], why:'The Iditarod runs from the Anchorage area to Nome. It honors the 1925 medicine run.'},
  {c:'History', lvl:3, q:'Which tiny World War II dog pulled telegraph wire through a narrow pipe?', a:['Smoky, a Yorkshire Terrier','Rex, a Great Dane','Spot, a Dalmatian','Max, a Beagle'], why:'Smoky\'s job saved soldiers days of dangerous digging.'},
  {c:'History', lvl:3, q:'Which World War I dog is often called the most decorated war dog of that war?', a:['Sergeant Stubby','Laika','Togo','Fala'], why:'Stubby served with American soldiers in France and warned them about gas attacks.'},
  {c:'History', lvl:3, q:'In 1924, Bobbie the Wonder Dog was lost on a road trip. How far did he travel to get home to Oregon?', a:['About 2,500 miles','About 25 miles','About 250 miles','About 25,000 miles'], why:'Bobbie made it home from Indiana to Silverton, Oregon, after about six months.'},
  {c:'History', lvl:3, q:'The Westminster Kennel Club Dog Show was first held in…', a:['1877','1977','1777','2007'], why:'Westminster started in 1877, making it one of the oldest sporting events in the U.S.'},
  {c:'History', lvl:3, q:'In what year did The Seeing Eye, the first guide dog school in the U.S., open?', a:['1929','1829','1969','1999'], why:'The Seeing Eye opened in 1929. Its first guide dog in the U.S. was named Buddy.'},

  // Dog words
  {c:'Words', lvl:1, q:'What is a group of puppies born together called?', a:['A litter','A herd','A flock','A pack lunch'], why:'Puppies born at the same time to the same mother are a litter.'},
  {c:'Words', lvl:1, q:'What does "canine" mean?', a:['Having to do with dogs','Having to do with cats','A type of bird','A kind of cheese'], why:'Canine comes from the Latin word for dog, canis.'},
  {c:'Words', lvl:2, q:'Where on a dog are the "withers"?', a:['The top of the shoulders','The tip of the tail','The bottom of the paws','Behind the ears'], why:'A dog\'s height is measured from the ground to the withers.'},
  {c:'Words', lvl:2, q:'What is a dog\'s "muzzle"?', a:['Its nose and mouth area','Its tail','Its back paws','Its collar'], why:'The muzzle is the snout. The word also names a cage-like guard worn over it.'},
  {c:'Words', lvl:2, q:'A dog with a coat of dark stripes over a lighter color is called…', a:['Brindle','Merle','Spotted','Tuxedo'], why:'Brindle looks a bit like tiger stripes. Merle is a marbled, patchy pattern.'},
  {c:'Words', lvl:2, q:'When a dog\'s "hackles" go up, what rises?', a:['The fur along its neck and back','Its ears','Its tail','Its bark'], why:'Raised hackles show strong feelings, like fear or excitement.'},
  {c:'Words', lvl:3, q:'In dog breeding, a puppy\'s mother is called the…', a:['Dam','Sire','Whelp','Pup-ma'], why:'The mother is the dam and the father is the sire.'},
  {c:'Words', lvl:3, q:'What is a "dewclaw"?', a:['A claw higher up on the inside of the leg','A wet claw','A claw on the tail','A type of dog bed'], why:'Dewclaws sit higher up the leg and don\'t touch the ground when standing.'},
  {c:'Words', lvl:3, q:'What does it mean when a dog "whelps"?', a:['It gives birth to puppies','It barks loudly','It runs in circles','It learns a trick'], why:'Whelping is the word for a dog giving birth.'}
];

// Read the dog: body language
const FEELINGS = ['Relaxed and happy','Wants to play','Worried or scared','Stressed','Alert and focused','Warning: give space'];
const BODY = [
  {cues:'Loose, wiggly body. Mouth open in a soft pant. Tail wagging in big, swooshy circles.', a:'Relaxed and happy', tip:'This dog is comfortable. Still ask the owner before petting.'},
  {cues:'Front legs stretched down, rear end up in the air, tail waving.', a:'Wants to play', tip:'That is a play bow. It is an invitation to play.'},
  {cues:'Tail tucked between the legs, ears flat back, body low to the ground.', a:'Worried or scared', tip:'Give this dog space and let it come to you, if it wants to.'},
  {cues:'Yawning and licking its lips again and again, even though it is not tired or hungry.', a:'Stressed', tip:'These calming signals mean the dog feels uneasy. Give it a break.'},
  {cues:'Standing still, ears forward, eyes fixed on a squirrel, mouth closed.', a:'Alert and focused', tip:'This dog is concentrating. It may not be listening to you right now.'},
  {cues:'Body stiff and frozen, lips pulled back showing teeth, a low growl.', a:'Warning: give space', tip:'Back away slowly, don\'t stare, and tell a grown-up. Growling is a warning, not something to punish.'},
  {cues:'Looking away sideways so you can see the whites of its eyes, body tense.', a:'Warning: give space', tip:'That is "whale eye." The dog is uncomfortable. Stop what you are doing and give space.'},
  {cues:'Bouncy, sideways movements, a silly open-mouthed face, running off and looking back at you.', a:'Wants to play', tip:'This dog wants you to chase or play. Keep play gentle.'},
  {cues:'Panting hard with a tight, pulled-back mouth, pacing, and shedding a lot at the vet.', a:'Stressed', tip:'Lots of dogs feel stressed at the vet. Calm voices and treats help.'},
  {cues:'Lying on its side with a soft face, eyes half closed, slow breathing.', a:'Relaxed and happy', tip:'A relaxed dog. Let it rest, and never wake a sleeping dog by touching it.'},
  {cues:'Trembling, hiding behind its owner\'s legs during thunder.', a:'Worried or scared', tip:'Many dogs are scared of storms. A quiet, safe den helps them.'},
  {cues:'Ears up and forward, head tilted to one side when it hears a squeaky toy.', a:'Alert and focused', tip:'A head tilt often means the dog is listening closely.'},
  {cues:'Standing over its food bowl, body stiff, freezing when someone walks near.', a:'Warning: give space', tip:'This is called resource guarding. Never bother a dog that is eating.'},
  {cues:'Lifting one front paw, body still, turning its head away from a person reaching for it.', a:'Worried or scared', tip:'The dog is unsure. Stop reaching and let it sniff your hand first.'}
];

// Safe or not safe snacks (checked against ASPCA and AKC guidance)
const SNACKS = [
  {f:'Plain carrots', ok:true, why:'Crunchy and low in calories. Many dogs love them.'},
  {f:'Chocolate', ok:false, why:'Contains theobromine, which can make dogs very sick.'},
  {f:'Grapes', ok:false, why:'Can cause kidney damage, even in small amounts.'},
  {f:'Raisins', ok:false, why:'Dried grapes, and just as dangerous.'},
  {f:'Blueberries', ok:true, why:'A small, healthy treat.'},
  {f:'Onions', ok:false, why:'Damage a dog\'s red blood cells, cooked or raw.'},
  {f:'Garlic', ok:false, why:'In the same plant family as onions, and toxic to dogs.'},
  {f:'Plain cooked chicken', ok:true, why:'Plain, boneless and unseasoned is a good treat.'},
  {f:'Sugar-free gum with xylitol', ok:false, why:'Xylitol can make blood sugar crash quickly.'},
  {f:'Apple slices (no seeds or core)', ok:true, why:'Fine as a treat once the seeds and core are removed.'},
  {f:'Macadamia nuts', ok:false, why:'Can cause weakness, shaking and vomiting.'},
  {f:'Plain green beans', ok:true, why:'A crunchy, low-calorie snack.'},
  {f:'Watermelon (no seeds or rind)', ok:true, why:'Juicy and safe once seeds and rind are removed.'},
  {f:'Cooked chicken bones', ok:false, why:'Cooked bones can splinter and hurt a dog\'s mouth or insides.'},
  {f:'Plain pumpkin (not pie filling)', ok:true, why:'Plain canned pumpkin is often fine. Pie filling has sugar and spices.'},
  {f:'Avocado', ok:false, why:'Contains persin, and the pit can cause choking or a blockage. Best avoided.'},
  {f:'Plain peanut butter without xylitol', ok:true, why:'A favorite, in small amounts. Always check the label for xylitol.'},
  {f:'Coffee', ok:false, why:'Caffeine is dangerous for dogs.'},
  {f:'Plain cooked rice', ok:true, why:'Easy on the stomach.'},
  {f:'Cherries with pits', ok:false, why:'The pits, stems and leaves contain cyanide and can cause blockages.'}
];

// Lightning round: true or false
const TF = [
  ['Dogs can see some colors.', true, 'Mostly blues and yellows.'],
  ['All dogs bark.', false, 'Basenjis hardly bark. They yodel instead.'],
  ['Puppies are born with their eyes closed.', true, 'Their eyes open at around two weeks.'],
  ['Chocolate is a safe treat for dogs.', false, 'Chocolate is toxic to dogs.'],
  ['Dogs mainly cool off by panting.', true, 'They sweat only a little, through their paws.'],
  ['Dalmatian puppies are born with spots.', false, 'They are born white. Spots come later.'],
  ['A dog\'s nose print is unique.', true, 'Like a fingerprint.'],
  ['The Chihuahua is the smallest dog breed.', true, 'Some weigh under 6 pounds.'],
  ['Grown-up dogs have 32 teeth, like people.', false, 'Adult dogs have 42.'],
  ['Laika was the first animal to orbit Earth.', true, 'In 1957.'],
  ['A wagging tail always means a happy dog.', false, 'Read the whole body.'],
  ['Greyhounds can run about 45 miles per hour.', true, 'They are the fastest breed.'],
  ['Grapes are a healthy snack for dogs.', false, 'They can cause kidney damage.'],
  ['Australian Shepherds were developed in the United States.', true, 'Despite the name.'],
  ['Dogs can hear higher sounds than people.', true, 'That is how dog whistles work.'],
  ['Hachiko waited at a train station in Tokyo.', true, 'Shibuya Station.'],
  ['A microchip is a GPS tracker.', false, 'It only stores an ID number that gets scanned.'],
  ['Newfoundlands have webbed feet.', true, 'Great for swimming.'],
  ['You should hug dogs you don\'t know.', false, 'Many dogs dislike hugs. Ask first.'],
  ['Dogs have a third eyelid.', true, 'It protects and cleans the eye.'],
  ['Dogs are related to gray wolves.', true, 'They share a wolf ancestor.'],
  ['Togo ran the longest stretch of the 1925 medicine run.', true, 'Balto ran the last leg.'],
  ['The Irish Wolfhound is the tallest AKC breed.', true, 'They are true giants.'],
  ['A dog\'s normal temperature is 98.6 °F.', false, 'It\'s about 101 to 102.5 °F.'],
  ['A play bow means a dog wants to fight.', false, 'A play bow is an invitation to play.'],
  ['Poodles were first bred to retrieve from water.', true, 'Their name comes from a German word about splashing.'],
  ['Xylitol is safe for dogs.', false, 'It is very dangerous for them.'],
  ['Huskies can have one blue eye and one brown eye.', true, 'It is common in the breed.']
];

// Tricks taught in Clicker Class, easiest first
const TRICKS = [
  {id:'sit', name:'Sit', pose:'sit', say:'sits down'},
  {id:'down', name:'Down', pose:'down', say:'lies down'},
  {id:'shake', name:'Shake', pose:'shake', say:'lifts a paw'},
  {id:'spin', name:'Spin', pose:'spin', say:'spins in a circle'},
  {id:'speak', name:'Speak', pose:'speak', say:'barks once'},
  {id:'roll', name:'Roll over', pose:'roll', say:'rolls over'},
  {id:'bow', name:'Take a bow', pose:'bow', say:'takes a bow'}
];
const DISTRACT = [
  {pose:'sniff', say:'sniffs the floor'},
  {pose:'scratch', say:'scratches an ear'},
  {pose:'look', say:'looks at a bird'},
  {pose:'wiggle', say:'wiggles happily'},
  {pose:'yawn', say:'yawns'}
];

const DOG_NAMES = ['Biscuit','Maple','Pepper','Juniper','Waffles','Scout','Clover','Ziggy','Nugget','Hazel','Rocket','Poppy','Bandit','Olive','Moose','Pickles','Willow','Tater','Dottie','Remy','Sprout','Gus','Lulu','Koda','Pretzel','Bean','Echo','Fig','Rosie','Comet','Mabel','Tank','Pip','Sunny','Banjo','Nova'];
const TRAITS = ['loves belly rubs','is a little shy at first','never stops wagging','is obsessed with tennis balls','snores like a tractor','follows you everywhere','likes to "talk" with grumbles','is gentle with little kids','is a champion napper','gets the zoomies after baths','is a careful sniffer','tilts their head at every new sound'];
const FOUND = ['was found wandering near a farm stand','was dropped off when their family moved away','came from a shelter that ran out of room','was found sheltering under a porch in the rain','was rescued from a busy highway','came in when their elderly owner could no longer care for them','was found with a litter of puppies, all now safe','was spotted following kids home from the bus stop'];
const FAMILIES = ['a family with a big backyard and two kids who love to run','a retired teacher who walks three miles every morning','a farm family who needs a friendly helper','a couple who lives near the beach and loves to swim','a nurse who wanted a calm friend to come home to','a family with a grandpa who says every dog needs a porch to nap on','a hiking club leader who goes up mountains every weekend','a boy who has been saving his allowance for a dog bed'];

const BADGES = [
  {id:'first', name:'First rescue', how:'Rescue your first dog', test:p=>p.stats.rescued>=1},
  {id:'home1', name:'Forever home', how:'Find a dog its forever home', test:p=>p.stats.homes>=1},
  {id:'home5', name:'Rescue hero', how:'Find five dogs forever homes', test:p=>p.stats.homes>=5},
  {id:'trick5', name:'Trick coach', how:'Teach five tricks', test:p=>p.stats.tricks>=5},
  {id:'trick20', name:'Master trainer', how:'Teach twenty tricks', test:p=>p.stats.tricks>=20},
  {id:'quiz50', name:'Know-it-all', how:'Answer 50 questions right', test:p=>p.stats.right>=50},
  {id:'streak10', name:'On a roll', how:'Get 10 right in a row', test:p=>p.stats.best>=10},
  {id:'book10', name:'Breed spotter', how:'Collect 10 breed cards', test:p=>p.book.length>=10},
  {id:'book30', name:'Breed expert', how:'Collect 30 breed cards', test:p=>p.book.length>=30},
  {id:'bookall', name:'Complete breed book', how:'Collect every breed card', test:p=>p.book.length>=BREEDS.length},
  {id:'reader', name:'Dog whisperer', how:'Read 20 dogs correctly', test:p=>(p.stats.games.body||0)>=20},
  {id:'snack', name:'Snack safety pro', how:'Get a perfect Safe Snacks round', test:p=>p.stats.perfectSnack},
  {id:'sorter', name:'Group guru', how:'Get a perfect Group Sort', test:p=>p.stats.perfectSort},
  {id:'who', name:'Detective nose', how:'Guess 10 breeds in Who Am I?', test:p=>(p.stats.games.who||0)>=10},
  {id:'lightning', name:'Lightning paws', how:'Score 15 in the Lightning Round', test:p=>(p.stats.bestTF||0)>=15},
  {id:'walks', name:'Trail walker', how:'Take 25 walks', test:p=>p.stats.walks>=25}
];

// ===== Version 2 content =====

// Daily walk: each stop has a fact and a question about it.
const WALK_ROUTES = ['Creek loop', 'Meadow path', 'Pine ridge trail', 'Orchard lane', 'Lighthouse bluff', 'Sunflower farm road', 'Old mill trail'];
const WALK_SCENES = ['creek', 'meadow', 'pines', 'orchard', 'bluff', 'flowers', 'mill'];
const WALK_STOPS = [
  {f:'Every dog has its own nose print. The bumps and lines on a dog\'s nose are as one-of-a-kind as your fingerprints.', q:'What is one-of-a-kind on every dog, like your fingerprints?', a:['Its nose print','Its bark','Its number of teeth']},
  {f:'Dogs can hear much higher sounds than people can. That is why a dog whistle sounds silent to you but loud to a dog.', q:'Why can a dog hear a dog whistle when you can\'t?', a:['Dogs hear much higher sounds than people','Dog whistles only work on Tuesdays','Dogs read lips']},
  {f:'Puppies are born with their ears sealed shut. They start to hear when they are about two to three weeks old.', q:'When do puppies start to hear?', a:['At about two to three weeks old','The minute they are born','When they turn one']},
  {f:'Grown-up dogs have 42 teeth. Puppies have 28 baby teeth, which fall out as adult teeth grow in.', q:'How many teeth does a grown-up dog have?', a:['42','28','100']},
  {f:'Dalmatian puppies are born pure white. Their spots start to show up in their first few weeks.', q:'What color are Dalmatian puppies when they are born?', a:['Pure white','Covered in spots','Black']},
  {f:'A dog\'s normal body temperature is about 101 to 102.5 degrees Fahrenheit, a little warmer than yours.', q:'Compared with a person, a dog\'s body is usually…', a:['A little warmer','A lot colder','Exactly the same']},
  {f:'Dogs have an extra eyelid, called a third eyelid. It sweeps across the eye to protect it and keep it clean.', q:'How many eyelids does each dog eye have?', a:['Three, including a hidden third eyelid','One','Two, just like people']},
  {f:'Dogs have a second smelling organ in the roof of their mouth, called the vomeronasal organ. It helps them pick up scent messages from other animals.', q:'Where is a dog\'s extra smelling organ?', a:['In the roof of its mouth','In its tail','Behind its knee']},
  {f:'A dog\'s whiskers can feel tiny changes in the air. They help a dog sense things close to its face, even in the dark.', q:'What do a dog\'s whiskers help it do?', a:['Feel things close by, even in the dark','Taste food','Hear better']},
  {f:'In 1957, a dog named Laika became the first animal to orbit the Earth, aboard the Soviet spacecraft Sputnik 2.', q:'What was Laika the first animal to do?', a:['Orbit the Earth','Swim the ocean','Climb Mount Everest']},
  {f:'A Border Collie named Chaser learned the names of more than 1,000 toys, and could fetch each one by name.', q:'How many toy names did Chaser the Border Collie learn?', a:['More than 1,000','About 10','Just one']},
  {f:'Dogs were the first animals that people tamed, more than 15,000 years ago, long before farms and cities.', q:'About how long ago did people tame the first dogs?', a:['More than 15,000 years ago','About 100 years ago','Last year']},
  {f:'Dogs dream! While they sleep, their brains go through the same dreaming stage as ours. Twitching paws may mean a dog is dreaming.', q:'What might twitching paws during a nap mean?', a:['The dog may be dreaming','The dog is hungry','The dog is cold']},
  {f:'Young puppies sleep a lot, often 18 hours or more a day. Growing is hard work!', q:'About how much do young puppies sleep?', a:['18 hours or more a day','2 hours a day','They never sleep']},
  {f:'Some dogs are trained to smell when a person\'s blood sugar is too low or too high, and warn them before it becomes dangerous.', q:'What can some trained dogs smell to help people with diabetes?', a:['Changes in blood sugar','The weather','A person\'s birthday']},
  {f:'Dogs move their ears with more than a dozen muscles. That is how they swivel their ears toward a sound.', q:'Why can dogs swivel their ears toward a sound?', a:['They have many ear muscles','Their ears are on springs','The wind moves them']},
  {f:'A Saint Bernard named Barry is said to have rescued more than 40 people in the snowy Swiss Alps more than 200 years ago.', q:'Where did Barry the Saint Bernard rescue people?', a:['In the snowy Swiss Alps','On a beach','In a big city subway']},
  {f:'When a dog drinks, it curls the tip of its tongue backward like a ladle and flicks a column of water up into its mouth.', q:'How does a dog scoop up water?', a:['It curls its tongue backward like a ladle','It uses a straw','It sucks like a vacuum']},
  {f:'Herding dogs like Border Collies use a strong stare called "the eye" to steer sheep without touching them.', q:'What is "the eye" for a herding dog?', a:['A strong stare that moves sheep','A sore on its eyelid','A special collar']},
  {f:'Studies show dogs can tell a happy human face from an angry one. They really do watch our faces.', q:'What have scientists found about dogs and human faces?', a:['Dogs can tell happy faces from angry ones','Dogs cannot see faces','Dogs only look at feet']},
  {f:'Newfoundlands have webbed feet and a water-resistant coat. They have helped pull people and boats from the water.', q:'What helps Newfoundlands swim so well?', a:['Webbed feet and a water-resistant coat','Tiny fins','Very long tails']},
  {f:'A bloodhound\'s long ears and wrinkles help sweep scent up toward its nose as it follows a trail.', q:'What do a bloodhound\'s long ears help with?', a:['Sweeping scent toward its nose','Flying','Hearing far away cities']},
  {f:'Greyhounds are the fastest dogs. They can run about 45 miles per hour, as fast as a car on a country road.', q:'About how fast can a greyhound run?', a:['About 45 miles per hour','About 5 miles per hour','About 450 miles per hour']},
  {f:'Dogs see blues and yellows best. Red and green look a lot alike to them, so a red ball on green grass is hard to spot.', q:'Which ball is hardest for a dog to see on green grass?', a:['A red ball','A blue ball','A yellow ball']},
  {f:'A dog curls up in a ball to sleep when it is cold. Tucking in its nose and paws keeps body heat in.', q:'Why might a dog curl up tight to sleep?', a:['To keep warm','To hide from the moon','To stretch its back']},
  {f:'The Labrador Retriever was the most popular breed in the United States for 31 years in a row, until the French Bulldog passed it in 2022.', q:'Which breed took the top spot from the Labrador Retriever in 2022?', a:['The French Bulldog','The Chihuahua','The Great Dane']},
  {f:'Guide dogs are trained to stop at curbs and steps, and even to refuse a command if following it would put their person in danger.', q:'What might a guide dog do if a command is unsafe?', a:['Refuse it to keep its person safe','Do it anyway','Go to sleep']},
  {f:'Dogs can sniff in and breathe out at the same time. Air goes out through the slits on the sides of the nose so new smells can keep coming in.', q:'Where does air leave a sniffing dog\'s nose?', a:['Through the slits on the sides','Through its ears','It never breathes out']},
  {f:'A wagging tail is not always happy. A slow wag with a stiff body can mean a dog is unsure. Always read the whole dog.', q:'What should you look at to know how a dog feels?', a:['Its whole body','Only its tail','Only its paws']},
  {f:'Some breeds, like Basenjis, hardly bark at all. Instead they make a sound like a yodel.', q:'What sound does a Basenji make instead of a bark?', a:['A yodel','A meow','A whistle']}
];

// Rescue stories: each problem has a backstory and three training steps.
const PROBLEMS = [
  {id:'shy', name:'Shy with new people', back:'{n} spent a long time on their own before coming to the rescue, so new people feel scary. {n} hides behind the water bowl when anyone walks in.', goal:'help {n} feel brave around new people', done:'{n} now walks right up to visitors with a wagging tail!', steps:[
    {q:'{n} is hiding. What is the best way to start?', a:['Sit down sideways, don\'t stare, and toss treats nearby','Reach under the bowl and pull {n} out','Call {n} over and over in a loud voice'], why:'Letting a shy dog choose to come to you builds trust. Staring and reaching can feel scary.'},
    {q:'A visitor comes to meet {n}. What should the visitor do?', a:['Stay still, look away, and toss a treat','Lean over {n} and pat their head','Try to pick {n} up for a hug'], why:'When good things happen whenever new people show up, a shy dog learns that people are great. Leaning over a dog can feel scary to it.'},
    {q:'{n} sniffed a visitor\'s hand today! What next?', a:['Keep sessions short and let {n} set the pace','Invite ten friends over at once','Make {n} meet a stranger every hour'], why:'Going slowly is the fastest way to help a shy dog. Patience wins.'}]},
  {id:'pull', name:'Pulls on the leash', back:'{n} grew up running free on a farm and has never walked on a leash. {n} pulls like a sled dog toward every smell.', goal:'teach {n} to walk on a loose leash', done:'{n} now trots along on a loose leash. Walks are a joy!', steps:[
    {q:'{n} pulls hard toward a tree. What should you do?', a:['Stop and stand still until the leash goes slack','Pull {n} back as hard as you can','Run along so {n} gets there faster'], why:'If pulling never gets {n} anywhere, {n} learns that a loose leash is what makes the walk go.'},
    {q:'{n} walks next to you for a few steps. What now?', a:['Say "yes!" and give a treat right by your leg','Say nothing, that is just normal','Hurry up before {n} pulls again'], why:'Rewarding {n} for being by your side makes that the best place to be.'},
    {q:'Where should you practice loose-leash walking first?', a:['In a quiet place, then slowly try busier places','At the busiest park on the busiest day','Next to a group of squirrels'], why:'Dogs learn best with few distractions at first. Add harder places little by little.'}]},
  {id:'jump', name:'Jumps on people', back:'{n} is SO happy to see people that {n} leaps up to say hello. {n} once knocked over a whole basket of laundry.', goal:'teach {n} to greet people politely', done:'{n} now sits to say hello. Everyone wants to meet {n}!', steps:[
    {q:'{n} jumps up on you. What should you do?', a:['Turn away and fold your arms until all four paws are down','Push {n} off and shout','Pet {n} so they calm down'], why:'Jumping is how dogs ask for attention. If jumping makes attention go away, {n} stops trying it.'},
    {q:'{n} has all four paws on the floor. What now?', a:['Calmly give attention and a treat','Ignore {n} until tomorrow','Jump up and down to celebrate'], why:'Reward the behavior you want to see more of. Four paws on the floor earns the hello.'},
    {q:'What could {n} do instead of jumping to greet people?', a:['Sit, and get petted for sitting','Bark until someone notices','Run away and hide'], why:'Giving a dog something else to do, like Sit, works better than only telling it what not to do.'}]},
  {id:'storm', name:'Scared of thunder', back:'{n} was found shaking under a porch after a big storm. Now {n} trembles and paces whenever thunder rumbles.', goal:'help {n} feel safe during storms', done:'{n} now naps through rainstorms in a cozy den.', steps:[
    {q:'What can you set up to help {n} during storms?', a:['A cozy, covered den in a quiet room','A spot outside so {n} gets used to it','Nothing, {n} has to face it alone'], why:'A safe hiding place helps a scared dog feel more secure. Many dogs like a covered crate or a spot under a table.'},
    {q:'How can {n} slowly learn that storm sounds are not so bad?', a:['Play storm sounds very quietly while giving treats, and turn it up a tiny bit each week','Play storm sounds really loud all day','Take {n} out in a real storm'], why:'Starting very quiet and pairing the sound with good things can change how a dog feels. Too loud, too fast makes fear worse.'},
    {q:'{n} is scared during a real storm and leans on you. Is it OK to comfort {n}?', a:['Yes. Calm, gentle comfort helps and does not make the fear worse','No, never touch a scared dog','Only if you yell "stop it" first'], why:'Animal behavior experts say you can\'t make fear worse by being kind. Stay calm. If the fear is strong, a vet can help too.'}]},
  {id:'chew', name:'Chews everything', back:'{n} is a busy young dog whose new teeth are coming in. {n} has already chewed two sneakers and a TV remote.', goal:'teach {n} what is OK to chew', done:'{n} now chomps only on dog toys. Your sneakers are safe!', steps:[
    {q:'Why does a young dog like {n} chew so much?', a:['Chewing is natural, and growing teeth can feel sore','{n} is trying to be naughty','{n} is hungry for shoes'], why:'Chewing is normal dog behavior, especially while adult teeth come in. The trick is giving the right things to chew.'},
    {q:'{n} grabs a sneaker. What should you do?', a:['Trade it for a chew toy or a treat','Chase {n} around the house','Yell so loud that {n} drops it'], why:'Trading teaches a dog to give things up happily. Chasing turns it into a fun game of keep-away.'},
    {q:'How can you stop the chewing from happening while {n} learns?', a:['Put shoes away and give {n} lots of safe chew toys','Leave everything out as a test','Give {n} old shoes to chew'], why:'Old shoes teach that shoes are chew toys. Clearing the floor and offering good toys sets {n} up to win.'}]},
  {id:'guard', name:'Guards the food bowl', back:'{n} had to fight for food before coming to the rescue. Now {n} goes stiff and growls if anyone comes near the bowl.', goal:'help {n} relax at mealtime', done:'{n} now eats calmly and even wags when people walk by.', steps:[
    {q:'{n} is eating. What is the safest thing to do?', a:['Give {n} space and let them eat in peace','Reach in to show who is boss','Take the bowl away to test {n}'], why:'Never reach into a guarding dog\'s bowl. Grown-ups and trainers handle this problem, and kids give the dog space.'},
    {q:'A grown-up trainer walks by while {n} eats. How can they help?', a:['Toss an extra-tasty treat as they pass, then keep walking','Stand over {n} and stare','Pick up the bowl and put it back'], why:'When people walking by means MORE good food, the dog stops worrying that people will take its food.'},
    {q:'{n} picked up a toy you need. What should a grown-up do?', a:['Offer a trade: a treat for the toy','Grab it out of {n}\'s mouth','Corner {n} until it drops it'], why:'Trading teaches a dog that giving things up pays off. Grabbing teaches it to guard harder. Growling is a warning, so always respect it.'}]},
  {id:'door', name:'Barks at the doorbell', back:'{n} lived with a family who trained them as a watchdog. Now every ding-dong sets off a barking storm.', goal:'teach {n} to stay calm when the doorbell rings', done:'{n} now trots to a mat and waits quietly when the doorbell rings.', steps:[
    {q:'What job could {n} do when the doorbell rings?', a:['Go to a mat and lie down for a treat','Guard the door like a castle','Run circles around the visitor'], why:'Teaching a dog what TO do is easier than only telling it what not to do.'},
    {q:'How should you practice?', a:['Ring the bell softly when nobody is coming, and reward quiet','Wait for real visitors only','Ring it twenty times in a row'], why:'Practicing with pretend doorbells, starting easy, helps {n} learn the sound means "go to your mat."'},
    {q:'{n} barks. Should you yell "QUIET!"?', a:['No. To a dog, yelling can sound like you are barking too','Yes, louder is better','Yes, and stomp your feet'], why:'Stay calm and reward quiet moments instead. Calm people help make calm dogs.'}]},
  {id:'alone', name:'Worries when alone', back:'{n} came in when their elderly owner moved to a care home. Since then {n} cries whenever people leave the room.', goal:'help {n} feel OK being alone', done:'{n} now relaxes with a puzzle toy when people head out.', steps:[
    {q:'Where should {n} start learning to be alone?', a:['Very short practice, like stepping out for a few seconds','A whole day alone right away','Never leave {n} at all, ever'], why:'Tiny practice sessions that grow slowly teach a dog that people always come back.'},
    {q:'What can {n} do while you are gone?', a:['Work on a food puzzle toy','Watch the door and worry','Nothing'], why:'A puzzle toy filled with food keeps a dog\'s brain busy and makes alone time a good time.'},
    {q:'How should you say goodbye and hello?', a:['Keep it calm and quiet','Have a big, sad goodbye every time','Make a huge, wild fuss when you get home'], why:'Calm comings and goings make leaving feel like no big deal. If a dog panics when alone, a vet can help.'}]},
  {id:'recall', name:'Won\'t come when called', back:'{n} is a champion sniffer. When a smell is interesting, {n} acts like they have never heard their name.', goal:'teach {n} to come when called', done:'{n} now zooms over the moment they hear their name.', steps:[
    {q:'How should you call {n}?', a:['In a happy voice, then reward with something great','In a grumpy voice','Only once a week'], why:'Coming to you should always be the best thing that happens all day.'},
    {q:'Should you call {n} to give a bath {n} hates?', a:['No. Go get {n} instead, so "come" always means good things','Yes, every time','Only on weekends'], why:'If "come" sometimes means something bad, the dog learns to stay away. Keep the word happy.'},
    {q:'Where is a safe place to practice coming when called?', a:['A fenced yard, or with a long training leash','Near a busy road with no leash','In a field next to a highway'], why:'Practice where {n} can\'t run off until coming when called is rock solid.'}]}
];

// Dog show: agility obstacles with questions.
const OBSTACLES = ['Tire jump', 'Tunnel', 'Weave poles', 'A-frame', 'Bar jump', 'Pause table', 'Dog walk', 'Teeter'];
const AGILITY = [
  {q:'In agility, a dog weaves in and out of a line of poles. Which side does the dog start on?', a:['The first pole is on the dog\'s left','Any side it likes','It jumps over the poles'], why:'Agility dogs enter the weave poles with the first pole on their left shoulder.'},
  {q:'What is the yellow part at the bottom of an A-frame called?', a:['The contact zone, which the dog must touch','The finish line','The snack zone'], why:'On the A-frame, dog walk and teeter, a dog must touch the yellow contact zone, so it doesn\'t leap off from up high.'},
  {q:'Who tells the dog where to go in an agility run?', a:['The handler, using voice and body signals','A judge on a microphone','Nobody, the dog memorizes the course'], why:'Handlers walk the course first, then guide their dog with words and body language. The dog has never seen the course before.'},
  {q:'Why do jump heights in agility change for different dogs?', a:['Bars are set by the dog\'s height at the shoulder','Bigger dogs get easier jumps','Jump heights are random'], why:'Dogs are measured at the shoulder, and jump heights are set to match, so small dogs and big dogs both get a fair course.'},
  {q:'What should a dog get before it starts agility training?', a:['A vet check to make sure its body is ready','A new name','A haircut'], why:'Agility is athletic. Young puppies should not do full-height jumps while their bones are still growing.'},
  {q:'What does a dog have to do on the pause table?', a:['Hop on and stay for a few seconds','Eat lunch','Spin three times'], why:'The table tests self-control in the middle of a fast, exciting run.'},
  {q:'What is a fault in agility?', a:['A mistake, like knocking down a bar','A bonus point','A type of tunnel'], why:'Knocked bars, missed contacts and refusals are faults. The cleanest, fastest run wins.'},
  {q:'Which kind of dog can do agility?', a:['Almost any healthy dog, including mixed breeds','Only Border Collies','Only small dogs'], why:'Mixed breeds and purebreds of all sizes compete. Border Collies are famous for it, but they aren\'t the only stars.'},
  {q:'A teeter tips when the dog walks across. What does it teach?', a:['Confidence on something that moves','How to swim','How to bark on cue'], why:'Dogs learn to ride the board down calmly, a big confidence builder.'},
  {q:'What is the best reward after a great agility run?', a:['Whatever that dog loves most, like a toy or a treat','A scolding for any mistake','Nothing at all'], why:'Agility is a team game. Happy dogs who love the game run their best.'}
];
const RIVALS = [['Duchess','#3a2a22','#d9a066','point'],['Sir Wags','#ffffff','#2b2523','flop'],['Taffy','#e8cfa3','#9c7a52','fold'],['Bolt','#6e6a66','#f5f2ee','point'],['Clementine','#b4532a','#fff4e3','flop'],['Ranger','#2b2523','#c88d5a','point']];

// Build the ridge
const BUILD = [
  {id:'shade', name:'Shade tree', cost:25, cat:'Yard', perk:'Decoration', fact:'Dogs need shade and fresh water on hot days. They cool off by panting, not by sweating.'},
  {id:'flowers', name:'Flower boxes', cost:20, cat:'Yard', perk:'Decoration', fact:'Some plants are toxic to dogs, like sago palms and tulip bulbs. Sunflowers and snapdragons are dog-safe choices.'},
  {id:'sniff', name:'Sniffing garden', cost:40, cat:'Yard', perk:'Walks give 10 more fun', fact:'Sniffing is great exercise for a dog\'s brain. A slow, sniffy walk can tire a dog out like a run.'},
  {id:'dig', name:'Digging pit', cost:30, cat:'Yard', perk:'Play gives 5 more fun', fact:'Terriers were bred to dig after animals that live underground. A digging pit gives them a place where digging is OK.'},
  {id:'pool', name:'Splash pool', cost:50, cat:'Yard', perk:'Brushing gives 10 more fun', fact:'Labs and Newfoundlands love water, but not every dog can swim well. Bulldogs, with their heavy chests, often need a life jacket.'},
  {id:'agility', name:'Agility course', cost:80, cat:'Yard', perk:'5 bonus points in Dog show agility', fact:'Agility started as a show at a big dog show in England in 1978, and now dogs compete around the world.'},
  {id:'field', name:'Fenced run field', cost:60, cat:'Yard', perk:'Dogs can play again after 5 minutes instead of 10', fact:'A securely fenced area lets dogs run off leash safely. Many dogs love a good zoomie session.'},
  {id:'beds', name:'Cozy dog beds', cost:45, cat:'Comfort', perk:'Needs go down 20% slower', fact:'Most grown-up dogs sleep around 12 to 14 hours a day. A comfy bed helps, especially for older dogs with stiff joints.'},
  {id:'clinic', name:'Vet room', cost:70, cat:'Comfort', perk:'Vet checks cost 5 biscuits instead of 10', fact:'Many rescues have a vet who visits, so every dog gets checked, vaccinated and microchipped before it goes home.'},
  {id:'balls', name:'Tennis ball bucket', cost:15, cat:'Toys', perk:'Play gives 5 more fun', fact:'Always pick a ball that is too big to swallow. A ball that is too small can get stuck in a dog\'s throat.'},
  {id:'puzzle', name:'Puzzle feeders', cost:30, cat:'Toys', perk:'Feeding gives 10 more fun', fact:'Puzzle feeders make a dog work for its food, which turns mealtime into a brain game.'},
  {id:'tug', name:'Rope tug toys', cost:15, cat:'Toys', perk:'Decoration', fact:'Tug is a fine game when it has rules: the dog lets go when you say "drop it," and the game pauses if teeth touch skin.'},
  {id:'lights', name:'String lights', cost:20, cat:'Fun', perk:'Decoration', fact:'Dogs see better than people in dim light, thanks to a shiny layer at the back of the eye called the tapetum lucidum.'},
  {id:'flag', name:'Waggle Ridge flag', cost:10, cat:'Fun', perk:'Decoration', fact:'Many towns have dog parks run by volunteers. Rescues need volunteers too, for walks, cuddles and cleaning.'}
];

// Real-world missions. A grown-up checks each one off.
const MISSIONS = [
  {id:'ask', name:'Ask before you pet', how:'With a grown-up, find a dog out with its owner. Ask "May I pet your dog?" If they say yes, let the dog sniff your closed hand, then pet its shoulder or back gently.'},
  {id:'watch', name:'Park detective', how:'From a safe distance, watch a dog for two minutes. Look at its ears, tail, eyes and body. Tell a grown-up what you think it was feeling and why.'},
  {id:'tree', name:'Be a tree', how:'Practice what to do if a dog you don\'t know runs toward you: stand still, fold your hands, look at your feet and stay calm like a tree. Show a grown-up.'},
  {id:'count', name:'Dog count', how:'On a walk or a car ride with a grown-up, count every dog you see. Pick one and guess its breed or its breed group.'},
  {id:'teach', name:'Teach three facts', how:'Teach someone in your family three dog facts you learned in Waggle Ridge.'},
  {id:'draw', name:'Draw the feelings', how:'Draw two dogs: one relaxed and happy, one worried. Show the differences in the ears, tail, eyes and body.'},
  {id:'list', name:'New dog shopping list', how:'Make a list of everything a new dog needs. Hint: think about food, water, sleep, walks, ID tags and health.'},
  {id:'job', name:'Dog job report', how:'Find out about a dog job, like guide dog, search and rescue, therapy dog or farm dog. Tell a grown-up three things you learned.'},
  {id:'shelter', name:'Shelter helper', how:'With a grown-up, look at a local animal shelter\'s website. Find out one thing they need, like towels or toys, and how people can help.'},
  {id:'read', name:'Read about dogs', how:'Read a book, chapter or article about dogs. Tell a grown-up your favorite part.'},
  {id:'safety', name:'Dog safety poster', how:'Make a poster with three rules for staying safe around dogs, like asking before you pet and leaving eating or sleeping dogs alone.'},
  {id:'design', name:'Dream dog yard', how:'Draw a map of your dream dog yard. Label where dogs would play, sleep, drink and find shade.'}
];

// Two-player race uses TF plus snack statements.
const RACE_Q = TF.concat(SNACKS.map(s => [s.f + ' is safe for dogs to eat.', s.ok, s.why]));

BADGES.push(
  {id:'walk7', name:'Daily walker', how:'Finish 7 daily walks', test:p=>(p.stats.daily||0)>=7},
  {id:'streak3', name:'Three days in a row', how:'Take the daily walk three days in a row', test:p=>(p.stats.bestDayStreak||0)>=3},
  {id:'story3', name:'Problem solver', how:'Help three dogs with their problems', test:p=>(p.stats.stories||0)>=3},
  {id:'ribbon', name:'Blue ribbon', how:'Win first place at the dog show', test:p=>(p.stats.blue||0)>=1},
  {id:'best', name:'Best in show', how:'Score a perfect dog show', test:p=>!!p.stats.bestInShow},
  {id:'builder', name:'Ridge builder', how:'Build five things on the ridge', test:p=>(p.build||[]).length>=5},
  {id:'race', name:'Race champ', how:'Win a two-player race', test:p=>(p.stats.raceWins||0)>=1},
  {id:'mission5', name:'Real-world rescuer', how:'Finish five real-world missions', test:p=>Object.values(p.missions||{}).filter(v=>v==='done').length>=5}
);
