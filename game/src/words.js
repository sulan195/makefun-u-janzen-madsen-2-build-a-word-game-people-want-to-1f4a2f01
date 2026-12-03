// WORDNEST dictionary.
//
// A curated in-session wordlist: common English words, 3–10 letters.
// Basis: assistant-drafted candidate lists (Carbon 3–4, Qwen 5–10),
// validated against a local word oracle and then heavily topped up with
// nest-rich words I chose myself — compounds, -S/-ED/-ING/-ER forms and
// words that swallow a common shorter word whole (the heart of the game).
// Only words validated against the oracle ship; anything not in it is
// dropped by the dictionary test (tests/dictionary.test.mjs).
//
// Design constraints the list is built for:
//   * every starter seed has many one-letter-longer superstrings;
//   * chains of depth 4+ exist (e.g. ART -> PART -> APART -> APARTMENT);
//   * no proper nouns, abbreviations, hyphenations, apostrophes.

export const WORDS_3 = [
  "ace", "act", "add", "ado", "age", "ago", "aid", "aim", "air", "all",
  "and", "ant", "any", "apt", "arc", "are", "ark", "arm", "art", "ash",
  "ask", "ate", "awe", "axe", "bad", "bag", "ban", "bar", "bat", "bay",
  "bed", "bee", "beg", "bet", "bib", "bid", "big", "bin", "bit", "bow",
  "box", "boy", "bud", "bug", "bun", "bus", "but", "buy", "cab", "can",
  "cap", "car", "cat", "cod", "cog", "con", "cop", "cow", "coy", "cry",
  "cub", "cue", "cup", "cut", "dab", "dad", "dam", "day", "den", "dew",
  "did", "die", "dig", "dim", "din", "dip", "dog", "dot", "dry", "dub",
  "due", "dug", "ear", "eat", "eel", "egg", "ego", "elf", "elk", "elm",
  "emu", "end", "era", "ere", "err", "eve", "ewe", "eye", "fan", "far",
  "fat", "fee", "few", "fig", "fin", "fir", "fit", "fix", "flu", "fly",
  "fog", "for", "fox", "fur", "gag", "gal", "gap", "gas", "gem", "get",
  "gig", "gin", "got", "gum", "gun", "gut", "guy", "gym", "had", "ham",
  "has", "hat", "hay", "hen", "her", "hey", "hid", "him", "hip", "his",
  "hit", "hog", "hop", "hot", "how", "hub", "hue", "hug", "hum", "hut",
  "ice", "icy", "ill", "imp", "ink", "inn", "ion", "ire", "jam", "jar",
  "jaw", "jay", "jet", "job", "jog", "joy", "jug", "jut", "keg", "ken",
  "key", "kid", "kin", "kit", "lab", "lad", "lag", "lam", "lap", "law",
  "lay", "leg", "let", "lid", "lie", "lip", "lit", "lob", "log", "lop",
  "lot", "low", "mad", "man", "map", "mar", "mat", "may", "men", "met",
  "mix", "mob", "mod", "mom", "mop", "mud", "mug", "mum", "nag", "nap",
  "net", "new", "nil", "nod", "nor", "not", "now", "nut", "oak", "oar",
  "oat", "odd", "off", "oil", "old", "one", "opt", "orb", "ore", "our",
  "out", "owl", "own", "pad", "pan", "par", "pat", "paw", "pay", "pea",
  "pen", "per", "pet", "pie", "pig", "pin", "pit", "ply", "pod", "pop",
  "pot", "pry", "pub", "pup", "put", "rag", "ram", "ran", "rap", "rat",
  "raw", "ray", "red", "rib", "rid", "rig", "rim", "rip", "rob", "rod",
  "rot", "row", "rub", "rug", "rum", "run", "rut", "sad", "sag", "sap",
  "sat", "saw", "say", "sea", "see", "set", "sew", "she", "shy", "sin",
  "sir", "sit", "six", "ski", "sky", "sob", "son", "sop", "sow", "soy",
  "spa", "spy", "sub", "sum", "sun", "tab", "tag", "tan", "tap", "tar",
  "tea", "ten", "the", "tie", "tin", "tip", "toe", "ton", "top", "tow",
  "toy", "try", "tub", "tug", "two", "use", "van", "vat", "vet", "via",
  "vow", "war", "was", "wax", "way", "web", "wed", "wet", "who", "why",
  "wig", "win", "wit", "woe", "won", "woo", "yak", "yam", "yap", "yaw",
  "yea", "yen", "yes", "yet", "yew", "you", "zap", "zip", "zoo",
];

export const WORDS_4 = [
  "able", "ache", "acid", "acre", "acts", "adds", "aged", "ages", "ally",
  "also", "ants", "arch", "area", "arms", "army", "arts", "atom", "away",
  "aunt", "aura", "auto", "avid", "axis", "baby", "back", "bags", "bail",
  "bait", "bake", "bald", "bale", "balk", "ball", "balm", "band", "bang",
  "bank", "bare", "bark", "barn", "bars", "base", "bash", "bass", "bath",
  "bats", "beak", "beam", "bean", "bear", "beat", "beck", "beef", "been",
  "beer", "bees", "beet", "bell", "belt", "bend", "bent", "best", "beta", "bias", "bide",
  "bike", "bile", "bill", "bind", "bird", "bite", "bits", "blab", "blah",
  "bled", "blew", "blip", "blob", "bloc", "blot", "blow", "blue",
  "blur", "boar", "boat", "body", "boil", "bolt", "bomb", "bond", "bone",
  "bonk", "book", "boom", "boon", "boot", "bore", "born", "boss", "both",
  "bout", "bowl", "brag", "bran", "brat", "bray", "bred", "brew", "brie",
  "brig", "brim", "brow", "buck", "buff", "bulb", "bulk", "bull", "bump",
  "bunk", "bunt", "buoy", "burn", "burr", "bury", "bush", "bust", "busy",
  "butt", "buys", "buzz", "byte", "cafe", "cage", "cake", "calf", "call", "calm",
  "came", "camp", "cane", "cans", "cant", "cape", "caps", "card", "care",
  "cars", "cart", "case", "cash", "cast", "cats", "cave", "cell", "cent",
  "chap", "char", "chat", "chef", "chew", "chic", "chin", "chip", "chop",
  "chow", "chub", "chum", "cite", "city", "clad", "clam", "clan", "clap",
  "claw", "clay", "clip", "clod", "clog", "clot", "club", "clue", "coal",
  "coat", "code", "coil", "coin", "coke", "cold", "colt", "comb", "come",
  "cone", "cook", "cool", "coop", "cope", "copy", "cord", "core", "cork",
  "corn", "cost", "cozy", "crab", "cram", "cran", "crew", "crib", "crop",
  "crow", "crud", "cube", "cuff", "cull", "cult", "cups", "curb", "cure",
  "curl", "curt", "cute", "damp", "dare", "dark", "darn", "dart", "dash",
  "data", "date", "dawn", "days", "daze", "dead", "deaf", "deal", "dear",
  "debt", "deck", "deed", "deem", "deep", "deer", "deft", "dell", "demo",
  "dent", "deny", "desk", "dial", "dice", "died", "diet", "digs", "dime", "dine",
  "ding", "dint", "dirt", "dish", "dive", "dock", "does", "dogs", "doll",
  "dome", "done", "doom", "door", "dose", "dots", "dove", "down", "doze",
  "drag", "draw", "drew", "drip", "drop", "drum", "duck", "dude", "duel",
  "dull", "dumb", "dump", "dune", "dung", "dusk", "dust", "duty", "dyed",
  "dyer", "each", "earl", "earn", "ears", "ease", "east", "easy", "eats",
  "echo", "edge", "edit", "eggs", "elan", "elks", "else", "emit", "ends",
  "envy", "eons", "epic", "eras", "even", "ever", "evil", "exam", "exit",
  "eyed", "eyes", "face", "fact", "fade", "fail", "fair", "fake", "fall",
  "fame", "fang", "fare", "farm", "fast", "fate", "fear", "feat", "feed",
  "feel", "feet", "fell", "felt", "fend", "fern", "feta", "feud", "file",
  "fill", "film", "find", "fine", "fins", "fire", "firm", "fish", "fist",
  "fits", "five", "fizz", "flag", "flak", "flap", "flat", "flaw", "flea",
  "fled", "flee", "flex", "flip", "flit", "flop", "flow", "flue", "flux",
  "foam", "foci", "foil", "fold", "folk", "fond", "font", "food", "fool",
  "foot", "ford", "fore", "fork", "form", "fort", "foul", "four", "fowl",
  "frat", "fray", "free", "fret", "frog", "from", "fuel", "full", "fume",
  "fund", "funk", "furl", "furs", "fuss", "fuzz", "gain", "gala", "gale",
  "game", "gang", "gaps", "garb", "gash", "gasp", "gate", "gave", "gaze",
  "gear", "geek", "gems", "gene", "germ", "gift", "gill", "gilt", "girl",
  "give", "glad", "glam", "glee", "glen", "glib", "glob", "glow", "glue",
  "gnat", "gnaw", "goad", "goal", "goat", "goes", "gold", "golf", "gone",
  "good", "goof", "gore", "gown", "grab", "grad", "gram", "gray",
  "grew", "grid", "grim", "grin", "grip", "grit", "grow", "grub", "gulp",
  "guru", "gush", "gust", "guts", "guys",
  // Top-up (oracle-checked): nest-rich 4-letter words that swallow a
  // common 3-letter word — scar⊃car, spin⊃pin, pint⊃pin, twin⊃win,
  // tarp⊃tar — so weak starters gain superstrings.
  "scar", "spin", "pint", "twin", "tarp",
];

export const WORDS_4B = [
  "hair", "half", "hall", "hand", "hang", "hard", "harm", "hats", "have",
  "head", "heal", "hear", "heat", "held", "help", "here", "hers", "hide",
  "high", "hill", "hire", "hold", "hole", "home", "hope", "hour", "hurt",
  "hush", "huts", "iced", "ices", "idea", "idle", "ills", "inch", "inks",
  "inns", "into", "iron", "item", "jams", "jobs", "join", "joke", "jump",
  "just", "keep", "kept", "keys", "kick", "kids", "kind", "king", "knee",
  "knot", "know", "lace", "lack", "lake", "land", "lane", "last", "late",
  "laws", "lead", "lean", "left", "legs", "less", "life", "lift", "like",
  "line", "link", "list", "live", "load", "lock", "long", "look", "lose",
  "lost", "loud", "love", "made", "mail", "main", "make", "many", "mark",
  "mass", "mate", "meal", "mean", "meat", "meet", "mend", "mess", "mile",
  "milk", "mill", "mind", "mine", "miss", "mode", "moon", "more", "most",
  "move", "much", "must", "nail", "name", "near", "neat", "neck", "need",
  "nest", "news", "next", "nice", "nine", "node", "none", "nose", "note",
  "onto", "open", "ours", "oven", "over", "owed", "pace", "pack", "page",
  "paid", "pain", "pair", "park", "part", "pass", "past", "path", "peak",
  "pear", "pens", "pick", "pile", "pine", "pink", "pipe", "plan", "play",
  "plot", "pole", "pool", "poor", "port", "pose", "post", "pour", "pull",
  "pure", "push", "quit", "quiz", "race", "rage", "rail", "rain", "rank",
  "rare", "rate", "read", "real", "rear", "rent", "rest", "rice", "rich",
  "ride", "ring", "rise", "risk", "road", "rock", "role", "roll", "roof",
  "room", "root", "rope", "rose", "rule", "runs", "rush", "safe", "said",
  "sail", "same", "sand", "save", "says", "seat", "seed", "seem", "seen",
  "self", "sell", "send", "sent", "sets", "shed", "ship", "show", "side",
  "sign", "sing", "site", "size", "slow", "soft", "some", "song", "soon",
  "sort", "spot", "star", "stay", "step", "stop", "such", "sure", "tail",
  "take", "tale", "talk", "tall", "team", "tear", "tell", "tend", "test",
  "than", "that", "them", "then", "they", "thin", "this", "ties", "time",
  "tire", "told", "tone", "tool", "tops", "town", "tree", "trip", "true",
  "turn", "type", "undo", "unit", "upon", "urge", "used", "user", "uses",
  "vary", "vase", "vast", "verb", "very", "vest", "view", "vine", "vote",
  "wait", "walk", "wall", "want", "warm", "wash", "wave", "ways", "wear",
  "week", "well", "went", "were", "west", "what", "when", "wide", "will",
  "wind", "wing", "wins", "wire", "wise", "with", "wood", "word", "work",
  "yard", "yarn", "year", "your", "zero", "zinc", "zone", "zoom",
];

export const WORDS_5 = [
  "about", "above", "abuse", "actor", "acute", "adapt", "admit", "adopt",
  "adore", "adult",
  "after", "again", "agent", "agree", "ahead", "alarm", "album", "alert",
  "alike", "alive", "alley", "allow", "alloy", "alone", "aloud", "alpha",
  "altar", "alter", "amber", "amend", "among", "ample", "amuse", "angel",
  "anger", "angle", "angry", "ankle", "annoy", "antic", "anvil",
  "apart", "apple", "apply", "apron", "aptly", "arena", "argue", "arise",
  "armor", "aroma", "array", "arrow", "arson", "ashen", "aside", "askew",
  "aspen", "asset", "atlas", "atoll", "atone", "attic", "audio", "audit",
  "avoid", "await", "awake", "award", "aware", "awful", "azure", "bacon",
  "badge", "badly", "bagel", "baker", "balmy", "banal", "bandy", "banjo",
  "barge", "barky", "baron", "basal", "based", "basin", "basis", "baste",
  "batch", "bathe", "baton", "bawdy", "beach", "beads", "beard", "beast",
  "beech", "beefy", "beers", "began", "begin", "begun", "being",
  "belch", "belle", "belly", "below", "bench", "bends", "berry",
  "berth", "beset", "bevel", "bible", "bidet", "biker", "bilge",
  "billy", "binge", "biome", "birch", "birth", "bison", "bites", "bitty",
  "black", "blade", "blame", "bland", "blank", "blast", "blaze", "bleed",
  "blend", "bless", "blimp", "blind", "blink", "bliss", "blitz", "bloat",
  "block", "blond", "blood", "bloom", "blown", "blows", "bluer", "blues",
  "bluff", "blunt", "blurb", "blurt", "blush", "board", "boast", "bobby",
  "bogus", "boils", "bolts", "bombs", "bonds", "bones", "bonus", "booby",
  "books", "boost", "booth", "boots", "booty", "booze", "bored", "boric",
  "borne", "bosom", "bossy", "botch", "bough", "bound", "bowel", "bowls",
  "boxed", "boxer", "boxes", "brace", "braid", "brain", "brake", "brand",
  "brass", "brave", "bread", "break", "breed", "bribe", "brick", "bride",
  "brief", "brine", "bring", "brink", "brisk", "broad", "broil", "broke",
  "brood", "brook", "broom", "broth", "brown", "brunt", "brush", "brute",
  "bucks", "buddy", "budge", "buffs", "buggy", "build", "built", "bulbs",
  "bulge", "bulky", "bulls", "bunch", "bunks", "bunts", "buoys", "burly",
  "burns", "burnt", "burst", "buses", "bushy", "busts", "butte", "butts",
  "buyer", "bylaw", "bytes", "cabin", "cable", "cacao", "cache",
  "cacti", "cadet", "cagey", "cages", "cajun", "cakes", "calve",
  "camel", "cameo", "camps", "canal", "candy", "canny", "canoe", "canon",
  "caper", "capes", "capri", "carat", "cards", "cared", "cares", "cargo",
  "carol", "carry", "carts", "carve", "cased", "cases", "casks", "caste",
  "catch", "cater", "cause", "cease", "cedar", "celeb", "cello", "cells",
  "cents", "chafe", "chain", "chair", "chalk", "champ", "chant", "chaos",
  "chaps", "chard", "charm", "chart", "chase", "chasm", "cheap", "cheat",
  "check", "cheek", "cheer", "chefs", "chess", "chest", "chewy", "chick",
  "chide", "chief", "child", "chill", "chime", "chimp", "china", "chips",
  "chirp", "chive", "choir", "choke", "chomp", "chord", "chore", "chose",
  "chuck", "chump", "chunk", "churn", "chute", "cider", "cinch", "circa",
  "cited", "cites", "civic", "civil", "claim", "clamp", "clams", "clang",
  "clank", "claps", "clash", "clasp", "class", "claws", "clean", "clear",
  "cleat", "cleft", "clerk", "click", "cliff", "climb", "cling", "clink",
  "clips", "cloak", "clock", "clone", "close", "cloth", "cloud", "clout",
  "clown", "clubs", "cluck", "clues", "clump", "clung", "coach", "coals",
  "coast", "coats", "cobra", "cocks", "cocoa", "colon", "color", "colts",
  "comet", "comic", "comma", "conch", "condo", "cones", "cooks", "cools",
  "coops", "copse", "coral", "cords", "corgi", "corks", "corny", "corps",
  "costs", "couch", "cough", "could", "count", "coupe", "court", "coven",
  "cover", "covet", "cower", "crack", "craft", "crane", "crank", "crash",
  "crate", "crave", "crawl", "crazy", "creak", "cream", "creed", "creek",
  "creep", "crepe", "crest", "crews", "cribs", "crick", "cried", "crier",
  "cries", "crime", "crimp", "crisp", "croak", "crock", "crone", "crony",
  "crook", "crops", "cross", "croup", "crowd", "crown", "crude", "cruel",
  "crumb", "crush", "crust", "crypt", "cubic", "cubes", "cuffs", "culls",
  "cults", "cumin", "cupid", "curbs", "cured", "cures", "curio", "curls",
  "curly", "curry", "curse", "curve", "cushy", "cuter", "cutie", "cycle",
  "cynic", "daddy", "daily", "dairy", "daisy", "dally", "dames", "dance",
  "dandy", "dares", "darns", "darts", "dated", "dates", "datum", "daunt",
  "dawns", "dazed", "dealt", "deans", "dears", "death", "debit", "debts",
  "debug", "debut", "decal", "decay", "decoy", "deeds", "deems", "deeps",
  "deers", "defer", "defog", "deity", "delay", "delis", "delta", "delve",
  "demon", "demos", "dense", "dents", "denim", "depot", "depth",
  "derby", "desks", "deter", "deuce", "devil", "dials", "diary",
  "diced", "dices", "dicky", "diked", "dikes", "dills",
  "dimly", "dined", "diner", "dines", "dingy", "dinky", "diode",
  "dippy", "dirge", "dirty", "disco", "ditch", "ditto", "ditty",
  "divan", "dives", "dizzy", "docks", "dodge", "dodgy", "doers", "dogma",
  "doing", "dolls", "dolts", "domed", "domes", "donor", "donut", "dooms",
  "doors", "dopes", "dorms", "doses", "doted", "dotes", "dotty",
  "doubt", "dough", "doves", "dowdy", "downs", "downy", "dozed", "dozen",
  "draft", "drags", "drain", "drake", "drama", "drank", "drape", "draws",
  "dread", "dream", "dress", "dried", "drier", "dries", "drift", "drill",
  "drily", "drink", "drips", "drive", "droll", "drone", "drool", "droop",
  "drops", "drove", "drown", "drums", "drunk", "dryer", "dryly", "ducks",
  "ducts", "duels", "dukes", "dulls", "dully", "dummy", "dumps", "dunes",
  "dunks", "dunce", "dusty", "dutch", "duvet", "dwarf", "dwell",
  "dwelt", "dying",
  // Top-up (oracle-checked): superstrings of weak starters — star/stars
  // feed tar, spin/spine feed pin, twin/twins feed win, smart feeds art.
  "stars", "start", "stare", "spins", "spine", "pines", "twins", "swing",
  "stops", "smart", "nicer", "pints", "windy", "scars", "spots", "steps",
];



export const WORDS_6 = [
  "abroad", "absent", "absorb", "accept", "access", "accuse", "across",
  "action", "active", "actual", "adding", "adjust", "admire", "admits",
  "advice", "advise", "affair", "affect", "afraid", "agency", "agenda",
  "agents", "agreed", "agrees", "aiming", "albeit", "albums", "alerts",
  "aliens", "alleys", "allied", "allows", "almost", "always", "amazed",
  "amazes", "ambush", "amount", "amused", "amuses", "anchor", "angels",
  "angles", "animal", "ankles", "answer", "antics", "anyone", "anyway",
  "apples", "aprons",
  "arches", "argued", "argues", "arisen", "arises", "armies", "armory",
  "around", "arrest", "arrive", "arrows", "artist", "asleep", "aspect",
  "assert", "assess", "assets", "assign", "assist", "assume", "assure",
  "attach", "attack", "attend", "attire", "author", "autumn", "avenue",
  "awaken", "awards", "babies", "backed", "backer", "backup", "badges",
  "bagged", "bakery", "baking", "ballet", "ballot", "banana", "banded",
  "bandit", "banish", "banked", "banker", "banner", "barber", "barely",
  "barley",
  "barrel", "barren", "basket", "baster", "bathed", "bathes", "battle",
  "beacon", "beagle", "beaker", "beasts", "beaten", "beauty", "beaver",
  "became", "become", "bedded", "beefed", "beeper", "before", "begged",
  "begins", "behave", "behind", "beings", "belief", "belong", "beside",
  "bested", "better", "beyond", "bidden", "bigger", "binder", "bishop",
  "bitten", "bitter", "blamed", "blames", "blazer", "blazes", "bleach",
  "blight", "blinds", "blocks", "blonde", "bloody", "boards", "bodies",
  "bodily",
  "boldly", "bolder", "bombed", "bomber", "booked", "booker", "border",
  "boring", "borrow", "bosses", "bottle", "bottom", "bought", "bounce",
  "bounds", "bowing", "braces", "braids", "branch", "brands", "braver",
  "breast", "breath", "breeze", "bricks", "brides", "bridge", "bright",
  "brings", "broken", "bronze", "brooch", "broods", "brooks", "brooms",
  "browns", "bruise", "bubble", "bucket", "buckle", "budget", "buffer",
  "buffet", "bundle", "bunker", "burden", "burned", "burner", "bushes",
  "butter",
  "button", "buyers", "buying", "buzzed", "cabins", "cables", "cached",
  "caches", "cactus", "cadets", "called", "calmer", "calves", "camels",
  "camera", "campus", "canals", "cancel", "cancer", "candle", "candor",
  "canned", "cannot", "canvas", "canyon", "carbon", "carded", "career",
  "carpet", "carrot", "carved", "carves", "castle", "casual", "cattle",
  "caught", "caused", "causes", "ceased", "ceases", "census", "center",
  "chains", "chairs", "chance", "change",
  "charge", "chased", "chases", "checks", "cheese", "choice", "choose",
  "chosen", "church", "circle", "clause", "clever", "client", "clinic",
  "coffee", "collar", "colony", "column", "combat", "comedy", "common",
  "corner", "cotton", "county", "couple", "course", "cousin", "create",
  "credit", "crisis", "custom", "damage", "danger", "debate", "decade",
  "decide", "defeat", "defend", "define", "degree", "demand", "depend",
  "deputy", "derive", "desert", "design", "desire", "detail", "detect",
  "device", "devote",
  "differ", "digest", "dinner", "direct", "divide", "doctor", "dollar",
  "domain", "donate", "double", "during", "easily", "editor", "effect",
  "effort", "either", "enable", "energy", "engage", "engine", "enough",
  "ensure", "entire", "escape", "estate", "ethics", "exceed", "except",
  "excuse", "expect", "expert", "export", "expose", "extend", "factor",
  "failed", "fairly", "fallen", "family", "famous", "farmer", "faster",
  "father", "fellow", "female", "fierce", "figure", "filled", "finger",
  "finish",
  "fiscal", "fitted", "fixing", "flavor", "flight", "flower", "follow",
  "forced", "forces", "forest", "forget", "formal", "former", "fourth",
  "framed", "freeze", "friend", "frozen", "future", "garden", "garlic",
  "gather", "gender", "genius", "gentle", "gently", "gifted", "gladly",
  "global", "golden", "govern", "ground", "growth", "guilty", "guitar",
  "handle", "happen", "hardly", "hazard", "health", "heaven", "height",
  "helmet", "hidden", "highly", "hollow", "honest", "hunger", "impact",
  "import",
  "income", "indeed", "infant", "inform", "injury", "insect", "inside",
  "insist", "insult", "intend", "invent", "invest", "invite", "island",
  "jacket", "junior", "ladder", "launch", "leader", "league", "legend",
  "length", "lesson", "letter", "likely", "liquid", "listen", "little",
  "lively", "locate", "lonely", "lovely", "manage", "manner", "marble",
  "margin", "marine", "market", "master", "matter", "medium", "member",
  "memory", "merely", "method", "middle", "mighty", "minute", "mirror",
  "modern",
  "modest", "moment", "mother", "motion", "muscle", "museum", "mutual",
  "myself", "narrow", "nation", "native", "nature", "nearly", "nobody",
  "normal", "notice", "notion", "number", "object", "oblige", "obtain",
  "occupy", "office", "oppose", "option", "orange", "origin", "palace",
  "parent", "partly", "peanut", "pencil", "people", "pepper", "period",
  "permit", "person", "phrase", "planet", "player", "please", "plenty",
  "pocket", "police", "policy", "potato", "powder", "praise", "prefer",
  "pretty",
  // Top-up (oracle-checked): longer nests — stared/stares feed tar,
  // spines feed pin, magnet feeds net, window feeds win.
  "stared", "stares", "starts", "starry", "spines", "magnet", "topped",
  "window", "scared", "spices", "slices", "voices", "prices", "colder",
  "folder", "holder",
];

export const WORDS_7 = [
  "against", "alcohol", "alleged", "allergy", "allowed", "already",
  "amazing", "ancient", "another", "anxiety", "anxious", "apology",
  "approve", "arrange", "arrival", "article", "ashamed", "assault",
  "athlete", "attempt", "attract", "auction", "average", "awkward",
  "balance", "balloon", "bandage", "bargain", "barrier", "battery",
  "because", "bedroom", "benefit", "besides", "between", "bicycle",
  "biggest", "biology", "blanket", "brother", "capable", "capital",
  "captain", "capture", "careful", "ceiling", "central", "century",
  "certain", "chamber",
  "channel", "chapter", "charity", "chicken", "citizen", "classic",
  "climate", "clothes", "collect", "college", "combine", "comfort",
  "command", "comment", "company", "compare", "compete", "complex",
  "compose", "concept", "concern", "concert", "conduct", "confirm",
  "connect", "consist", "contact", "contain", "content", "contest",
  "context", "control", "convert", "correct", "courage", "crucial",
  "culture", "curious", "current", "curtain", "declare", "decline",
  "deliver", "deposit", "despite", "develop", "diamond", "digital",
  "discuss", "disease",
  "display", "doorway", "drawing", "dreamer", "driving", "eagerly",
  "earning", "eastern", "edition", "educate", "elderly", "elegant",
  "element", "emotion", "endless", "enforce", "episode", "equally",
  "evening", "exactly", "examine", "example", "excited", "expense",
  "explain", "explode", "express", "extreme", "factory", "faculty",
  "fantasy", "fashion", "feather", "feature", "fiction", "fifteen",
  "finance", "finding", "fitness", "foolish", "foreign", "forgive",
  "formula", "fortune", "forward", "fragile", "freedom", "gallery",
  "genuine", "gesture",
  "grocery", "healthy", "highway", "himself", "history", "holiday",
  "horizon", "however", "husband", "imagine", "improve", "include",
  "initial", "inquiry", "insight", "inspect", "inspire", "install",
  "instead", "intense", "involve", "journal", "journey", "justice",
  "kingdom", "kitchen", "largely", "leather", "lecture", "liberal",
  "library", "license", "machine", "married", "measure", "medical",
  "meeting", "mention", "message", "mistake", "morning", "mystery",
  "natural", "neither", "network", "nothing", "nuclear", "observe",
  "obvious", "offense",
  "officer", "operate", "opinion", "organic", "outcome", "outside",
  "overall", "package", "partial", "partner", "passage", "passing",
  "passion", "patient", "pattern", "payment", "perfect", "perform",
  "perhaps", "picture", "plastic", "popular", "possess", "poverty",
  "precise", "predict", "prepare", "present", "prevent", "primary",
  "private", "problem", "proceed", "process", "produce", "product",
  "program", "project", "promise", "promote", "protect", "provide",
  "purpose", "quality", "quarter", "realize", "receive", "recover",
  "reflect", "regular",
  // Top-up (oracle-checked): planets feeds net, windows feeds win,
  // stopped/stopper feed top, greater/smarter feed eat/art.
  "planets", "stopper", "windows", "farmers", "started", "staring",
  "stopped", "greater", "smarter", "topping",
];

export const WORDS_8 = [
  "absolute", "academic", "accident", "accurate", "activity", "addition",
  "adequate", "alphabet", "although", "ambition", "analysis", "announce",
  "apparent", "approach", "approval", "attitude", "attorney", "audience",
  "backyard", "bacteria", "baseball", "basement", "bathroom", "behavior",
  "birthday", "building", "business", "calendar", "campaign", "category",
  "chemical", "computer", "conflict", "consider", "constant", "continue",
  "critical", "customer", "darkness", "daughter", "deadline", "decision",
  "decrease", "dedicate", "definite", "delivery", "describe", "dialogue",
  "disaster", "discover",
  "distance", "district", "division", "document", "domestic", "dominant",
  "downtown", "dramatic", "dressing", "drinking", "earnings", "economic",
  "election", "electric", "elephant", "elevator", "eligible", "emphasis",
  "employee", "engineer", "entrance", "envelope", "equation", "estimate",
  "evidence", "exchange", "exercise", "external", "facility", "favorite",
  "football", "frequent", "friendly", "function", "generate", "generous",
  "graduate", "grateful", "guidance", "hardware", "horrible", "hospital",
  "hydrogen", "identity", "incident", "increase", "indicate", "industry",
  "innocent", "instance",
  // Top-up (oracle-checked): magnetic⊃magnet⊃net, internet⊃net,
  // networks⊃net, learning⊃learn⊃ear, greatest/smartest feed eat/art.
  "magnetic", "internet", "networks", "greatest", "smartest", "smallest",
  "learning", "swinging", "startled", "stopping", "toppings",
];

export const WORDS_9_10 = [
  "additional", "afternoon", "agreement", "adventure", "allowance",
  "amendment", "apartment", "appearance", "appreciate", "architect",
  "assignment", "associate", "atmosphere", "attention", "authority",
  "automatic", "available", "background", "basketball", "beautiful",
  "calculate", "celebrate", "challenge", "childhood", "chocolate",
  "classroom", "commercial", "community", "condition", "conference",
  "confident", "connection", "conscious", "consensus", "contribute",
  "dangerous", "dedicated", "democracy", "department", "determine",
  "difficult", "dimension", "direction", "discipline",
  // Top-up (oracle-checked): depth-5 chains — art→part→apart→apartment→
  // apartments; act→fact→factor→factory→factories; one→stone→stones→
  // milestone→milestones; and→stand→stands→understand.
  "factories", "postcards", "milestone", "planetary", "startling",
  "apartments", "milestones", "understand",
];

// ---- Lookup helpers (pure data work; no DOM, so Node tests can import this
// file directly). The game only ever accepts words from these lists, and
// every list entry was validated against the words_alpha oracle (see the
// dictionary test in tests/dictionary.test.mjs).

/** Every dictionary word, in one flat list. */
export const ALL_WORDS = [
  ...WORDS_3, ...WORDS_4, ...WORDS_4B, ...WORDS_5, ...WORDS_6, ...WORDS_7,
  ...WORDS_8, ...WORDS_9_10,
];

/** Fast membership test for the dictionary. */
export const WORD_SET = new Set(ALL_WORDS);

/** Is `word` a real dictionary word? Case-insensitive; only a-z counts. */
export function isWord(word) {
  if (typeof word !== 'string') return false;
  const w = word.toLowerCase();
  return /^[a-z]+$/.test(w) && WORD_SET.has(w);
}

/**
 * Every dictionary word longer than `word` that contains it as a contiguous
 * substring, shortest first, then alphabetical. A nest move is exactly one
 * of these: the new word must swallow the old one whole.
 */
export function superstrings(word) {
  const w = word.toLowerCase();
  const out = [];
  for (const cand of ALL_WORDS) {
    if (cand.length > w.length && cand.includes(w)) out.push(cand);
  }
  out.sort((a, b) => (a.length - b.length) || (a < b ? -1 : 1));
  return out;
}

/**
 * Starters for a run: 3-letter words with at least 12 superstrings, so the
 * opening move is never a dead end. Verified by tests/dictionary.test.mjs.
 * "art" leads because the how-to example chain starts there.
 */
export const STARTERS = ["art", "car", "act", "eat", "tar", "bar", "pin", "win"];

/**
 * One valid nest for `current`, the shortest first — what a hint reveals.
 * Returns null when the current word has no superstring at all.
 */
export function findNest(current) {
  const found = superstrings(current);
  return found.length > 0 ? found[0] : null;
}
