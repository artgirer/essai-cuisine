
import { cle } from './mesure.js';

export const TYPES = ['Épicerie', 'Frais', 'Fruits et légumes', 'Boissons', 'Surgelés', 'Entretien'];
const E = 'Épicerie'; const F = 'Frais'; const L = 'Fruits et légumes'; const B = 'Boissons'; const S = 'Surgelés'; const N = 'Entretien';
const PLAT = 'salade|gratin|plat|cuisine[ese]*|sauce|jambon|poulet|boeuf|thon|saumon|farci|soupe|veloute|puree|chips|gateau|biscuit|glace|sorbet|yaourt|dessert|bebe|sandwich|pizza|surgele';
const LISTE = [
  ['pates', 'Pâtes', E, 'kg', 'spaghettis?|spaghettini|coquillettes?|penne|fusilli|macaronis?|torti|farfalle|linguine|pipe rigate|vermicelles?|tagliatelles?|pates', `${PLAT}|fraiches?|nouilles|proteine\\w*|tortellini|ravioli|gnocchi|noel|a tartiner|brisee|feuilletee|sablee|complet\\w*|lentilles|fruits|min$|express|surimi|bolognaise|carbonara|torti a?u? ?surimi|saumons?`, 'durum-wheat-pasta|dry-pastas|spaghetti|penne|fusilli|coquillettes|macaroni|farfalle'],
  ['riz', 'Riz', E, 'kg', 'riz', `${PLAT}|au lait|galettes?|souffle|vinaigre|boisson|lait|micro ondes|express|nouilles|farine|cantonais|complet|min$|doy`, 'rices'],
  ['semoule', 'Semoule et couscous', E, 'kg', 'semoule|couscous', `${PLAT}|royal|au lait|epices?`, 'couscous|cereal-semolinas'],
  ['farine', 'Farine', E, 'kg', 'farine', 'sarrasin|mais|riz|pain|preparation|epeautre|complete|coco|pois', 'wheat-flours'],
  ['sucre', 'Sucre', E, 'kg', 'sucre', 'vanill\\w*|glace|sans|gateau|biscuit|petits? pois|roux|canne|cassonade|coco|bonbon|orge|gelifiant|confit\\w*|moins|edulcorant', 'white-sugars|granulated-sugars'],
  ['huile-olive', "Huile d'olive", E, 'L', 'huile d olive\\w*', 'thon|sardine|tomate|tartin|spray|basilic|ail', 'olive-oils'],
  ['huile-tournesol', 'Huile de tournesol', E, 'L', 'huile de tournesol|huile tournesol', 'thon|sardine|tomate|spray', 'sunflower-oils'],
  ['pulpe-tomate', 'Tomates en conserve', E, 'kg', 'pulpe de tomates?|tomates? (entieres? )?pelees?|puree de tomates?|coulis de tomates?|tomates? concassees?|passata', 'basilic|ail|cerise|double|provencale|cuisine', 'tomato-pulps|peeled-tomatoes|tomato-purees|crushed-tomatoes|tomatoes-coulis'],
  ['pois-chiches', 'Pois chiches', E, 'kg', 'pois chiches?', `${PLAT}|houmous|farine|apero|grille\\w*|secs?`, 'canned-chickpeas'],
  ['haricots-rouges', 'Haricots rouges', E, 'kg', 'haricots rouges?', `${PLAT}|chili|secs?`, 'canned-red-beans|canned-red-kidney-beans|canned-kidney-beans'],
  ['haricots-verts', 'Haricots verts en conserve', E, 'kg', 'haricots verts?', `${PLAT}|surgele\\w*|frais`, 'canned-green-beans'],
  ['mais', 'Maïs en conserve', E, 'kg', 'mais', `${PLAT}|pop|galettes?|farine|epis?|semoule|amidon|tortillas?|souffle`, 'canned-sweet-corn|canned-corn'],
  ['petits-pois', 'Petits pois en conserve', E, 'kg', 'petits? pois|pois extra fins?', `${PLAT}|surgele\\w*|casses?|frais`, 'canned-green-peas|canned-peas-and-carrots|canned-peas'],
  ['lentilles', 'Lentilles sèches', E, 'kg', 'lentilles?( vertes?| blondes?| corail)?', `${PLAT}|preparee?s?|chips|galettes?|pates|fusilli`, 'dried-lentils|green-lentils|red-lentils|coral-lentils'],
  ['lentilles-boite', 'Lentilles en boîte', E, 'kg', 'lentilles? (en boite|preparees?|cuisinees?)', 'saucisses?|salade|soupe', 'canned-lentils'],
  ['huile-colza', 'Huile de colza', E, 'L', 'huile de colza|huile colza', 'pizza|thon|sardine|tournesol|olive', 'colza-oils|rapeseed-oils'],
  ['lait-coco', 'Lait de coco', E, 'L', '(lait|creme) (de )?coco', 'yaourt|boisson|jus|dessert|riz|curry', 'coconut-milks'],
  ['soupe', 'Soupe en brique', E, 'L', 'soupes?|veloutes?', 'instantanee?|festives?|assortiment|fruix|poisson|nouilles|deshydratee?|miso|croutons', 'vegetable-soups'],
  ['tortillas-ble', 'Tortillas de blé', E, 'kg', 'tortillas? de ble|wraps? nature|tortillas? wraps?', 'poulet|jambon|chips?|mais|proteines?', 'wheat-tortillas'],
  ['compote', 'Compotes', E, 'kg', 'compotes?|puree de (fruits?|pommes?)', 'terre|bebe|mois|brasse|gourde|gourdes|tarte|dessert', 'compotes|apple-compotes'],
  ['confiture', 'Confitures', E, 'kg', 'confitures?', 'lait|yaourt|biscuit|allege\\w*|sucres? reduits?', 'jams'],
  ['miel', 'Miel', E, 'kg', 'miel', 'biscuit|moutarde|nougat|cereales?|bonbon|petales?|noix|savon|pain|vinaigre|yaourt|bougie|pops|boules?|gingembre|acacia', 'honeys'],
  ['pate-tartiner', 'Pâte à tartiner', E, 'kg', 'pate a tartiner|nutoka|nutella', 'speculoos|cacahuete\\w*|biscuit|barre|b ready', 'cocoa-and-hazelnuts-spreads'],
  ['choco-noir', 'Chocolat noir', E, 'kg', '(tablettes?( de)? )?chocolat noir', 'biscuit|noel|glace|mousse|the|cafe|barre|cereales?|amandes?|noisettes?|orange|patissier|dessert|menthe|framboise|tartelettes?|boudoirs?|oursons?', 'dark-chocolates'],
  ['choco-lait', 'Chocolat au lait', E, 'kg', '(tablettes?( de)? )?chocolat( extra fin)?( au)? lait', 'biscuit|noel|glace|mousse|barre|cereales?|amandes?|noisettes?|petit|gaufre\\w*|riz|caramel|pates?|boisson|oeufs?|oursons?|tartelettes?|raisin', 'milk-chocolates'],
  ['muesli', 'Muesli et céréales', E, 'kg', 'muesli|granola|corn ?flakes|petales? de (mais|ble)|cereales', 'barres?|yaourt|pain|melange de|bebe|boisson|galettes?', 'mueslis|corn-flakes|breakfast-cereals'],
  ['flocons', "Flocons d'avoine", E, 'kg', 'flocons? d avoine', 'biscuit|barre|puree', 'oat-flakes|rolled-oats'],
  ['cafe', 'Café moulu', E, 'kg', 'cafe( pur arabica)? moulu|cafe moulu', 'capsules?|dosettes?|soluble|grains?|chicoree', 'ground-coffees'],
  ['cafe-grain', 'Café en grains', E, 'kg', 'cafe( en)? grains?', 'capsules?|dosettes?|soluble|moulu', 'coffee-beans'],
  ['chips', 'Chips', E, 'kg', 'chips', 'crevettes?|lentilles?|legumes?|tortillas?|mais|banane|pois|sarrasin|sarrazin|torti', 'potato-crisps|crisps'],
  ['moutarde', 'Moutarde', E, 'kg', 'moutarde', 'sauce|vinaigrette|miel|chips|lapin|anciennes', 'dijon-mustards|mustards'],
  ['mayonnaise', 'Mayonnaise', E, 'kg', 'mayonnaise', 'allegee?|legere?|thon|oeufs? durs?|sans', 'mayonnaises'],
  ['ketchup', 'Ketchup', E, 'kg', 'ketchup', 'chips|sans', 'ketchup|tomato-ketchups'],
  ['pain-mie', 'Pain de mie', E, 'kg', 'pain de mie|toasts?|pain mie', 'biscottes?|foie|apero|canapes?|grille\\w*', 'sliced-breads|white-sliced-breads|wholemeal-sliced-breads'],
  ['biscottes', 'Biscottes', E, 'kg', 'biscottes?', 'bebe', 'biscottes|rusks'],
  ['amandes', 'Amandes', E, 'kg', 'amandes?', 'lait|boisson|chocolat|biscuit|puree|poudre|cookies?|croissant|pate|melange|savon|enrobe\\w*|barre|gateau|creme|douche|huile|effile\\w*|noix|nougat|cereales?', 'almonds'],

  ['sauce-tomate', 'Sauce tomate', E, 'kg', 'sauces?( a la)? (tomates?|basilic|bolognaise|provencale|napolitaine)', `boeuf|pates|spaghettis?|lasagnes?|ravioli|thon|porc|sardines?|haricots?`, 'tomato-sauces|bolognese-sauces|tomato-sauces-with-basil'],
  ['pesto', 'Pesto', E, 'kg', 'pesto', 'pates|chips|salade|pizza|gnocchi|tortellini', 'pestos|green-pestos|red-pestos'],
  ['olives', 'Olives', E, 'kg', 'olives?( vertes?| noires?)?', 'huile|tapenade|pain|chips|cake|pizza|savon|farcies?|sauce|vinaigrette|crackers?|tomate', 'green-olives|black-olives|pitted-green-olives|whole-green-olives|pitted-black-olives|whole-black-olives'],
  ['cornichons', 'Cornichons', E, 'kg', 'cornichons?', 'chips|sauce', 'pickled-gherkins|gherkins'],
  ['balsamique', 'Vinaigre balsamique', E, 'L', 'vinaigre balsamique', 'creme|chips|blanc', 'balsamic-vinegars-of-modena|balsamic-vinegars'],
  ['haricots-blancs', 'Haricots blancs', E, 'kg', 'haricots? blancs?|flageolets?', `${PLAT}|graisse|secs?|ou`, 'canned-white-common-beans|canned-common-beans|flageolets|canned-flageolet-beans'],
  ['macedoine', 'Macédoine', E, 'kg', 'macedoine', 'mayonnaise|fruits', 'vegetables-macedoines'],
  ['champi-conserve', 'Champignons en conserve', E, 'kg', 'champignons? de paris', 'frais|surgele\\w*|soupe', 'canned-mushrooms|sliced-champignon-mushrooms|canned-champignon-mushrooms'],
  ['cafe-soluble', 'Café soluble', E, 'kg', 'cafe soluble', 'cappuccino|lait|chicoree|sticks?|latte', 'instant-coffees'],
  ['capsules', 'Capsules de café', E, 'kg', 'capsules?', 'lessive|lave|chocolat|lait|cappuccino|the|vaisselle|latte|macchiato', 'nespresso-compatible-coffee-capsules|coffee-capsules'],
  ['petit-beurre', 'Petit beurre', E, 'kg', 'petits? beurres?', 'chocolat|tablettes?|lait|noir|gluten|glut|nr|pbt', 'petit-beurre'],
  ['gaufrettes', 'Gaufrettes', E, 'kg', 'gaufrettes?', 'glace|cornet', 'stuffed-wafers|plain-wafers|wafers'],
  ['cookies', 'Cookies', E, 'kg', 'cookies?', 'glace|pate|cereales?|creme|surgele\\w*|proteine\\w*|coco', 'chocolate-chip-cookies|cookies|cookies-with-chocolate'],
  ['madeleines', 'Madeleines', E, 'kg', 'madeleines?', 'chocolat|coque|fourrees?', 'plain-madeleines|madeleines'],
  ['pain-lait', 'Pains au lait et brioches', E, 'kg', 'pains? au lait|brioches?( tranchee?| tressee?)?', 'chocolat|choco|pepites|fourree?s?|perdu|burger|noel', 'milk-bread-rolls|brioches|sliced-brioches'],
  ['pain-burger', 'Pains burger', E, 'kg', '(pains?|buns?|maxi)( pour| a)? (hamburgers?|burgers?)|burger buns?', 'steak|sauce', 'hamburger-buns'],
  ['bonbons', 'Bonbons', E, 'kg', 'bonbons?|gelifies?', 'sans sucres?|gorge|chocolat|s sucre|oursons?|guimauve|mint|menthe', 'gummi-candies|candies|gummy-candies'],
  ['speculoos', 'Spéculoos', E, 'kg', 'speculoos', 'tartiner|pate|glace|chocolat|creme|dessert', 'speculoos'],
  ['cacahuetes', 'Cacahuètes', E, 'kg', 'cacahuetes?|arachides?', 'beurre|puree|chocolat|enrobe\\w*|barre|souffle|pate|wasabi|huile|cookies?|biscuits?', 'peanuts|roasted-peanuts|salted-peanuts'],
  ['beurre-cacahuete', 'Beurre de cacahuète', E, 'kg', '(beurre|puree)( de)? cacahuetes?', 'biscuit|barre|chocolat', 'peanut-butters'],
  ['pain-epices', "Pain d'épices", E, 'kg', 'pain d ?epices?', 'nonnettes?|fourre\\w*', 'gingerbread-blocks|gingerbreads'],

  ['oeufs', 'Œufs', F, 'piece', 'oeufs?', 'chocolat|paques|mayonnaise|pates|tagliatelles?|surprise|durs?|lump|caille|nouilles|biscuits?|liquide|brouilles?|neige|creme|saumon|truite|poisson|kinder|gateau', 'chicken-eggs|eggs|free-range-chicken-eggs'],
  ['lait', 'Lait', F, 'L', 'lait( uht)?( demi ecreme| entier| ecreme)?', 'chocolat|coco|amandes?|avoine|soja|riz|poudre|concentre|fromage|yaourt|chevre|brebis|corps|toilette|bebe|age|croissance|dessert|biscuit|cafe|the|boisson|pain|brioche|douche|creme|confiture|sans lactose|ribot|fermente|noisettes?|caramel|glace|fraise|vanille|mais|raisin|petit|extra fin|degustation|chocolate\\w*|digerer|concent|coeurs|fondants', 'milks|semi-skimmed-milks|whole-milks|uht-milks|skimmed-milks'],
  ['beurre', 'Beurre', F, 'kg', 'beurre( doux| demi sel| moule| gastronomique| tendre)?', 'cacahuetes?|haricots?|biscuit|petit|galettes?|croissants?|brioches?|pur|sables?|allege|leger|escargots?|ail|cacao|karite|chips|popcorn|pop|caramel|sauce|margarine|au beurre|tartin\\w*|palmiers?|feuilletee?', 'butters|unsalted-butters|salted-butters|half-salted-butters'],
  ['creme', 'Crème', F, 'L', 'creme (fraiche|entiere|liquide|epaisse|legere|fluide|uht|semi epaisse)\\w*|creme', 'dessert|glacee?|mains?|corps|visage|solaire|brulee|anglaise|marrons?|chocolat|soja|coco|avoine|vegetale|fromage|puree|noix|biscuit|champignons?|balsamique|vinaigre|douche|jour|nuit|hydratante|patissiere|caramel|cafe|the|chantilly|fouettee|savon|nettoyante|recurer|soin|vanille|yaourt|cassis|age|multi usages|oeufs|expertise|dents?|desse|cremeux', 'fresh-creams|creams|sterilized-liquid-creams|liquid-creams'],
  ['yaourt-nature', 'Yaourt nature', F, 'kg', 'yaourts?( brasse)?( au lait entier)?( a la)? (nature|grecque)|yaourts? nature|yaourts? brasses? nature', 'fruits?|vanille|soja|chevre|brebis|sucre|miel|coco|fraise|citron|boire|skyr|myrtilles?|stracciatella|aromatise\\w*|creme|sur lit', 'plain-yogurts|greek-style-yogurts'],
  ['fromage-blanc', 'Fromage blanc', F, 'kg', 'fromage (blanc|frais nature)|faisselle', 'fruits?|vanille|sucre|coulis|miel|ail|fraise|tartine\\w*|aromatise\\w*', 'plain-fromages-blancs|fromages-blancs|faisselle'],
  ['skyr', 'Skyr', F, 'kg', 'skyr', 'fruits?|vanille|sucre|boire|myrtilles?|fraise|framboise|citron|coco|mangue', 'skyrs'],
  ['rape', 'Emmental râpé', F, 'kg', '(emmental|gruyere|fromage) (francais )?rapee?|rape (emmental|fondant)', 'chips|sans|vegetal\\w*|mozzarella|parmesan|cheddar|grana|padano', 'grated-emmentals|grated-emmental|grated-cheese'],
  ['fromage-tranches', 'Fromage en tranches', F, 'kg', '(gouda|emmental|maasdam|edam|fromage)( en)? tranches?', 'fondu|burger|raclette|cumin|rape', 'xx-sans-categorie'],
  ['carottes-rapees', 'Carottes râpées', F, 'kg', 'carottes? rapees?', 'celeri', 'grated-carrots'],
  ['emmental', 'Emmental', F, 'kg', 'emmental', 'rapee?|croque|jambon|fondu|chips|biscuit|tranchettes?|quiche|des|pates|saucisse|hache|gnocchi', 'emmentaler|emmental|french-emmentals'],
  ['mozzarella', 'Mozzarella', F, 'kg', 'mozzarella', 'pizza|tomates?|sticks?|rapee?|bufflo\\w*|bufala|panini|pesto|panee?s?|ravioli|gnocchi|billes?|cerises?|pates|batonnets?|di bufala|burrata', 'mozzarella'],
  ['feta', 'Feta', F, 'kg', 'feta', 'salade|olives?|quiche|epinards?|marinee?|feuillete\\w*|tarte', 'feta'],
  ['comte', 'Comté', F, 'kg', 'comte', 'crepe|sauce|jambon|quiche|ravioli|croque|cordon|chips|gnocchi', 'comte'],
  ['camembert', 'Camembert et brie', F, 'kg', 'camembert|brie|coulommiers', 'pane|chips|brioche|brique|sandwich', 'camemberts|bries|coulommiers|camembert'],
  ['chevre', 'Chèvre', F, 'kg', '(buche|buchette|crottin)( de)?( chevre)?|fromage de chevre', 'salade|pizza|quiche|yaourt|glacee|noel|patissiere|miel|tranches?|allume\\w*|chocolat|bois|compressee?|nougat\\w*|praline|vanille|fruits', 'goat-cheeses'],
  ['fromage-tartiner', 'Fromage à tartiner', F, 'kg', 'fromage (a tartiner|frais)|cream cheese', 'nature chevre|blanc|0|legere?|ricotta|fruits', 'cream-cheeses|cheese-spreads'],
  ['houmous', 'Houmous', F, 'kg', 'houmous|hummus', 'chips|mix|assort\\w*|trio', 'hummus'],
  ['tofu', 'Tofu', F, 'kg', 'tofu', 'steak|galettes?|saucisses?|soyeux|bolognaise|nuggets', 'tofu'],
  ['pate-feuilletee', 'Pâte à tarte', F, 'kg', 'pates? (feuilletee|brisee|sablee|a pizza)s?', 'surgele\\w*|chocolat', 'pie-dough|puff-pastry|shortcrust-pastry|pizza-dough|puff-pastry-sheets'],
  ['gnocchi', 'Gnocchi', F, 'kg', 'gnocchis?', 'farci\\w*|sauce|fromage|poeler|tomate|box', 'gnocchi'],
  ['pizza-fraiche', 'Pizza fraîche', F, 'kg', 'pizza', 'pate|chips|surgele\\w*|sauce|bolognaise|jambon|chorizo|poulet|lardons|royale|reine|saumon|thon|kebab|snack|merguez|speck|biscuit|crackers?|farine|mini', 'fresh-pizzas'],

  ['guacamole', 'Guacamole', F, 'kg', 'guacamole', 'chips|mix', 'guacamole|guacamoles'],
  ['tzatziki', 'Tzatziki', F, 'kg', 'tzatziki', 'wrap|jambon', 'tzatzikis'],
  ['crepes', 'Crêpes', F, 'kg', 'crepes?', 'dentelle|jambon|chocolat|fromage|surgele\\w*|dent|farine|champignons?|roulees?|fourre\\w*', 'refrigerated-plain-crepes|plain-crepes'],
  ['raviolis-legumes', 'Raviolis et tortellinis', F, 'kg', '(tortellinis?|raviolis?)( aux?)?( ricotta| fromages?| epinards?| trois fromages| 3 fromages)', 'boeuf|jambon|boite|viande|sauce', 'tortellini-ricotta-spinach|ricotta-spinach-ravioli|cheese-ravioli|tortellini-with-cheese'],

  ['eau-plate', 'Eau plate', B, 'L', 'eau (minerale naturelle|de source|minerale)( plate)?', 'gaz\\w*|petillante|aromatise\\w*|citron|fraise|javel|coco|toilette|parfum\\w*|gout', 'natural-mineral-waters|spring-waters'],
  ['eau-gazeuse', 'Eau gazeuse', B, 'L', 'eau( minerale)?( naturelle)?( naturellement)? (gazeuse|petillante|gazeifiee)', 'aromatise\\w*|citron|fraise|agrumes?|gout|menthe|peche', 'carbonated-waters|carbonated-natural-mineral-waters'],
  ['jus-orange', "Jus d'orange", B, 'L', '(pur )?jus d oranges?', 'carotte|mangue|boisson|nectar|sanguine|clementine', 'orange-juices|squeezed-orange-juices'],
  ['jus-pomme', 'Jus de pomme', B, 'L', '(pur )?jus de pommes?', 'poire|kiwi|cassis|framboise|mangue|boisson|cidre|raisin|gingembre', 'apple-juices'],
  ['jus-multi', 'Jus multifruits', B, 'L', '(pur )?jus (de )?multi ?fruits?', 'boisson|nectar', 'multifruit-juices'],
  ['jus-ananas', "Jus d'ananas", B, 'L', '(pur )?jus d ananas', 'mangue|coco', 'pineapple-juices-from-concentrate|squeezed-pineapple-juices|pineapple-juices'],
  ['jus-pamplemousse', 'Jus de pamplemousse', B, 'L', '(pur )?jus( de)? pamplemousse( rose)?|pamplemousse', 'boisson|sirop', 'pink-grapefruit-juices|grapefruit-juices|Pure-grapefruit-juice'],
  ['jus-raisin', 'Jus de raisin', B, 'L', '(pur )?jus de raisins?', 'petillant|pomme', 'grape-juices'],
  ['jus-tomate', 'Jus de tomate', B, 'L', '(pur )?jus de tomates?', '', 'tomato-juices'],
  ['the-glace', 'Thé glacé', B, 'L', 'the glace\\w*|boisson( au)? the|ice ?tea', 'sirop|baton|the vert infuse', 'iced-teas|iced-teas-with-mango-flavor|peach-flavored-iced-teas'],
  ['cola', 'Cola', B, 'L', 'cola|coca', 'bonbon|sirop|cherry', 'colas'],
  ['limonade', 'Limonade', B, 'L', 'limonade', 'bonbon|sirop|fraise', 'lemonade|lemonades'],
  ['sirop', 'Sirops', B, 'L', 'sirops?( bi fruits| de \\w+| aux deux fruits)?', 'erable|agave|toux|gorge|fruits au sirop|ananas au|peches? au|poires? au', 'syrups|flavoured-syrups'],
  ['lait-avoine', "Boisson à l'avoine", B, 'L', '(boisson|lait)( vegetale?)?( a l| d)? ?avoine|avoine', 'flocons?|biscuit|creme|son|cuisine|dessert|cereales|barre|porridge|douche|yaourt|pain', 'oat-based-drinks|oat-milks'],
  ['lait-amande', "Boisson à l'amande", B, 'L', '(boisson|lait)( vegetale?)?( a l| d| aux)? ?amandes?', 'douche|chocolat|creme|riz', 'almond-based-drinks|almond-milks'],
  ['lait-soja', 'Boisson au soja', B, 'L', '(boisson|lait)( vegetale?)?( au| de)? ?soja', 'chocolat|creme|dessert|vanille|riz', 'soy-based-drinks|soy-milks'],
  ['the', 'Thé et infusions', B, 'kg', 'the (vert|noir|earl)\\w*|infusion', 'glace|boisson|peche glace|biscuit|glacee', 'green-teas|black-teas|herbal-teas'],

  ['s-frites', 'Frites', S, 'kg', 'frites?', 'moules|huile|sauce|poisson|sel|patates douces|fraiches', 'frozen-french-fries|frozen-fries|french-fries|frozen-potato-fries'],
  ['s-legumes', 'Légumes surgelés', S, 'kg', 'epinards?|haricots verts?|petits? pois|brocolis?|poelee|choux? fleurs?|courgettes?|legumes', 'poulet|boeuf|creme|riz|galettes?|gratin|soupe|panes?|veloute|tarte|lasagnes?|gnocchis?|minis?|gratins|palets?|perigourdine|comtoise|pdt', 'frozen-vegetables|frozen-spinachs|frozen-green-beans'],
  ['s-fruits', 'Fruits surgelés', S, 'kg', 'framboises?|fruits rouges|myrtilles?|mangue|cerises?|fraises?', 'glace|sorbet|tarte|coulis|cheesecake|macarons?|cone|batonnets?|buche|entremet|vacherin|charlotte|crumble|clafoutis|cones?|conf|pomme|vanille', 'frozen-fruits|frozen-raspberries|frozen-berries'],
  ['s-glace', 'Glaces', S, 'kg', 'glace|creme glacee|sorbet|cones?', 'the|cafe|eau|pain|sucre|buche|marrons|a l eau|pops|glacons|mochis?', 'ice-creams|sorbets|ice-creams-and-sorbets'],
  ['s-pizza', 'Pizza surgelée', S, 'kg', 'pizza', 'jambon|chorizo|poulet|lardons|royale|reine|saumon|thon|kebab|bolognaise|pate|mini|boeuf|merguez|bacon', 'frozen-pizzas'],

  ['vaisselle', 'Liquide vaisselle', N, 'L', 'liquide vaisselle', 'lave|machine|rincage', 'dishwashing-liquids'],
  ['lessive', 'Lessive liquide', N, 'L', 'lessive( liquide)?', 'dose|capsules?|poudre|cristaux|tablettes?|lingettes?', 'liquid-laundry-detergents|laundry-detergents'],
  ['adoucissant', 'Adoucissant', N, 'L', 'adoucissant', 'eau|dose|perles', 'fabric-softeners'],
  ['javel', 'Eau de Javel', N, 'L', '(eau de )?javel', 'pastilles?|gel|sans|spray|lingettes?', 'bleach|bleaches'],
  ['vinaigre-menage', 'Vinaigre ménager', N, 'L', 'vinaigre (blanc|menager|d alcool)', 'cornichons?|spray|gel', 'white-vinegars|cleaning-vinegars'],

  ...[['pommes', 'Pommes', 'pommes?', 'terre|jus|compote|puree|chausson|tarte|cidre|sachet cuit', 'apples'], ['bananes', 'Bananes', 'bananes?', 'chips|sechees?', 'bananas'], ['oranges', 'Oranges', 'oranges?', 'jus|sanguine confite|soda', 'oranges'],
    ['clementines', 'Clémentines', 'clementines?|mandarines?', 'jus', 'clementines|mandarin-oranges|tangerines'], ['citrons', 'Citrons', 'citrons?( jaunes?)?', 'jus|verts?|sirop|tarte', 'lemons'], ['poires', 'Poires', 'poires?', 'jus|sirop|compote', 'pears'],
    ['raisin', 'Raisin', 'raisins?', 'secs?|jus', 'grapes'], ['kiwis', 'Kiwis', 'kiwis?', 'jus', 'kiwis'], ['avocats', 'Avocats', 'avocats?', 'huile|guacamole', 'avocados'], ['tomates', 'Tomates', 'tomates?( rondes?| grappes?| cerises?)?', 'sauce|pulpe|pelees?|puree|coulis|sechees?|concentre|jus|ketchup|farcies?|soupe', 'tomatoes'],
    ['carottes', 'Carottes', 'carottes?', 'rapees?|jus|petits? pois|pois|puree|surgele\\w*', 'carrots'], ['pdt', 'Pommes de terre', 'pommes? de terre', 'puree|cuites?|vapeur|chips|sautees?|surgele\\w*|frites?|dauphines?|gratin', 'potatoes'], ['oignons', 'Oignons', 'oignons?( jaunes?| rouges?)?', 'frits?|soupe|confits?|chips|vinaigre|surgele\\w*', 'onions|yellow-onions|red-onions'],
    ['courgettes', 'Courgettes', 'courgettes?', 'surgele\\w*|farcies?|soupe|veloute', 'zucchini|courgettes'], ['poireaux', 'Poireaux', 'poireaux?', 'surgele\\w*|tarte|soupe|quiche', 'leeks'], ['poivrons', 'Poivrons', 'poivrons?', 'grilles?|marines?|surgele\\w*', 'bell-peppers|red-bell-peppers|peppers'], ['champignons', 'Champignons', 'champignons?( de paris| blancs?| bruns?)?', 'eminces|soupe|sauce|creme|sechees?|conserve|pizza', 'mushrooms|button-mushrooms'],
    ['brocoli', 'Brocoli', 'brocolis?', 'surgele\\w*|soupe', 'broccoli'], ['concombre-kg', 'Endives', 'endives?', 'jambon|gratin', 'endives'], ['patate-douce', 'Patates douces', 'patates? douces?', 'frites?|puree|chips|surgele\\w*', 'sweet-potatoes'],
  ].map(([id, nom, oui, non, tags]) => [id, nom, L, 'kg', oui, non, tags]),
];
const mots = (r) => r && new RegExp(`(?:^|\\s)(?:${r})(?=\\s|$)`);
export const FAMILLES = LISTE.map(([id, nom, type, unite, oui, non, tags]) => ({ id, nom, type, unite, oui: mots(oui), non: mots(non) || /(?!)/, debut: new RegExp(`^(?:${oui})(?=\\s|$)`), tags: new Set(tags.split('|').map((t) => `en:${t}`)) }));
const PAR_ID = new Map(FAMILLES.map((f) => [f.id, f]));
export const famille = (id) => PAR_ID.get(id) ?? null;
const ABREGE = [[/^(?:\d+ ?)?(?:x ?)?(?=[a-z])/, ''], [/\b\d+ ?x ?\d+ ?(?:g|gr|kg|cl|ml|l)?\b|\b\d+(?: \d+)? ?(?:g|gr|kg|cl|ml|l|tr|st|caps?)\b/g, ' '], [/\b(?:mpx|mpg|mpgpg|mpm|crf|class(?:ic)?|cla|ext(?:ra)?|simpl|monoprix|carrefour|casino|co|bk|bp|brk|bqt?|pet|lp|ls|pv)\b/g, ' '],
  [/\b(?:lt|bois lt)\b/g, 'lait'], [/\b1 2 ecr\w*/g, 'demi ecreme'], [/\b1 2 ec\b/g, 'demi ecreme'], [/\bbeur\b/g, 'beurre'], [/\bpdt\b/g, 'pommes de terre'], [/\bcfe\b/g, 'cafe'], [/\bsce\b/g, 'sauce'], [/\bbois\b/g, 'boisson'], [/\bpj\b|\bp jus\b/g, 'pur jus'], [/\bhar\b/g, 'haricots'],
  [/\blentil\w*/g, 'lentilles'], [/\btomat\b/g, 'tomate'], [/\bbolognais\b/g, 'bolognaise'], [/\bchoco?\b/g, 'chocolat'], [/\bconfit\b(?= (?:fraise|abricot|framb|oran|cerise))/g, 'confiture'], [/\bspag\w*/g, 'spaghetti'], [/\bcoquil\w*/g, 'coquillettes'], [/\bmozza\b/g, 'mozzarella'], [/\bcamemb\w*/g, 'camembert'], [/\bnat\b/g, 'nature']];
export const enClair = (nom) => ABREGE.reduce((t, [de, a]) => t.replace(de, a), cle(nom ?? '')).replace(/\s+/g, ' ').trim();
export const estLuxe = (nom) => /(?:^|\s)(?:mpg|mpgpg|gourmet|mgourmet|gourmet finest\w*|rdf|reflets de france|refl|truffes?)(?=\s|$)/.test(cle(nom ?? ''));

export const estBio = (nom) => /(?:^|\s)(?:bio|mbi|mbio|biologiques?|ab)(?=\s|$)/.test(cle(nom));
export function classer({ nom, ou = null, tags = null }) {
  const n = enClair(nom);
  if (tags?.length) {
    const gele = tags.includes('en:frozen-foods');
    const t = FAMILLES.filter((f) => (f.type === S) === gele && f.type !== L && tags.some((x) => f.tags.has(x)) && !f.non.test(n));
    if (t.length) return t.length === 1 ? t[0].id : t.find((f) => f.oui.test(n))?.id ?? null;
    ou ??= gele ? S : null;
  }
  if (!n) return null;
  const l = FAMILLES.filter((f) => (ou ? f.type === ou : f.type !== S && f.type !== L) && f.oui.test(n) && !f.non.test(n));
  return (l.find((f) => f.debut.test(n)) ?? (ou ? l[0] : null))?.id ?? null;
}
