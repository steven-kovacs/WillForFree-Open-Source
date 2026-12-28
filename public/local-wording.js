import {currentLanguage, display} from "./locale.js";

// These local checks flag wording that cannot be safely used as a name or an outright keepsake.
const phrases = {
  "relationship": [
    "my sister",
    "my brother",
    "my spouse",
    "my child",
    "my daughter",
    "my son",
    "my mother",
    "my father",
    "my wife",
    "my husband",
    "my partner",
    "my friend"
  ],
  "uncertain": ["not sure", "I don't know", "undecided"],
  "unnamed": ["nobody", "myself"],
  "condition": [
    "if",
    "unless",
    "only if",
    "provided that",
    "on condition that",
    "after graduation",
    "when they graduate",
    "instead",
    "must",
    "until",
    "equally"
  ],
  "trust": ["in trust"],
  "representative": ["on behalf of"],
  "land": ["land"],
  "unsure": [], // Additional complete responses that cannot identify a person.
  "ineligible": [
    "house",
    "apartment",
    "business",
    "business vehicle",
    "company",
    "shares",
    "stocks",
    "securities",
    "bank account",
    "cryptocurrency",
    "insurance",
    "pension"
  ],
  "animal": ["dog", "cat", "pet", "horse"],
  "asset": [], // Match complete descriptions so a reference to an asset can still describe a keepsake.
  "ownership": [
    "leased",
    "rented",
    "financed",
    "mortgaged",
    "jointly owned",
    "co-owned",
    "on loan",
    "belongs to my company",
    "not mine"
  ],
  "pressure": [
    "I am being forced",
    "someone is forcing me",
    "I am under pressure",
    "I am not deciding freely",
    "I am being coerced"
  ]
};
const variants = {
  "cs": {
    "unsure": [
      "naše sestra", "náš bratr", "já sama", "nejsem si jistá", "moje manželka", "moje přítelkyně",
      "moje kamarádka", "můj kamarád", "můj muž", "moje žena", "můj životní partner", "moje životní partnerka",
      "můj druh", "moje družka", "můj životní druh", "moje životní družka", "já osobně", "já sám",
      "sebe sama", "sebe samého", "ještě jsem se nerozhodl", "ještě jsem se nerozhodla", "nerozhodl jsem se", "nerozhodla jsem se",
      "nevím ještě", "nejsem si tím jistý", "nejsem si tím jistá", "tím si nejsem jistý", "tím si nejsem jistá", "mou manželku",
      "mého syna", "zatím nevím", "nevím koho", "nemám vybráno", "ještě nemám vybráno", "ještě jsem nikoho nevybrala",
      "ještě jsem nikoho nevybral", "mému dítěti", "svému dítěti", "mému synovi", "svému synovi", "mé dceři",
      "své dceři", "mé matce", "ještě váhám", "stále váhám", "pořád se rozhoduji", "pořád se rozhoduju",
      "doposud jsem nikoho nevybrala", "doteď jsem nikoho nevybral"
    ],
    "ownership": [
      "zastavený za půjčku", "zastavená za půjčku", "zastavený za úvěr",
      "zastavený jako záruka za úvěr", "zastavená jako záruka za úvěr", "je v zástavě za půjčku", "je v zástavě za úvěr", "ve vlastnictví mé firmy",
      "v našem společném vlastnictví", "ve společném vlastnictví", "v našem spoluvlastnictví",
      "pronajatý", "pronajatá", "pronajaté", "pronajatou", "vypůjčený", "vypůjčená",
      "vypůjčené", "vypůjčenou", "vypůjčeného", "financovaný", "financovaná", "financované", "financovanou", "financovaného",
      "financovaným", "financovaných", "financovanými", "na půjčku", "na splátky", "na leasing", "zatížený hypotékou",
      "zatížená hypotékou", "mi nepatří", "není moje", "není můj", "není v mém vlastnictví", "ve vlastnictví někoho jiného",
      "půjčený", "půjčená", "zapůjčený", "zapůjčená", "převzatý na půjčku", "který vlastníme společně",
      "kterou vlastníme společně", "vlastníme společně", "máme společně", "splácím ho", "stále ho splácím", "ještě ho splácím",
      "který si pronajímám", "kterou si pronajímám", "které si pronajímám", "který pronajímáme", "spoluvlastním", "spoluvlastníme",
      "ve spoluvlastnictví", "na úvěr", "ještě splácím", "společně vlastněný", "společně vlastněná", "společně vlastněné",
      "společně vlastněnou", "společně vlastněného", "patří mně a", "patří mi a", "nám patří společně", "je v majetku",
      "zapůjčenou", "zapůjčeného", "zapůjčenému", "půjčila mi", "půjčil mi"
    ],
    "pressure": ["jsem nucena", "jsem donucena"],
    "ineligible": [
      "služební dodávka zaměstnavatele", "dodávka mého zaměstnavatele", "dodávka mojí firmy", "dodávka mé firmy", "auto mého zaměstnavatele", "penzijním účtu", "penzijní účet", "důchodový účet",
      "řadový dům", "rodinný dům", "rekreační chata", "zemědělská parcela", "moje živnost",
      "digitální měny", "digitální měnu", "digitálních měn", "digitální peněženka", "peněženka s kryptoměnou",
      "spořicím účtu", "spořicího účtu", "spořicímu účtu", "spořícím účtu", "spořícího účtu", "běžném účtu", "bankovním účtu", "bankovního účtu", "zůstatek na účtu",
      "portfolio kryptoměn", "kryptoměnové portfolio", "kryptoměn", "kryptoměnách", "kryptoaktiv",
      "listina o vlastnictví", "listinu o vlastnictví", "list vlastnictví", "výpis z katastru nemovitostí",
      "penzijní úspory", "úspory na stáří", "spoření na důchod",
      "prostředky uložené na mém účtu", "prostředky na mém účtu", "prostředky na běžném účtu", "prostředky na spořicím účtu",
      "obchodní podíl", "obchodní podíly", "firemní vozidlo", "běžný účet", "spořicí účet", "balík akcií",
      "majetkový podíl", "podíl ve společnosti", "kryptoaktiva", "kryptoměny", "bitcoiny", "investiční účet",
      "pozemek", "lesní pozemek", "dluhopisy", "nemovitost", "kryptoměna", "ether",
      "etherea", "ethereum", "penzijní účet", "penzijní spoření", "doplňkové penzijní spoření", "soukromá společnost",
      "soukromou společnost", "společnost s ručením omezeným", "akciová společnost", "firemní podíl", "podíl ve firmě", "nárok z pojištění",
      "pojistná smlouva", "pojistnou smlouvu", "důchodový fond", "penzijní fond", "bytová jednotka", "garsonka",
      "garsonku", "termínovaný vklad", "termínované vklady", "životní pojistka", "životní pojistky", "životní pojistku",
      "životní pojistce", "plnění z pojistky", "plnění z mé pojistky", "peníze z mé pojistky", "peníze z pojistky", "živnost",
      "živnostenské oprávnění", "rodinnou firmu", "rodinná firma", "rodinný podnik", "obchodní závod"
    ],
    "condition": [
      "po ukončení střední školy", "po dokončení střední školy",
      "dostuduje", "dostudují", "dokončí studium", "až odpromuje", "do svěřenského fondu", "ve svěřenském fondu",
      "jako svěřenský majetek", "ve svěřenské správě", "jménem jiné osoby", "na účet třetí osoby", "jednající za", "v zastoupení",
      "až získá diplom", "po promoci", "po dokončení studia", "po maturitě", "po státnicích", "po absolutoriu"
    ],
    "animal": [
      "koťátko", "koťátka", "koťátkem",
      "fenka", "fena", "štěně", "kočička", "kocour", "domácí mazlíček",
      "pejska", "pejsek", "psa", "fenku", "kotě", "kočku",
      "morče", "králík", "králíka", "křeček", "křečka", "andulka",
      "andulku", "papoušek", "papouška", "bytová kočka", "kočky", "psi",
      "králíci", "králíky", "papoušci", "papoušky", "domácí zvířata", "klisna",
      "klisny", "hřebec", "hřebci", "hříbě", "hříbata", "poník", "poníka", "poníci", "poníky"
    ]
  },
  "da": {
    "unsure": [
      "vores søster", "vor søster", "vores bror", "vor bror", "min veninde", "min hustru",
      "min ægtemand", "min samlever", "min kone", "min ægtefælle", "min sambo", "min husbond",
      "jeg selv", "mig personligt", "jeg har ikke besluttet mig", "jeg har ikke besluttet mig endnu", "endnu ikke besluttet", "jeg er ikke sikker",
      "det er jeg ikke sikker på", "jeg er lidt usikker", "jeg er stadig i tvivl", "jeg ved det ikke med sikkerhed", "min lillebror", "jeg har ikke valgt endnu",
      "jeg har endnu ikke valgt", "jeg tøver stadig", "jeg har endnu ikke besluttet mig", "jeg ved ikke hvem endnu", "min svigerdatter", "min svigersøn"
    ],
    "ownership": [
      "i fælleseje",
      "har lånt mig", "som er lånt af", "udlånt til mig fra",
      "pantsat for et lån", "stillet til sikkerhed for et lån", "stillet som sikkerhed for lånet", "tilhører min virksomhed",
      "den lånte", "det lånte", "lånte kamera", "lånte bil", "udlånte", "lejede kamera",
      "firmaet ejer", "virksomheden ejer", "mit firma ejer", "min virksomhed ejer",
      "lejet", "lejede", "leasede", "til leje", "ikke tilhører mig", "ikke er min", "ikke er mit",
      "tilhører en anden", "ejes af en anden", "som jeg har lånt", "lånt af", "på udlån til mig", "til låns",
      "vi ejer i fællesskab", "som vi ejer sammen", "som vi ejer i fællesskab", "jeg har købt på afbetaling", "der stadig betales af på", "jeg lejer",
      "vi lejer", "jeg ejer sammen", "vi ejer sammen", "jeg betaler af på", "vi betaler af på", "ejet i fællesskab"
    ],
    "ineligible": [
      "aktie", "aktien", "aktierne",
      "indboforsikring", "indboforsikringen", "forsikringspenge", "forsikringspengene", "forsikringsudbetaling",
      "min virksomheds varevogn", "min virksomheds bil", "min virksomheds køretøj", "ejes af mit firma", "ejes af min virksomhed", "parcelhus", "parcelhuset",
      "min arbejdsgivers varevogn", "min arbejdsgivers bil", "arbejdsgiverens varevogn", "pensionskonto", "pensionskontoen",
      "rækkehus", "sommerbolig", "fritidsejendom", "beboelsesejendom", "min landbrugsjord", "firmabilen", "firmabil",
      "enkeltmandsvirksomhed", "enkeltmandsvirksomheden", "enkeltmandsfirma", "enkeltmandsfirmaet",
      "lejligheden", "ejerlejligheden", "rækkehuset", "parcelhuset",
      "pensionsopsparing", "pensionsopsparingen",
      "ejerandel", "ejerandele", "virksomhedens bil", "lønkonto", "betalingskonto", "opsparingskonto",
      "aktiepost", "aktiebeholdning", "kryptoaktiver", "bitcoins", "kryptovalutaer", "investeringskonto",
      "ejendom", "fritidsgrund", "grundstykket", "ethereum", "arbejdsmarkedspension", "arbejdsmarkedspensionen",
      "arbejdsgiverpension", "pensionsopsparing", "anpartsselskab", "anpartsselskabet", "aktieselskab", "aktieselskabet",
      "andel i selskabet", "selskabsandel", "virksomheden min", "pensionsfond", "forsikringspolice", "livsforsikringspolice",
      "andelsbolig", "ejerlejlighed", "ejerlejligheden", "feriebolig", "bankindestående", "indestående i banken", "konto i banken", "konti i banken", "bankkonto", "bankkontoen", "bankkonti",
      "indestående på min konto", "firmaets varebil", "firmaets varevogn", "virksomhedens varebil", "virksomhedens lastbil", "varevogn fra firmaet",
      "varebil fra firmaet", "firmavarevogn", "erhvervskøretøjet", "erhvervskøretøjer", "erhvervskøretøjerne"
    ],
    "asset": [
      "huset", "husene", "mit hus", "huset mit", "hele huset", "lejligheden",
      "lejlighederne", "grunden", "ejendommen", "bankkontoen", "kontoen", "opsparingskonto",
      "pensionen", "forsikringen", "livsforsikring", "livsforsikringen", "min livsforsikring", "hunden",
      "katten", "hesten", "kæledyret", "selskabet"
    ],
    "condition": [
      "efter studentereksamen", "efter gymnasiet",
      "efter eksamen",
      "frem for det lovede beløb", "i stedet for det lovede beløb", "i stedet for pengene", "som erstatning for",
      "dimitterer", "efter sin eksamen", "efter bestået eksamen", "færdig med studiet", "færdig med sin uddannelse", "består sin eksamen",
      "til en trustfond", "i en trustfond", "til en trust", "som trustformue", "på vegne af", "for en andens regning",
      "som repræsentant for", "som fuldmægtig for", "når hun får sit eksamensbevis", "efter endt uddannelse", "efter hendes eksamen", "efter hans eksamen",
      "efter deres eksamen", "efter afsluttet uddannelse"
    ],
    "animal": [
      "killing", "killingen", "killinger", "kattekilling", "kattekillingen",
      "tæve", "hanhund", "hundehvalp", "hunkat", "hankat", "kæledyr",
      "hunden", "katten", "hvalpen", "tæven", "killingen", "kanin",
      "kaninen", "marsvin", "hamster", "hamsteren", "undulat", "undulaten",
      "papegøje", "inde-kat", "indekat", "kaniner", "kaninerne", "katte",
      "hundene", "hunde", "kæledyrene", "hoppe", "hoppen", "hingst",
      "hingsten", "ponyer", "heste", "hestene"
    ]
  },
  "et": {
    "unsure": [
      "meie õde", "me õde", "meie vend", "me vend", "mu abikaasa", "minu elukaaslane",
      "mu naine", "mu mees", "ma ise", "mina ise", "iseendale", "ma pole veel otsustanud",
      "ma ei ole veel otsustanud", "ma ei tea veel", "ei ole otsustanud", "ma ei ole selles kindel", "ma pole selles kindel", "mul pole kindlat vastust",
      "ma kahtlen veel", "oma abikaasale", "oma elukaaslasele", "ma pole veel kedagi valinud", "ma ei ole veel kedagi valinud", "ma ei tea veel keda",
      "ma ei ole veel kindlalt otsustanud", "oma lapsele", "oma pojale", "oma tütrele", "oma vanemale"
    ],
    "ownership": [
      "mulle laenas", "mulle välja laenati", "mis on mulle laenatud",
      "tööandjale kuuluv", "ettevõttele kuuluv", "minu firmale kuuluv", "laenu tagatiseks panditud", "laenu tagatiseks antud", "laenu tagatiseks olev",
      "liisinguauto", "liisinguautot", "liisingus auto", "liisinguga auto", "liisinguautod",
      "rendile võetud", "üürile võetud", "liisingusse võetud",
      "renditud", "üüritud", "laenatud", "hüpoteek", "hüpoteegiga", "ei kuulu mulle",
      "ei kuulu minule", "ei ole minu oma", "kuulub kellelegi teisele", "laenuks saadud", "laenuks võetud", "laenule võetud",
      "mulle laenatud", "rentimiseks võetud", "meile ühiselt kuuluv", "mis meile ühiselt kuulub", "mida me koos omame", "mille eest ma ikka veel maksan",
      "järelmaksuga ostetud", "mida ma rendin", "mida me rendime", "mida ma üürin", "mida me üürime", "ühisomandis",
      "kaasomandis", "mille eest ma veel maksan", "mille eest me veel maksame", "veel tasumata"
    ],
    "condition": [
      "pärast gümnaasiumi lõpetamist",
      "tingimusel, et", "usaldusfondis", "usaldusfondi", "usaldusvarana", "ees ja nimel", "nimel tegutsev",
      "teise isiku eest", "teise isiku arvel", "volitatud esindajana", "pärast tema lõpetamist", "kui ta lõpetab ülikooli", "pärast õpingute lõpetamist",
      "pärast tema kooli lõpetamist", "pärast kooli lõpetamist", "pärast tema õpingute lõppu", "pärast ülikooli lõpetamist"
    ],
    "ineligible": [
      "aktsia", "aktsiaid", "väärtpaber",
      "tööandja kaubik", "tööandja sõiduk", "tööandja auto", "pensionikontol", "pensionikonto", "pensionikontolt",
      "suvila", "suvilat", "elumaja", "elumajaosa", "ridaelamu", "elamukrunt", "osaühingu osalus",
      "kindlustusleping", "kindlustuslepingu", "kindlustuslepingud", "elukindlustusleping", "elukindlustuslepingu",
      "elukindlustuse", "elukindlustuse väljamakse", "elukindlustushüvitis", "elukindlustushüvitise",
      "pensionisäästud", "pensionisääst", "pensionikogumine", "ettevõtte kaubik", "firma kaubik",
      "ärisõiduk", "äri sõiduk", "ettevõtte auto", "firmaauto", "osaühingu osad", "osaühingu osa",
      "osalus ettevõttes", "arvelduskonto", "hoiukonto", "säästukonto", "aktsiapakk", "aktsiapakett",
      "osalus äriühingus", "osalused äriühingus", "krüptovara", "krüptovarad", "krüptovaluutad", "investeerimiskonto",
      "maatükk", "maatükki", "metsamaa", "kinnistu", "kinnisvara", "ethereum",
      "eeter", "pensionikonto", "pensionikontod", "pensionifondi osakud", "osaühing", "osaühingu",
      "osaühingut", "osaühingud", "aktsiaselts", "aktsiaseltsi", "aktsiaseltsid", "ettevõtte osalus",
      "osaühingu osakud", "pangahoius", "pangakontol", "kindlustuspoliis", "elukindlustuspoliis", "kindlustushüvitis",
      "kolmanda samba pension", "garaažiboks", "stuudiokorter", "puhkemaja"
    ],
    "asset": ["elukindlustus", "minu elukindlustus", "mu elukindlustus", "elukindlustusleping"],
    "animal": [
      "taksikoer", "taksikoera", "taksikoerale", "taksikoerad", "taksikoerte",
      "lambakoer", "lambakoera", "saksa lambakoer", "belgia lambakoer",
      "emane koer", "isane koer", "koerakutsikas", "kassipoeg", "lemmikloom", "koduloom",
      "koera", "kiisu", "kassi", "koerakutsika", "kassipoja", "lemmiklooma",
      "jänes", "küülik", "hamster", "merisiga", "viirpapagoi", "papagoi",
      "toakass", "lemmikloomad", "lemmikloomade", "lemmikloomast", "lemmikloomadest", "koerad",
      "kassid", "kutsikad", "kassipojad", "koerakutsikad", "küülikud", "küülikuid",
      "viirpapagoid", "hamstrid", "papagoid", "koduloomad", "hobused", "hobuseid",
      "mära", "märad", "täkku"
    ]
  },
  "fi": {
    "unsure": [
      "meidän siskomme", "siskomme", "meidän sisaremme", "sisaremme", "veljemme", "meidän veljemme",
      "oma puolisoni", "minun vaimoni", "minun avomieheni", "minun aviopuolisoni", "minä itse", "minulle itselleni",
      "itselleni", "en ole vielä päättänyt", "en ole päättänyt", "en ole päättänyt vielä", "en tiedä vielä", "ei kenellekään",
      "en osaa sanoa", "en tiedä varmasti", "olen vielä epävarma", "en ole siitä varma", "avopuolisoni", "avopuolisoani",
      "puolisoani", "tyttärelleni", "aviovaimolleni", "lapselleni", "en ole vielä valinnut ketään", "en ole vielä valinnut",
      "en vielä tiedä kenet", "en ole päättänyt kenelle", "pojalleni", "vävyni", "miniäni", "en nimeä ketään",
      "en aio nimetä ketään", "en halua nimetä ketään", "ei ketään", "ei kukaan", "en vielä nimeä ketään"
    ],
    "ownership": [
      "museo lainasi minulle", "lainasi minulle", "minulle lainattu", "lainassa museolta",
      "lainan vakuutena", "lainojen vakuutena", "lainan panttina",
      "lainan vakuudeksi pantattu", "lainani vakuutena", "vakuutena lainalle", "pantattu lainan vakuudeksi", "työnantajani omistama",
      "meidän yhteinen", "yhdessä omistamamme",
      "vuokrattu", "vuokratun", "lainassa", "lainattu", "ei kuulu minulle", "ei ole minun",
      "en omista sitä", "on toisen oma", "vuokralle otettu", "vuokralle otetun", "vuokralla", "leasingilla",
      "lainassa oleva", "lainaksi otettu", "lainaksi saatu", "minulle lainattu", "lainassa minulla", "jonka omistamme yhdessä",
      "jonka omistan yhdessä", "jonka omistan sisareni kanssa", "osamaksulla ostettu", "jota vielä maksan", "vuokraamani", "vuokraamamme",
      "vuokraamansa", "lainaamani", "lainaamamme", "lainaamansa", "lainaksi saamani", "vuokralle ottamani",
      "yhdessä omistamamme", "osamaksulla ostamani", "osamaksulla ostamamme"
    ],
    "condition": [
      "lukion päätyttyä", "lukion päättymisen jälkeen",
      "edellyttäen, että", "valmistun", "valmistut", "valmistuu", "valmistumme", "valmistutte",
      "valmistuttuaan", "kun hän täyttää", "kun he täyttävät", "heti valmistumisen jälkeen", "trustirahastoon", "trustirahastossa",
      "trustiin", "trustivarallisuutena", "toisen lukuun", "valtuutettuna", "toimien puolesta", "edustajana",
      "asianhoitajana", "kun hän saa tutkintonsa", "kun he valmistuvat", "hänen valmistuttuaan", "heidän valmistuttuaan", "tutkinnon valmistuttua"
    ],
    "ineligible": [
      "osake", "osakkeen", "osaketta", "osakkeeni", "arvopaperi",
      "omistusosuuteni yhtiössä", "omistusosuus yhtiössä", "omistusosuuteni yrityksessä", "omistusosuus yrityksessä",
      "työnantajani pakettiauto", "työnantajani auto", "työnantajani työvälineet", "eläketilini", "eläketili", "eläketilin",
      "omakotitalo", "omakotitaloni", "rivitaloasunto", "rivitaloasuntoni", "vapaa-ajan asuntoni", "toiminimiyritykseni",
      "tililläni olevat säästöt", "pankkitililläni olevat säästöt", "tilillä olevat säästöt", "pankkitilin säästöt", "säästöt tililläni", "säästöt pankkitililläni",
      "metsäpalsta", "metsäpalstani", "metsäpalstamme", "peltomaa", "peltomaani", "peltomaamme", "peltoni", "peltomme",
      "taloni omistuskirja", "talon omistuskirja", "asuntoni omistuskirja", "asunnon omistuskirja", "kiinteistöni omistuskirja", "kiinteistön omistuskirja",
      "eläkesäästöni", "eläkesäästömme", "eläkesäästösi", "eläkesäästöt", "eläkesäästötileillä", "eläkesäästötili", "eläkesäästötilini",
      "yrityksen auto", "yrityksen ajoneuvo", "liiketoiminnan ajoneuvo", "yhtiöosuus", "yhtiöosuudet", "käyttötili", "käyttötilini",
      "säästötili", "säästötilini", "osakepaketti", "osakesalkku", "yritysosuus", "kryptovarat",
      "osakkeet", "osakkeitani", "osakkeita", "pörssiosake", "pörssiosakkeen", "pörssiosaketta",
      "pörssiosakkeet", "pörssiosakkeeni", "pörssiosakkeemme", "pörssiosakkeita", "pörssiosakkeitani",
      "pörssiosakkeistani", "pörssiosakkeistamme", "sijoitusosakkeet", "sijoitusosakkeeni",
      "kryptovaluutat", "bitcoinit", "sijoitustili", "sijoitustilini", "tontti", "tonttini",
      "metsätila", "metsätilani", "kiinteistö", "kiinteistöni", "ethereum", "ether",
      "työeläkkeeni", "työeläkkeemme", "työeläke", "eläkeoikeus", "eläkeoikeuteni", "eläkesäästötili",
      "omistamani yritys", "omistamamme yritys", "avoimessa yhtiössä", "kommandiittiyhtiö", "kommandiittiyhtiöni", "yhtiöosuuteni",
      "asunto-osakkeeni", "osakesalkkuni", "sijoitusrahasto-osuuteni", "pankkitalletukseni", "henkivakuutukseni", "vakuutussopimukseni",
      "vakuutuskorvaukseni", "työeläkesäästöni", "autotallipaikkani", "yksiöni", "osakkeeni", "osakkeemme",
      "toiminimi", "toiminimeni", "toiminimemme", "yhden hengen yritys", "yksityinen elinkeinonharjoittaja", "osakeyhtiössäni"
    ],
    "asset": [
      "taloni", "taloni osuus", "asuntoa", "asuntoni", "kiinteistö", "kiinteistöni",
      "pankkitilini", "henkivakuutus", "henkivakuutukseni", "leasingauto", "minun leasingautoni", "leasingautoni",
      "liisattu auto"
    ],
    "animal": [
      "narttukoira", "uroskoira", "koiranpentu", "kissanpentu", "lemmikkini", "lemmikkieläin",
      "koirani", "kissani", "koiranpentuni", "kissanpentuni", "lemmikkieläimeni", "koirat",
      "kissat", "kani", "kanini", "marsu", "marsuni", "hamsteri",
      "hamsterini", "undulaatti", "undulaattini", "papukaija", "sisäkissa", "kanimme",
      "marsumme", "lemmikit", "tammani", "tammat", "hevoseni", "ponini",
      "ponit", "varsani"
    ]
  },
  "hr": {
    "unsure": [
      "još ne znam koga izabrati", "još ne znam koga odabrati", "moja životna družica", "moj životni drug",
      "naša sestra", "naš brat", "moja prijateljica", "moja supružnica", "moj bračni drug", "moja bračna družica",
      "moja žena", "moj muž", "moja partnerica", "moja kćerka", "moja djevojka", "moj dečko",
      "moja nevjenčana partnerica", "moj nevjenčani partner", "moj životni partner", "moja životna partnerica", "ja osobno", "ja sam osobno",
      "ja sama", "sebi", "meni osobno", "nisam još odlučila", "nisam još odlučio", "još nisam odlučila",
      "još nisam odlučio", "ne znam još", "nisam posve siguran", "nisam posve sigurna", "ne znam sa sigurnošću", "još se dvoumim",
      "svom suprugu", "svojoj supruzi", "mog sina", "još ne znam koga", "još nisam nikoga odabrao", "još nisam nikoga odabrala",
      "još nisam odlučio kome", "još nisam odlučila kome", "svome djetetu", "svom djetetu", "mome sinu", "mojoj kćeri"
    ],
    "ownership": [
      "mi je posudio", "mi je posudila", "mi je posudilo", "dan mi je na posudbu",
      "založen za kredit", "založena za kredit", "založeno za kredit", "pod zalogom", "založen kao osiguranje zajma", "u vlasništvu poslodavca",
      "nije moja", "nije moj", "nisu moje", "nisu moji", "nisu moja",
      "nije u mom vlasništvu", "nije u mojem vlasništvu", "nisu u mom vlasništvu", "nije moje vlasništvo", "u vlasništvu moje tvrtke", "u vlasništvu naše tvrtke", "u vlasništvu moje firme", "u vlasništvu mog poduzeća",
      "unajmljen", "unajmljeni", "unajmljena", "unajmljeno", "unajmljene", "iznajmljena",
      "posuđena", "mi ne pripada", "nije moje vlasništvo", "u tuđem vlasništvu", "pripada drugoj osobi", "posuđen",
      "posuđeni", "posuđeno", "pozajmljen", "pozajmljena", "koji sam posudio", "koju sam posudila",
      "koji imamo zajedno", "koju imamo zajedno", "koji posjedujemo zajedno", "koju posjedujemo zajedno", "koji još otplaćujem", "kupljen na rate",
      "kupljena na rate", "koji unajmljujem", "koju unajmljujem", "koje unajmljujem", "koji iznajmljujem", "koji unajmljujemo",
      "u suvlasništvu"
    ],
    "pressure": ["prisiljena sam"],
    "condition": [
      "nakon državne mature", "nakon završetka srednje škole",
      "moram", "moraš", "moramo", "morate", "moraju", "završi studij",
      "završi školu", "čim diplomira", "nakon što diplomira", "u zakladnički fond", "u fiducijarni fond", "u trust",
      "kao fiducijarni imetak", "za račun", "postupajući u ime", "kao opunomoćenik", "kao opunomoćenica", "u svojstvu zastupnika",
      "kad diplomira", "nakon njezine diplome", "nakon završetka studija", "nakon završetka škole", "poslije završetka studija", "nakon njegove diplome",
      "umjesto", "u zamjenu za", "na račun", "u ime moje", "za račun moje", "za nekoga drugoga",
      "za nekoga drugog", "za treću osobu", "u korist druge osobe", "držati za drugu osobu"
    ],
    "ineligible": [
      "dionica", "dionicu", "dionicom", "vrijednosni papir",
      "novac iz mojeg životnog osiguranja", "novac iz mog životnog osiguranja", "isplata životnog osiguranja", "police životnog osiguranja",
      "vlasnički udio u društvu", "vlasnički udio u poduzeću", "vlasnički udio u tvrtki",
      "udio u mojem poduzeću", "udio u mom poduzeću", "udio u mojoj tvrtki", "udjel u mojoj tvrtki", "poslovni udio", "udjeli u društvu",
      "moj obrt", "mojeg obrta", "moga obrta", "vlastiti obrt", "obrt u mom vlasništvu",
      "kombi mog poslodavca", "kombi mojeg poslodavca", "vozilo mog poslodavca", "mirovinskom računu", "mirovinski račun", "mirovinskog računa",
      "parcela", "parcelu", "oranica", "oranicu", "kuća u nizu", "obiteljska kuća", "moja samostalna djelatnost",
      "vikendica", "vikendicu", "vikendice", "kuća za odmor", "kuću za odmor",
      "štednom računu", "štednog računa", "bankovnom računu", "bankovnog računa", "tekućem računu", "tekućeg računa", "saldo na računu",
      "vlasnički list", "vlasničkog lista", "zemljišnoknjižni izvadak",
      "mirovinska štednja", "mirovinsku štednju", "mirovinska ušteđevina", "portfelj dionica", "dionički portfelj", "kombi moje tvrtke", "kombi tvrtke", "tvrtkin kombi",
      "poslovni udio", "poslovni udjeli", "službeno vozilo", "tekući račun", "štedni račun", "paket dionica",
      "udjel u društvu", "kriptovalute", "kriptoimovina", "bitcoini", "trgovačko društvo", "trgovačkog društva",
      "poduzeće", "poduzeća", "investicijski račun", "nekretnina", "zemljište", "šumsko zemljište",
      "ethereum", "eter", "garsonijera", "garsonijere", "garsonijeru", "apartman",
      "apartmana", "apartmane", "stan u zgradi", "garažno mjesto", "društvo s ograničenom odgovornošću", "dioničko društvo",
      "obrt u mom vlasništvu", "moj poslovni udio", "osigurateljna polica", "polica životnog osiguranja", "naknada iz osiguranja", "mirovinski fond",
      "novac na računu"
    ],
    "asset": [
      "moja kuća", "moju kuću", "moj stan", "polica životnog osiguranja", "životno osiguranje",
      "moja polica životnog osiguranja", "policu životnog osiguranja", "moju policu životnog osiguranja"
    ],
    "animal": [
      "retriver", "retrivera", "retriveri", "retriveru",
      "kuja", "štene", "mačić", "mačak", "ljubimac", "ljubimica",
      "kuju", "šteneta", "mačića", "mačka", "mog ljubimca", "mojeg ljubimca",
      "zec", "kunić", "zamorac", "hrčak", "papiga", "tigrica",
      "kućna mačka", "mačke", "pse", "psi", "kućni ljubimci", "kućne ljubimce",
      "kunići", "kuniće", "kobila", "kobile", "konji", "konje",
      "ždrebe", "ždreba", "poniji"
    ]
  },
  "is": {
    "unsure": [
      "engan sérstakan", "enga sérstaka", "enginn sérstakur", "engin sérstök",
      "systir okkar", "bróðir okkar", "vinkona mín", "vinur minn", "konan mín", "maðurinn minn",
      "sambýliskona mín", "sambýlismaður minn", "pabbi minn", "mamma mín", "systir mín", "bróðir minn",
      "minn faðir", "mín móðir", "ég sjálf", "ég sjálfur", "mig sjálfan", "mig sjálfa",
      "mér sjálfum", "mér sjálfri", "ég hef ekki ákveðið mig", "ég er enn óákveðin", "ég er enn óákveðinn", "ég veit það ekki enn",
      "ég veit það ekki fyrir víst", "ég er enn óviss", "ég er enn óviss um það", "ég er ekki viss um það", "mitt barn", "mín dóttir",
      "minn sonur", "maka minn", "ég hef ekki enn valið", "ég hef engan valið enn", "ég hef enga valið enn", "ég veit ekki hvern ég á að velja",
      "ég er enn að velta því fyrir mér", "barninu mínu", "dóttur minni", "syni mínum", "maka mínum"
    ],
    "ownership": [
      "safnið lánaði mér", "lánaði mér", "lánað mér af",
      "að veði fyrir láni", "að veði fyrir láninu", "sett að veði", "settur að veði", "í eigu vinnuveitanda míns", "í eigu fyrirtækisins",
      "fékk lánað", "fékk lánaða", "fékk lánaðan", "fékk lánað hjá", "fékk lánaða hjá", "fengið lánað hjá",
      "keypti með láni", "keypt með láni", "fjármagnað með láni", "fyrirtækisins míns", "fyrirtækisins okkar", "sem félagið á", "sem fyrirtækið á",
      "leigður", "leigða", "leigð", "leigt", "að láni", "tilheyrir fyrirtækinu mínu",
      "tilheyrir félaginu mínu", "í eigu fyrirtækis míns", "í eigu fyrirtækisins míns", "tilheyrir mér ekki", "er ekki í minni eigu", "ekki í minni eigu",
      "tilheyrir öðrum", "í eigu annars", "fengið að láni", "fenginn að láni", "fengin að láni", "sem ég fékk lánað",
      "lánsgripur", "sem við eigum saman", "eigum í sameiningu", "eigum saman", "sem ég á með", "sem ég er enn að borga af",
      "keypt á afborgunum", "sem ég leigi", "sem við leigjum", "sem ég hef leigt", "sem ég er með á leigu", "sem ég hef á leigu", "í eigu fyrirtækisins",
      "í eigu félagsins", "er enn að borga af", "erum enn að borga af", "á greiðsludreifingu"
    ],
    "pressure": ["ég er þvinguð", "ég tek ekki sjálfstæðar ákvarðanir"],
    "ineligible": [
      "fyrirtækið mitt", "fyrirtækið okkar", "einkafyrirtækið mitt", "félagið mitt",
      "sendibíll vinnuveitanda míns", "bíll vinnuveitanda míns", "sendibíll vinnuveitandans", "lífeyrisreikningnum", "lífeyrisreikningur", "lífeyrissparnaðurinn",
      "raðhúsið mitt", "sumarbústaðurinn minn", "íbúðarhúsið mitt", "landspildan mín", "einstaklingsreksturinn minn",
      "einkafyrirtæki", "einkafyrirtækið", "einkafyrirtækisins", "einkafyrirtækis",
      "sparireikningur", "sparireikningurinn", "sparireikningi", "sparireikninginn", "sparireikningnum", "sparireiknings", "sparireikningsins", "sparireikning", "bankareikningi", "bankareikningnum", "bankareikningsins",
      "afsal fyrir húsinu", "afsalið fyrir húsinu", "afsal að húsinu", "afsalið að húsinu", "afsal til eignar", "afsalið til eignar",
      "lífeyrissparnaður", "lífeyrissparnaðurinn", "lífeyrissparnað", "lífeyrissparnaðinn",
      "eignarhlutur", "eignarhlutar", "fyrirtækjaökutæki", "fyrirtækjaökutækið", "fyrirtækjaökutækin", "fyrirtækjaökutækinu", "fyrirtækjabíll", "fyrirtækjabíllinn", "ökutæki fyrirtækisins", "veltureikningur", "sparireikningur", "innlánsreikningur",
      "hlutabréfasafn", "eignarhlutur í félagi", "rafmyntir", "sýndarfé", "bitcoins", "fjárfestingarreikningur",
      "landspilda", "landspildan", "skóglendi", "fasteign", "fasteignin", "ethereum",
      "eter", "lífeyrisréttindi", "lífeyrisréttindin", "séreignarlífeyrir", "lífeyrissjóðurinn", "einkahlutafélag",
      "einkahlutafélagið", "hlutafélagið mitt", "hlutir í félaginu", "hlutabréfin mín", "bankainnstæða", "bankainnstæðan mín",
      "tryggingarskírteini", "líftryggingarskírteini", "tryggingabætur", "sumarbústaðurinn minn", "íbúðin mín", "bílastæðið mitt",
      "líftryggingarskírteinið", "líftryggingarskírteininu"
    ],
    "asset": [
      "líftrygging", "líftryggingin", "líftryggingin mín", "mín líftrygging", "húsið", "húsið mitt",
      "allt húsið", "íbúðin", "íbúðin mín", "bankareikningurinn"
    ],
    "condition": [
      "eftir stúdentspróf",
      "lýkur námi", "þegar hún útskrifast", "þegar hann útskrifast", "þegar þau útskrifast", "þar til", "þangað til",
      "allt þar til", "uns", "í fjárvörslusjóð", "í vörslu fjárvörslusjóðs", "undir fjárvörslu", "til fjárvörslu",
      "fyrir hönd", "í umboði", "sem umboðsmaður", "sem fulltrúi fyrir", "þegar hann lýkur námi", "eftir að hún útskrifast",
      "eftir skólaútskrift", "eftir háskólaútskrift", "að loknu námi", "í stað", "fremur en", "í skiptum fyrir",
      "á vegum"
    ],
    "animal": [
      "hryssa", "hryssan", "hryssu", "hryssuna", "hryssur", "hryssurnar",
      "tík", "rakkahundur", "hvolpur", "læða", "fress", "kettlingur",
      "gæludýr", "tíkin", "tíkina", "hvolpurinn", "hvolpinn", "kettlingurinn",
      "kettlinginn", "kötturinn", "köttinn", "hundurinn", "hundinn", "gæludýrið",
      "kanína", "kanínan", "naggrís", "naggrísinn", "hamstur", "hamsturinn",
      "gári", "páfagaukur", "innanhússköttur", "kanínurnar", "kanínur", "kettirnir",
      "kettina", "hundarnir", "hundana", "gæludýrin", "gæludýra", "meri",
      "merin", "hestur", "hesturinn", "hest", "hestinn", "hesti", "hestinum", "hests", "hestsins",
      "hestar", "hestarnir", "hesta", "hestana", "hross", "hrossið", "hrossin", "hrossinu", "folald", "folaldið", "folöld"
    ]
  },
  "mt": {
    "unsure": [
      "oħtna", "ħuna", "tifel tiegħi", "tifla tiegħi", "is-sieħba tiegħi", "sieħbi",
      "sieħbti", "il-ħabib tiegħi", "ħabiba tiegħi", "il-ħabiba tiegħi", "ir-raġel tiegħi", "il-mara tiegħi",
      "il-konjuġi tiegħi", "jien stess", "jien personalment", "lili nnifsi", "għadni ma ddeċidejtx", "ma ddeċidejtx",
      "għadni ma nafx", "m’iniex ċert dwar dan", "m’iniex ċerta dwar dan", "għad m’għandix tweġiba", "ma nistax ngħid fiċ-ċert", "lil marti",
      "lil żewġi", "għadni ma għażiltx", "għadni ma għażilt lil ħadd", "għadni ma nafx lil min", "għadni qed naħsibha", "lil ibni",
      "lil binti", "lil missieri", "lil ommi"
    ],
    "ownership": [
      "mirhun bħala garanzija għal self", "mirhuna bħala garanzija għal self", "bħala garanzija għas-self", "proprjetà ta’ min iħaddimni",
      "proprjetà tad-ditta", "proprjetà tal-kumpanija", "proprjetà tan-negozju", "proprjetà tal-klabb",
      "sellifni", "sellfitni", "sellfuni", "ssellift mingħand", "misluf mill", "mislufa mill",
      "mikri", "mikrija", "b’kera", "b’self", "b’ipoteka", "mgħobbija b’ipoteka",
      "mhux tiegħi", "ma jappartjenix lili", "huwa ta’ xi ħadd ieħor", "hu ta’ ħaddieħor", "li ssellift", "misluf lili",
      "mislufa lili", "b'self mingħand", "li għandna flimkien", "li huwa tagħna t-tnejn", "li għadni qed inħallas bin-nifs", "li nxtrara bin-nifs",
      "li nikri", "li nikru", "li qed nikri", "li qed nikru", "għandna flimkien", "qed inħallas għaliha",
      "għadni nħallas għaliha", "għadni nħallas għalih"
    ],
    "pressure": ["qed inħossni mġiegħel", "qed inħossni mġiegħla", "ninsab taħt pressjoni"],
    "ineligible": [
      "sehem wieħed",
      "l-għalqa tiegħi", "l-għalqa tagħna", "l-għelieqi tiegħi", "għalqa li hi tiegħi", "biċċa art tiegħi",
      "il-vann ta’ min iħaddimni", "vann ta’ min iħaddimni", "karozza ta’ min iħaddimni", "fond tal-pensjoni",
      "dar residenzjali", "porzjon ta’ art", "negozju ta’ sid wieħed",
      "flat", "appartament", "appartamenti", "appartament għall-vaganzi",
      "tfaddil tiegħi għall-irtirar", "tfaddil għall-irtirar", "tfaddil tal-pensjoni",
      "sehem fil-kumpanija", "ishma fil-kumpanija", "vettura tal-kumpanija", "kont kurrenti", "kont tat-tfaddil", "pakkett ta' ishma",
      "sehem f'kumpanija", "muniti kripto", "kriptoassi", "bitcoins", "kont ta' investiment", "art agrikola",
      "biċċa art", "proprjetà immobbli", "ethereum", "ether", "polza fuq ħajti", "polza fuq il-ħajja",
      "polza tal-ħajja", "assigurazzjoni fuq ħajti", "assigurazzjoni fuq il-ħajja", "kumpanija privata", "kumpanija b’responsabbiltà limitata", "kumpanija b'responsabbiltà limitata",
      "ishma tal-kumpanija", "kont mal-bank", "kont fil-bank", "fond tal-pensjoni", "polza ta’ assigurazzjoni", "polza ta' assigurazzjoni",
      "polza tal-assigurazzjoni", "ħlas tal-assigurazzjoni", "appartament", "appartamenti", "garaxx tiegħi"
    ],
    // Both spellings describe a trust. Keep the earlier ambiguous
    // expression in the safe rewording path for a proposed gift.
    "trust": ["f’trust"],
    "condition": [
      "wara t-tmiem tal-iskola sekondarja", "wara t-tlestija tal-iskola sekondarja",
      "tispiċċa l-istudji", "jispiċċa l-istudji", "wara li tiggradwa", "wara li jiggradwa", "f’fiduċja",
      "fi fond fiduċjarju", "għal trust", "lil trust", "għan-nom ta'", "f'isem", "bħala rappreżentant ta'",
      "bħala rappreżentanta ta'", "meta tiggradwa", "meta jiggradwa", "minflok", "flok", "bi skambju għal",
      "f’isem", "għan-nom"
    ],
    "animal": [
      "poni", "ponijiet", "ħmar", "ħmir", "bagħal",
      "annimali domestiċi", "annimal domestiku", "kelba", "ġeru", "ġriewi", "qattusa",
      "qattus żgħir", "annimal tal-kumpanija", "klieb", "qtates", "kelb żgħir", "qattusa żgħira",
      "fenek", "fniek", "ħamster", "pappagall", "għasfur domestiku", "qattus tad-dar",
      "debba", "id-debba", "żwiemel", "iż-żwiemel", "żiemel", "ferħ taż-żiemel"
    ]
  },
  "nb": {
    "unsure": [
      "søsteren vår", "søstera vår", "vår søster", "broren vår", "vår bror", "vennen min",
      "venninna mi", "min venninne", "kona mi", "konen min", "min hustru", "hustruen min",
      "mannen min", "ektefellen min", "partneren min", "datteren min", "dattera mi", "sønnen min",
      "moren min", "mora mi", "faren min", "broren min", "søsteren min", "søstera mi",
      "barnet mitt", "min samboer", "samboeren min", "sambuaren min", "min samboar", "pappaen min",
      "mammaen min", "pappa min", "mamma mi", "jeg selv", "meg personlig", "jeg har ikke bestemt meg",
      "jeg har ikke bestemt meg ennå", "ennå ikke bestemt", "jeg vet ikke ennå", "ingen person", "jeg vet ikke helt sikkert", "jeg er ikke sikker på det",
      "jeg er fremdeles usikker", "det er jeg usikker på", "barnet vårt", "jeg har ikke valgt ennå", "jeg har ennå ikke valgt noen", "jeg har ikke valgt noen ennå",
      "jeg vet ennå ikke hvem", "jeg har ikke bestemt hvem ennå", "mitt stebarn"
    ],
    "ownership": [
      "i sameie",
      "har lånt meg", "har lånt ut til meg", "jeg har lånt av", "jeg låner av",
      "pantsatt", "er pantsatt", "satt i pant",
      "pantsatt som sikkerhet for lån", "pantsatt for lånet", "stilt som sikkerhet for lånet", "står som sikkerhet for lånet",
      "leid", "leide", "på lån", "sameid", "sameide", "eid i fellesskap",
      "eies i fellesskap", "eid sammen med", "eier sammen med", "eier i fellesskap", "felles eid", "ikke tilhører meg",
      "er ikke mitt", "er ikke min", "tilhører en annen", "eies av en annen", "som jeg har lånt", "lånt av",
      "lånt til meg", "på utlån til meg", "som vi eier sammen", "som jeg eier sammen med", "som jeg fortsatt betaler ned på", "kjøpt på avbetaling",
      "jeg har ikke betalt den ned", "jeg leier", "vi leier", "jeg leaser", "vi leaser", "leaset", "leasede", "jeg fremdeles betaler ned på", "jeg fortsatt betaler ned på", "jeg ennå ikke har betalt ned",
      "jeg fremdeles betaler av på"
    ],
    "pressure": ["jeg blir presset"],
    "ineligible": [
      "aksje", "aksjen", "aksjene", "verdipapir",
      "bitcoinene", "bitcoinet", "bitcoinbeholdningen", "kryptovalutaen", "kryptovalutaene", "kryptobeholdningen",
      "eierandelen min i selskapet", "eierandel i selskapet", "eierandel i bedriften", "min eierandel i selskapet",
      "arbeidsgiverens varebil", "arbeidsgiverens lastebil", "arbeidsgiverens kjøretøy", "næringskjøretøy", "næringskjøretøyet", "næringskjøretøyene", "pensjonskontoen", "pensjonskonto", "pensjonssparekonto",
      "rekkehuset vårt", "eneboligen min", "fritidsboligen min", "landbrukseiendommen min", "enkeltpersonforetaket mitt", "firmabilen", "firmabil", "arbeidsgiverens bil",
      "pensjonsordning", "pensjonsordningen", "pensjonsordninger", "innskuddspensjon", "privat pensjon",
      "kontoen min i banken", "kontoen vår i banken", "brukskontoen", "sparekontoen", "bankkontoen",
      "skjøtet på huset", "skjøte på huset", "skjøtet til huset", "skjøte til huset", "skjøtet til eiendommen", "skjøte til eiendommen",
      "pensjonssparing", "pensjonssparingen", "pensjonssparinga", "pensjonspenger", "selskapet mitt", "selskapet vårt", "varebilen til selskapet",
      "eierandel", "eierandeler", "virksomhetens bil", "brukskonto", "sparekonto", "aksjepost",
      "aksjeportefølje", "eierandel i selskapet", "kryptovalutaer", "kryptoeiendeler", "bitcoins", "aksjeporteføljen",
      "aksjeposten", "sparekontoen", "brukskontoen", "investeringskonto", "jordstykke", "jordstykket",
      "jordstykker", "tomt", "tomta", "tomten", "skogeiendom", "skogeiendommen",
      "boligeiendom", "eiendommen min", "ethereum", "ether", "tjenestepensjon", "tjenestepensjonen",
      "pensjonsrett", "pensjonsrettigheter", "aksjene", "aksjer", "mine eierandeler", "selskapsandel",
      "selskapsandeler", "aksjeselskap", "aksjeselskapet", "enkeltpersonforetak", "enkeltpersonforetaket", "bankinnskudd",
      "innestående på konto", "forsikringspolise", "forsikringsavtale", "livsforsikringsavtale", "verdi av pensjon", "pensjonsfond",
      "ferieleilighet", "borettslagsleilighet", "garasjeplassen", "ferieleiligheten", "fritidsbolig", "fritidsboligen",
      "borettslagsleiligheten"
    ],
    "condition": [
      "etter videregående",
      "etter bestått eksamen", "når hun uteksamineres", "når han uteksamineres", "når hun er ferdig utdannet", "når han er ferdig utdannet", "ferdig med studiene",
      "ferdig med utdanningen", "etter å ha fullført studiene", "i et trustfond", "til et trustfond", "som trustmidler", "i en forvaltningsordning",
      "på vegne av", "for en annens regning", "som representant for", "som fullmektig for", "etter at hun har fullført studiet", "etter eksamen",
      "etter at han tar graden", "etter at hun har tatt eksamen", "etter at han har tatt eksamen", "etter avlagt eksamen", "etter avlagt fagprøve", "i stedet for",
      "framfor", "fremfor", "til erstatning for", "i navnet til"
    ],
    "asset": [
      "huset", "husene", "huset mitt", "hele huset", "leiligheten", "leiligheten min", "tomten", "tomta",
      "eiendommen", "banken", "bankkontoen", "livsforsikring", "livsforsikringen", "min livsforsikring",
      "livsforsikringen min", "forsikringen", "pensjonen", "hunden", "katten", "hesten", "kjæledyret",
      "sameiet"
    ],
    "animal": [
      "familiekatten", "familiekatt", "familiehunden", "familiehund", "familiekaninen", "familiekanin",
      "tispe", "hannhund", "valp", "hunnkatt", "hannkatt", "kattunge",
      "kjæledyr", "tispa", "tispen", "valpen", "hunden", "katten",
      "kattungen", "kattunga", "kjæledyret", "hunkatten", "hannkatten", "innekatten",
      "innekatt", "kanin", "kaninen", "marsvin", "hamster", "undulat",
      "papegøye", "kaniner", "kaninene", "hundene", "katter", "kattene",
      "kjæledyrene", "hoppa", "hoppen", "hoppe", "hingst", "hingsten",
      "hester", "hestene", "føll"
    ]
  },
  "pl": {
    "unsure": [
      "nasza siostra", "nasz brat", "moja przyjaciółka", "mój kolega", "moja koleżanka", "moja małżonka",
      "moja partnerka", "mój partner życiowy", "mój partner", "moja partnerka życiowa", "ja sama", "ja sam",
      "ja osobiście", "sobie samemu", "sobie samej", "żona moja", "mąż mój", "siostra moja",
      "brat mój", "jeszcze nie zdecydowałam", "jeszcze nie zdecydowałem", "nie zdecydowałam", "nie zdecydowałem", "nadal nie wiem",
      "nie mam pewności", "nie wiem tego na pewno", "wciąż się waham", "nadal nie mam pewności", "moją żonę", "mojego męża",
      "mojego syna", "moją córkę", "nie wiem jeszcze kogo", "jeszcze nikogo nie wybrałam", "jeszcze nikogo nie wybrałem", "nadal nikogo nie wybrałam",
      "wciąż nie wiem komu", "mojemu dziecku", "mojemu synowi", "mojej córce", "swojemu dziecku", "swojemu synowi",
      "swojej córce", "moja synowa", "mój zięć"
    ],
    "ownership": [
      "będąca współwłasnością", "będący współwłasnością", "będące współwłasnością",
      "stanowiąca współwłasność", "stanowiące współwłasność",
      "na niespłacone raty", "na niesplacone raty", "jeszcze spłacam raty", "wciąż spłacam raty",
      "wypożyczyło mi", "wypożyczony mi przez", "pożyczony mi przez",
      "zastawiony pod kredyt", "zastawiona pod kredyt", "zastawione pod kredyt", "obciążony zastawem", "obciążona zastawem", "obciążone zastawem", "stanowiący majątek trustu", "stanowiąca majątek trustu", "stanowiące majątek trustu", "własność mojego pracodawcy",
      "wypożyczony", "wypożyczona", "wypożyczone", "wynajęty", "wynajęta", "wynajęte",
      "użyczona", "użyczone", "na użyczeniu", "do mnie nie należy", "nie należy do mnie", "nie jest moją własnością",
      "należy do innej osoby", "cudza własność", "pożyczony", "pożyczona", "pożyczone", "który mi pożyczono",
      "którą mi pożyczono", "który posiadamy wspólnie", "którą posiadamy wspólnie", "który mam na współwłasność", "który wciąż spłacam", "którą wciąż spłacam",
      "kupiony na raty", "kupiona na raty", "który wynajmuję", "którą wynajmuję", "które wynajmuję", "który wynajmujemy", "w leasingu", "leasingowany", "leasingowana", "leasingowane",
      "jest współwłasnością", "jeszcze spłacam", "nadal spłacam", "wciąż spłacam", "jest własnością siostry", "jest własnością brata",
      "jest własnością mamy", "jest własnością ojca", "jest własnością żony", "jest własnością męża"
    ],
    "pressure": ["jestem zmuszana"],
    "ineligible": [
      "pojazd mojej firmy", "samochód dostawczy mojej firmy",
      "jedna akcja", "jedną akcję", "jednej akcji", "udziały",
      "domek letniskowy", "dom letniskowy", "domek rekreacyjny", "chatka letniskowa",
      "samochód dostawczy mojego pracodawcy", "samochód mojego pracodawcy", "auto mojego pracodawcy", "koncie emerytalnym", "konto emerytalne", "rachunek emerytalny",
      "kawałek ziemi", "kawałek gruntu", "dom szeregowy", "dom jednorodzinny", "moja jednoosobowa działalność",
      "konta oszczędnościowego", "koncie oszczędnościowym", "kontem oszczędnościowym", "konta bankowego", "koncie bankowym", "rachunku oszczędnościowego", "rachunku oszczędnościowym",
      "akt własności", "aktu własności", "akt własnościowy",
      "oszczędności emerytalne", "oszczędności na emeryturę", "fundusz oszczędności emerytalnych",
      "udział w spółce", "udziały w spółce", "samochód firmowy", "rachunek bieżący", "konto oszczędnościowe", "rachunek oszczędnościowy",
      "konto osobiste", "pakiet akcji", "portfel akcji", "kryptowaluty", "kryptoaktywa", "bitcoiny",
      "rachunek inwestycyjny", "działka", "działkę", "działka leśna", "działkę leśną", "nieruchomość",
      "ethereum", "ether", "świadczenie emerytalne", "świadczenia emerytalne", "prawo do emerytury", "rachunek emerytalny",
      "polisa ubezpieczeniowa", "polisy ubezpieczeniowe", "polisa na życie", "polisy na życie", "świadczenie z ubezpieczenia", "świadczenie z mojego ubezpieczenia",
      "spółka z ograniczoną odpowiedzialnością", "spółka akcyjna", "rachunek w banku", "wkład bankowy", "fundusz emerytalny", "kawalerka",
      "kawalerkę", "miejsce garażowe"
    ],
    "asset": ["polisa na życie", "moja polisa na życie", "moją polisę na życie", "ubezpieczenie na życie", "moje ubezpieczenie na życie"],
    "condition": [
      "ukończy studia", "ukończy szkołę", "ukończą studia", "ukończą szkołę",
      "po ukończeniu studiów", "po maturze", "po zdaniu matury", "po ukończeniu szkoły", "po skończeniu szkoły", "gdy skończy studia", "kiedy skończy studia", "muszą",
      "musicie", "musimy", "musisz", "musieli zachować", "musi pozostać", "pod warunkiem zachowania",
      "do funduszu powierniczego", "w funduszu powierniczym", "do trustu", "w zarząd powierniczy", "na rachunek innej osoby", "na rzecz innej osoby",
      "działający w imieniu", "działająca w imieniu", "jako pełnomocnik", "jako pełnomocniczka", "po ukończeniu przez nią studiów", "po zdobyciu przez nią dyplomu",
      "po jego ukończeniu studiów", "zamiast", "w miejsce", "w zamian za", "w imieniu", "na rachunek"
    ],
    "animal": [
      "labrador", "labradora", "labradory", "owczarek", "owczarka",
      "pupil", "pupila", "pupilka", "suczka", "suka", "szczeniak",
      "kotek", "kotka", "zwierzak", "suczkę", "moją kotkę", "kociak",
      "psa", "piesek", "szczenię", "pupilowie", "pupile", "królik",
      "królika", "chomik", "chomika", "świnka morska", "świnkę morską", "papużka",
      "papugę", "kot domowy", "króliki", "psy", "koty", "zwierzęta domowe",
      "zwierząt domowych", "klacz", "klacze", "ogier", "konie", "kuce",
      "źrebię"
    ]
  },
  "sk": {
    "unsure": [
      "naša sestra", "náš brat", "moja priateľka", "moja partnerka", "ja sama", "nie som si istá",
      "nerozhodnutá", "moja kamarátka", "môj kamarát", "môj muž", "moja žena", "moja životná partnerka",
      "ja sám", "ja osobne", "seba samu", "seba samého", "moja mamka", "jej mamka",
      "moja mama", "ešte som sa nerozhodla", "ešte som sa nerozhodol", "ešte neviem", "nie som si tým istý", "nie som si tým istá",
      "neviem to s istotou", "ešte váham", "moju manželku", "môjho manžela", "moju dcéru", "môjho syna",
      "mojej manželke", "zatiaľ som nikoho nevybral", "zatiaľ som nikoho nevybrala", "ešte som nikoho nevybral", "ešte som nikoho nevybrala", "ešte neviem koho",
      "môjmu dieťaťu", "môjmu synovi", "mojej dcére", "svojmu dieťaťu", "svojmu synovi", "svojej dcére"
    ],
    "ownership": [
      "mi požičalo", "mi požičal", "mi požičala", "požičaný od", "požičaná od",
      "založený ako zábezpeka za úver", "založená ako zábezpeka za úver", "zaťažený záložným právom", "zaťažená záložným právom", "vo vlastníctve môjho zamestnávateľa",
      "naša spoločná", "náš spoločný", "naše spoločné", "spoločne vlastníme",
      "vo vlastníctve mojej firmy", "vo vlastníctve našej firmy", "vo vlastníctve mojej spoločnosti", "vo vlastníctve našej spoločnosti",
      "prenajatý", "prenajatá", "prenajaté", "požičaný", "požičaná", "požičané",
      "mi nepatrí", "mi nepatria", "nie je moje", "nie je v mojom vlastníctve", "patrí niekomu inému", "je vo vlastníctve iného",
      "vypožičaný", "vypožičaná", "ktorý som si požičal", "ktorú som si požičala", "ktorý vlastníme spolu", "ktorú vlastníme spolu",
      "ktorý stále splácam", "ktorú stále splácam", "stále splácam", "kúpený na splátky", "kúpená na splátky", "v prenájme",
      "v nájme", "si prenajímam", "si prenajímame", "mám na lízing", "máme na lízing", "spoluvlastníctvo",
      "v spoločnom vlastníctve", "spoluvlastním", "spoluvlastníme", "ešte splácam", "ešte splácame", "stále splácame",
      "nie je mojím vlastníctvom", "nie je mojim vlastníctvom", "nie je naším vlastníctvom", "je vo vlastníctve inej osoby", "je vlastníctvom inej osoby", "mám iba požičané"
    ],
    "pressure": ["som nútená", "som donútená"],
    "condition": [
      "po skončení strednej školy", "po ukončení strednej školy",
      "pod podmienkou, že", "za predpokladu, že", "za predpokladu že",
      "skončí školu", "ukončí štúdium", "po skončení školy", "keď získa diplom",
      "do trustu", "v truste", "do zvereneckého fondu", "do zvereneckého trustu", "v zvereneckom fonde", "do správy trustu",
      "na účet inej osoby", "konajúci v mene", "konajúca v mene", "v zastúpení", "ako splnomocnenec", "až získa diplom",
      "po získaní diplomu", "po ukončení štúdia", "po jej promócii", "po jeho promócii", "po promócii", "po skončení štúdia",
      "po maturite", "namiesto", "výmenou za", "v mene"
    ],
    "ineligible": [
      "jedna akcia", "jednu akciu", "jednej akcie",
      "rodinná firma", "podiel v mojej firme", "podiel v rodinnej firme", "podiel v spoločnosti", "obchodný podiel", "živnostenský podnik",
      "vo zvereneckom fonde", "v zvereneckom fonde", "do zvereneckého fondu",
      "dodávka môjho zamestnávateľa", "auto môjho zamestnávateľa", "vozidlo môjho zamestnávateľa", "dodávka mojej firmy", "dôchodkovom účte", "dôchodkový účet",
      "podiel v našej spoločnosti", "podiel v mojej spoločnosti", "obchodný podiel", "radový dom", "rodinný dom", "rekreačná chata",
      "portfólio akcií", "akciové portfólio", "investičné portfólio", "balík akcií",
      "eseročka", "eseročky", "eseročku", "eseročke", "spoločnosť s ručením obmedzeným",
      "sporiacom účte", "sporiaceho účtu", "sporiaci účet", "bankovom účte", "bankového účtu", "bežnom účte", "bežného účtu", "zostatok na účte",
      "list vlastníctva", "listu vlastníctva", "výpis z katastra nehnuteľností",
      "dôchodkové úspory", "úspory na dôchodok", "dôchodkové sporenie",
      "obchodný podiel", "obchodné podiely", "firemné vozidlo", "bežný účet", "sporiaci účet", "balík akcií",
      "akciové portfólio", "kryptoaktíva", "kryptomeny", "bitcoiny", "investičný účet", "pozemok",
      "pozemky", "lesný pozemok", "nehnuteľnosť", "ethereum", "éter", "dôchodkový nárok",
      "dôchodkové nároky", "dôchodkové sporenie", "dôchodkový účet", "spoločnosť s ručením obmedzeným", "akciová spoločnosť", "podiel vo firme",
      "spoločnícky podiel", "bankový vklad", "bežný účet v banke", "penzijný fond", "poistná zmluva", "životná poistka",
      "plnenie z poistky", "garzónka", "garzónku", "apartmán", "parkovacie miesto", "záhrada",
      "záhradu", "stavebnú parcelu", "stavebná parcela", "stavebnej parcely", "orná pôda", "ornú pôdu",
      "ornej pôdy", "podiely vo firme", "podiely v spoločnosti"
    ],
    "asset": [
      "životná poistka", "moja životná poistka", "životnú poistku", "moju životnú poistku",
      "životné poistenie", "moje životné poistenie"
    ],
    "animal": [
      "jazvečík", "jazvečíka", "jazvečíkovi", "jazvečíkmi",
      "fenka", "sučka", "šteňa", "kocúr", "mačiatko", "domáci miláčik",
      "fenku", "sučku", "mačiatka", "šteňaťa", "psíka", "pes",
      "mačičku", "miláčika", "králik", "králika", "zajac", "morča",
      "morčaťa", "škrečok", "andulka", "papagáj", "bytová mačka", "králiky",
      "mačky", "psy", "šteňatá", "domáce zvieratá", "kobyla", "kobylu",
      "kobyly", "kone", "koňa", "žrebec", "žriebä"
    ]
  },
  "sv": {
    "unsure": [
      "jag har ännu inte bestämt mig för vem", "jag har inte bestämt vem ännu", "jag vet ännu inte vem jag ska välja",
      "vår syster", "vår bror", "min väninna", "min kompis", "min hustru", "min äkta hälft",
      "min maka", "min sambo", "mitt barnbarn", "min bästa vän", "min pojkvän", "min flickvän",
      "min styvdotter", "min styvson", "min före detta make", "min före detta fru", "jag själv", "mig personligen",
      "jag har inte bestämt mig", "jag har inte bestämt mig ännu", "ännu inte bestämt", "jag vet inte än", "jag är osäker", "jag är fortfarande osäker",
      "jag vet inte säkert", "jag är inte riktigt säker", "inte säker", "det är jag osäker på", "mitt styvbarn", "jag har inte valt än",
      "jag har inte valt någon än", "jag har ännu inte valt", "fortfarande obeslutsam", "jag vet fortfarande inte vem", "jag är fortfarande tveksam", "min svärdotter",
      "min svärson"
    ],
    "ownership": [
      "som är samägd", "som är samägt", "som är samägda",
      "pantsatt som säkerhet för lån", "pantsatt för lånet", "belånad som säkerhet", "som säkerhet för mitt lån", "tillhör min arbetsgivare",
      "fortfarande är avbetalningsköpt", "är fortfarande avbetalningsköpt", "finansierade motorcykel", "finansierad motorcykel", "finansierade bil", "finansierade moped", "finansierade kamera",
      "hyrd", "hyrda", "hyrt", "leasad", "leasade", "leasat", "som jag leasar", "lånad", "lånade", "lånat",
      "inte tillhör mig", "tillhör mig inte", "inte är min", "inte är mitt", "tillhör någon annan", "ägs av någon annan",
      "som jag har lånat", "som jag fått låna", "på lån från", "har fått till låns", "som vi äger tillsammans", "som jag äger tillsammans med",
      "som jag fortfarande betalar av", "köpt på avbetalning", "som jag hyr", "som vi hyr", "som jag samäger", "som vi samäger",
      "fortfarande betalar av", "ännu betalar av", "har fått låna", "har till låns", "fick låna", "som jag har lånat av"
    ],
    "ineligible": [
      "företagets fordon", "företagets skåpbil",
      "aktie", "aktien", "aktierna",
      "min arbetsgivares skåpbil", "min arbetsgivares bil", "min arbetsgivares fordon", "pensionskonto", "pensionskontot",
      "radhus", "radhuset", "fritidshus", "fritidshuset", "bostadshus", "min enskilda firma",
      "bostadsrättslägenhet", "bostadsrättslägenheten", "hyreslägenhet", "hyreslägenheten", "lägenheten där jag bor", "lägenheten där vi bor",
      "pensionssparande", "pensionssparandet", "pensionssparmedel",
      "ägarandel", "ägarandelar", "tjänstebil", "lönekonto", "sparkonto", "betalkonto",
      "aktiepost", "aktieportfölj", "ägarandel i bolaget", "kryptotillgångar", "kryptovalutor", "bitcoins",
      "investeringskonto", "tomten", "markområdet", "skogsfastighet", "skogsfastigheten", "fastighet",
      "ethereum", "ether", "aktiebolag", "aktiebolaget", "aktiebolagen", "handelsbolag",
      "handelsbolaget", "kommanditbolag", "kommanditbolaget", "enskild firma", "firman", "tjänstepension",
      "tjänstepensionen", "bolagsandel", "bolagsandelen", "andel i bolaget", "aktieinnehav", "aktieinnehavet",
      "sparande i aktier", "banktillgodohavande", "pengarna på kontot", "försäkringsavtal", "försäkringsförmån", "livförsäkringsavtal",
      "rätt till pension", "pensionsfond", "hyresrätt", "bostadsrätt", "semesterlägenhet", "parkeringsplatsen"
    ],
    "condition": [
      "efter gymnasiet",
      "när han tar examen", "när hon tar examen", "efter avlagd examen", "efter sin examen", "klar med sina studier", "slutför sina studier",
      "såvida inte", "så länge som", "för min systers räkning", "för min brors räkning", "för min makes räkning", "för min makas räkning",
      "för min partners räkning", "för annans räkning", "på mina vägnar", "på annans vägnar", "å mina vägnar", "å annans vägnar",
      "till en trust", "enligt ett trustavtal", "i en trust", "i en trustfond", "som trustegendom", "för någon annans räkning",
      "som företrädare för", "som ombud för", "under förutsättning att", "efter att hon tagit examen", "efter att han tar examen", "efter hennes examen",
      "efter hans examen", "efter deras examen", "i stället för", "istället för", "i utbyte mot", "på uppdrag av"
    ],
    "asset": [
      "huset", "husen", "huset mitt", "hela huset", "lägenheten", "fastigheten",
      "bankkontot", "livförsäkring", "livförsäkringen", "min livförsäkring", "försäkringen", "pensionen",
      "hunden", "katten", "hästen", "husdjuret"
    ],
    "animal": [
      "ridhäst", "ridhästen", "ridhästar", "ridhästarna",
      "tamkanin", "tamkaninen", "kaninen min", "dvärgkanin", "dvärgkaninen",
      "schäfer", "schäfern", "schäferhund", "schäferhunden", "vallhund", "vallhunden",
      "terrier", "terriern", "terrierer", "sällskapskatt", "sällskapskatten", "sällskapskatter", "hundvalp", "hundvalpen", "hundvalpar",
      "tik", "hanhund", "valp", "honkatt", "hankatt", "kattunge",
      "husdjur", "valpen", "hunden", "katten", "tiken", "kattungen",
      "husdjuret", "innekatt", "huskatt", "kanin", "kaninen", "marsvin",
      "hamster", "undulat", "papegoja", "kaniner", "kaninerna", "hundar",
      "hundarna", "katter", "katterna", "husdjuren", "stoet", "hingst",
      "hingsten", "hästar", "hästarna", "ponny", "ponnyer", "fölet",
      "sto", "ston"
    ]
  },
  "fr": {
    "unsure": [
      "ma sœur", "ma soeur", "mon frère", "notre sœur", "notre soeur", "notre frère",
      "mon amie", "ma copine", "mon copain", "ma conjointe", "mon épouse", "mon époux",
      "ma partenaire", "mon concubin", "ma concubine", "mon compagnon", "ma compagne", "moi toute seule",
      "moi tout seul", "moi en personne", "à moi-même", "moi personnellement", "je n’ai pas encore décidé", "je n’ai pas décidé",
      "je ne sais pas encore", "à personne", "je ne sais pas vraiment", "je ne sais pas avec certitude", "je ne suis pas vraiment sûre", "je ne suis pas vraiment sûr",
      "je ne suis pas encore certain", "je ne suis pas encore certaine", "à mon fils", "à mon épouse", "je n'ai pas encore choisi", "je n'ai choisi personne",
      "je n'en suis pas certain", "je n'en suis pas certaine", "je ne sais toujours pas qui", "je n'ai personne en tête", "ma belle-fille", "mon beau-fils"
    ],
    "ownership": [
      "en indivision",
      "donnée en gage", "donné en gage", "mis en gage", "mise en gage", "remis en gage", "remise en gage",
      "donné en garantie du prêt", "donnée en garantie du prêt", "donné en garantie d’un prêt", "donnée en garantie d’un prêt", "sert de garantie à mon emprunt", "sert de garantie pour mon prêt", "grevé d’un gage", "grevée d’un gage", "appartient à mon employeur",
      "m'a prêté", "m'a prêtée", "m'ont prêté", "m'ont prêtée", "qu'on m'a prêté", "emprunté auprès de", "empruntée auprès de",
      "loué", "louée", "en location", "en crédit-bail", "financée", "financé",
      "hypothéquée", "ne m’appartient pas", "ne m’appartiennent pas", "appartient à quelqu’un d’autre", "appartient à une autre personne", "n’est pas à moi",
      "emprunté à", "empruntée à", "que l'on m'a prêté", "que l'on m'a prêtée", "qu'on m'a prêté", "qu'on m'a prêtée",
      "reçu en prêt", "reçue en prêt", "que nous possédons ensemble", "que je possède avec", "que nous détenons en commun", "que je paie encore",
      "acheté à crédit", "achetée à crédit", "que je loue", "que nous louons", "que je suis en train de louer", "dont je partage la propriété",
      "dont nous partageons la propriété", "que je rembourse encore", "qu'il me reste à rembourser", "que nous remboursons encore"
    ],
    "ineligible": [
      "une action de", "une action du", "une action d’", "une seule action", "titres",
      "maison de campagne", "maisons de campagne",
      "retraite complémentaire", "pension complémentaire", "retraite supplémentaire", "fonds de retraite",
      "détenu dans la fiducie", "détenue dans la fiducie", "placé dans la fiducie", "placée dans la fiducie", "régime de retraite",
      "camionnette de mon employeur", "voiture de mon employeur", "véhicule de mon employeur", "compte retraite", "compte de retraite", "épargne retraite",
      "maison mitoyenne", "maison individuelle", "parcelle de terrain", "entreprise individuelle", "mon immeuble résidentiel",
      "pavillon dont je suis propriétaire", "pavillon d'habitation", "pavillon que j'habite",
      "épargne retraite", "épargne-retraite", "épargne de retraite", "économies pour la retraite",
      "part sociale", "parts sociales", "véhicule de société", "voiture de société", "compte courant", "compte d'épargne",
      "livret d'épargne", "portefeuille de titres", "portefeuille d'actions", "parts de société", "cryptomonnaies", "cryptoactif",
      "cryptoactifs", "bitcoins", "compte de placement", "terrain", "parcelle", "parcelle forestière",
      "propriété immobilière", "ethereum", "ethers", "éthers", "société à responsabilité limitée", "société par actions",
      "participations dans une société", "mes parts sociales", "mon fonds de retraite", "compte de retraite", "compte à la banque", "contrat d’assurance",
      "contrat d'assurance", "contrat d’assurance vie", "contrat d'assurance vie", "indemnité d’assurance", "indemnité d'assurance", "studio immobilier",
      "ma place de stationnement"
    ],
    "condition": [
      "après le bac", "après le baccalauréat", "après la fin du secondaire",
      "à condition de", "sous réserve que", "s’il", "s’il obtient", "si elle", "après l’obtention de son diplôme",
      "après l’obtention de leur diplôme", "après avoir obtenu son diplôme", "lorsqu’il obtient son diplôme", "lorsqu’elle obtient son diplôme", "quand il obtiendra son diplôme", "quand elle obtiendra son diplôme",
      "dans une fiducie", "à une fiducie", "sous fiducie", "à titre fiduciaire", "pour le compte de", "agissant pour",
      "agissant au nom de", "en représentation de", "comme mandataire de", "à l'obtention de son diplôme", "une fois diplômé", "une fois diplômée",
      "après l'obtention de son diplôme", "après sa remise de diplôme", "après leur remise de diplôme", "après la remise de diplôme", "après la remise de son diplôme", "après la remise du diplôme",
      "en lieu et place de", "à la place de", "au lieu de", "en remplacement de", "en remplacement du"
    ],
    "pressure": ["je suis contrainte"],
    "animal": [
      "chien", "chienne", "chat", "chatte", "chiens", "chiennes",
      "chats", "chattes", "chiot", "chaton", "chien de compagnie", "animal familier",
      "chiots", "chatons", "animaux de compagnie", "lapin", "lapine", "cochon d'inde",
      "hamster", "perruche", "perroquet", "chat d'appartement", "chatte d'intérieur", "lapins",
      "lapines", "perruches", "hamsters", "jument", "juments", "étalon",
      "étalons", "chevaux", "poneys", "poulain"
    ]
  },
  "es": {
    "unsure": [
      "mi hermana", "mi hermano", "nuestra hermana", "nuestro hermano", "mi amiga", "mi marido",
      "mi mujer", "mi pareja de hecho", "mi compañero", "mi compañera", "mi conviviente", "yo misma",
      "yo mismo", "a mí misma", "a mí mismo", "para mí misma", "para mí mismo", "indecisa",
      "indeciso", "no lo he decidido", "aún no he decidido", "todavía no lo he decidido", "todavía no he decidido", "a nadie",
      "no lo sé con seguridad", "todavía no estoy segura", "todavía no estoy seguro", "me quedan dudas", "a mi esposa", "a mi marido",
      "a mi hijo", "a mi padre", "a mi papá", "a mi mamá", "a mi madre", "a mi hermano",
      "a mi hermana", "a mi nieta", "a mi nieto", "no he elegido a nadie", "aún no he escogido", "aún no sé a quién",
      "mi nuera", "mi yerno"
    ],
    "condition": [
      "al terminar el bachillerato", "después de terminar el bachillerato", "tras el bachillerato",
      "si", "si se gradúa", "a condición de que", "termine la carrera", "termine los estudios", "termine sus estudios",
      "se licencie", "cuando cumpla", "en representación de", "por cuenta de", "en nombre de", "para un fideicomiso",
      "a un fideicomiso", "en un fideicomiso", "en fideicomiso", "como fideicomiso", "actuando en nombre de", "actúa en nombre de",
      "al graduarse", "al obtener su título", "al acabar sus estudios", "después de su graduación", "tras su graduación", "después de la graduación",
      "tras la graduación", "en lugar de", "en vez de", "en sustitución de", "para que lo conserve para otra persona"
    ],
    "ineligible": [
      "una acción de", "una acción en", "una sola acción", "valores",
      "vivienda habitual", "vivienda principal", "residencia habitual", "residencia principal",
      "furgoneta de mi empleador", "coche de mi empleador", "vehículo de mi empleador", "plan de jubilación", "cuenta de jubilación",
      "vivienda unifamiliar", "casa adosada", "parcela de terreno", "empresa unipersonal", "mi finca",
      "ahorros para la jubilación", "ahorros de jubilación", "ahorros para el retiro",
      "casa", "participaciones sociales", "participación social", "vehículo de la empresa", "vehículo de la sociedad", "cuenta corriente",
      "cuenta de ahorros", "cuenta de ahorro", "paquete de acciones", "criptoactivos", "criptomonedas", "bitcoines",
      "bitcoins", "cuenta de inversión", "terreno", "parcela", "terreno forestal", "inmueble",
      "bienes inmuebles", "ethereum", "éter", "plan de pensiones", "planes de pensiones", "derecho de pensión",
      "fondo de pensiones", "sociedad limitada", "sociedad anónima", "participación societaria", "participaciones societarias", "participación en la sociedad",
      "acciones de la empresa", "fondos de inversión", "capital de la empresa", "póliza de seguro", "póliza de vida", "seguro de vida",
      "derechos de jubilación", "cuenta en el banco", "cuenta en un banco", "cuenta del banco", "apartamento", "apartamentos",
      "apartamento turístico", "plaza de garaje"
    ],
    "ownership": [
      "me ha prestado", "me prestó", "que tengo prestad", "que tengo prestado", "que tengo prestada",
      "que me alquilaron", "me lo alquilaron", "me la alquilaron", "lo tengo alquilado", "lo poseo junto con", "comparto en propiedad", "compartimos en propiedad", "somos copropietarios",
      "que tengo en alquiler", "que tengo alquilado", "que tengo alquilada", "que alquilé", "alquilado por mí", "alquilada por mí",
      "dado en garantía de un préstamo", "dada en garantía de un préstamo", "como garantía de mi préstamo", "sirve de garantía del préstamo", "pertenece a la empresa",
      "de mi empresa", "de nuestra empresa", "de mi compañía", "de nuestra compañía", "de la empresa para la que trabajo",
      "a plazos", "en cuotas", "a crédito",
      "es propiedad de mi empresa", "es propiedad de la empresa", "es propiedad de nuestra empresa",
      "alquilada", "alquilado", "arrendada", "arrendado", "financiada", "financiado",
      "hipotecada", "hipotecados", "hipotecadas", "con hipoteca", "con una hipoteca", "en hipoteca",
      "sujeto a una hipoteca", "sujeta a una hipoteca", "financiados", "financiadas", "alquilados", "alquiladas",
      "en copropiedad", "no me pertenece", "no son míos", "pertenece a otra persona", "es de otra persona", "de mi empleador",
      "prestado por", "prestada por", "que me prestaron", "que tengo en préstamo", "tomado prestado", "tomada prestada",
      "que tenemos en común", "de la que somos copropietarios", "que poseemos entre los dos", "que aún estoy pagando", "que sigo pagando a plazos", "que alquilo",
      "que alquilamos", "que arriendo", "que arrendamos", "que poseo junto con", "que poseemos conjuntamente", "que tengo en copropiedad",
      "que tenemos en copropiedad", "es propiedad de mi hermana", "es propiedad de mi hermano", "es propiedad de mi madre", "nos pertenece a los dos", "nos pertenece a las dos",
      "en arrendamiento financiero", "me lo prestaron", "me la prestaron", "me los prestaron", "me las prestaron", "me prestó",
      "me prestaron", "me han prestado", "que tengo prestado", "que tengo prestada", "que tenemos prestado", "que tenemos prestada"
    ],
    "pressure": ["estoy siendo coaccionada", "me siento coaccionada", "me siento coaccionado"],
    "animal": [
      "perro", "perra", "gato", "gata", "perros", "perras",
      "gatos", "gatas", "perrita", "perrito", "cachorro", "cachorra",
      "gatito", "gatita", "mascota", "perritas", "perritos", "cachorros",
      "gatitos", "mascotas", "conejo", "conejito", "conejillo de indias", "hámster",
      "periquito", "loro", "gata de interior", "conejos", "conejas", "yegua",
      "yeguas", "caballos", "potro", "potros"
    ]
  },
  "de": {
    "unsure": [
      "unsere Schwester", "unser Bruder", "meine Freundin", "mein Gatte", "meine Gattin", "meine Lebensgefährtin",
      "mein Lebensgefährte", "mich selbst", "ich selber", "mich selber", "ich persönlich", "mich persönlich",
      "ich habe mich noch nicht entschieden", "ich habe mich nicht entschieden", "noch nicht entschieden", "ich weiß es noch nicht", "niemanden", "da bin ich mir nicht sicher",
      "ich bin unsicher", "ich bin noch unschlüssig", "ich weiß es nicht genau", "ich weiss es nicht genau", "meinen sohn", "meine lebensgefährtin",
      "ich habe noch niemanden ausgewählt", "ich habe noch nicht gewählt", "ich schwanke noch", "ich weiß noch nicht wen", "ich weiss noch nicht wen", "meiner tochter",
      "meinem sohn", "meinem kind", "meine schwiegertochter", "mein schwiegersohn"
    ],
    "condition": [
      "nach dem Abitur", "nach dem Schulabschluss",
      "falls", "wenn", "sofern", "in einem Trust", "muss ihn", "muss sie",
      "muss es", "muss den", "muss die", "muss das", "muss dafür", "muss mindestens",
      "in ein treuhandvermögen", "als treuhandvermögen", "treuhänderisch verwalten", "treuhänderisch halten", "in einen trust", "auf rechnung von",
      "handelnd für", "in vertretung für", "als bevollmächtigter von", "als bevollmächtigte von", "nach ihrem abschluss", "sobald sie ihren abschluss hat",
      "nach bestandener prüfung", "nach ihrer bestandenen prüfung", "nach seiner bestandenen prüfung", "nach seinem studienabschluss", "nach ihrem studienabschluss", "nach deren studienabschluss",
      "nach dem studienabschluss", "nach dem schulabschluss"
    ],
    "ownership": [
      "mir das museum geliehen hat", "mir geliehen hat", "mir ausgeliehen wurde", "mir zur leihgabe überlassen wurde",
      "im gemeinsamen eigentum", "in unserem gemeinsamen eigentum", "gehört uns gemeinsam", "steht in gemeinsamem eigentum",
      "im gemeinschaftlichen eigentum", "in gemeinschaftlichem eigentum",
      "als sicherheit für ein darlehen", "als sicherheit für einen kredit", "verpfändet", "als sicherheit hinterlegt", "im eigentum meines arbeitgebers",
      "verpfändete", "verpfändeter", "verpfändetes", "verpfändeten", "verpfändetem",
      "hypothekarisch belastet", "mit einer hypothek belastete", "mit einer hypothek belastetes", "mit einer hypothek belasteten",
      "geleast", "gemietet", "gemieteter", "gemietete", "gemietetes", "gemieteten",
      "gemietetem", "finanziert", "mir nicht gehört", "gehört mir nicht", "nicht mir gehört", "jemand anderem gehört",
      "im eigentum einer anderen person", "geborgt", "ausgeborgt", "ausgeliehen von", "zur leihgabe", "geliehenes",
      "geliehene", "geliehener", "gehört uns gemeinsam", "das wir zusammen besitzen", "den wir zusammen besitzen", "die wir zusammen besitzen",
      "gekauft auf raten", "noch nicht abbezahlt", "noch in raten", "die ich miete", "das ich miete", "den ich miete",
      "die wir mieten", "das wir mieten", "nicht abbezahlt", "nicht abbezahlte", "nicht abbezahlter", "nicht abbezahltes",
      "leasingauto", "leasingwagen", "leasingfahrzeug", "geleaste", "geleaster", "geleastes",
      "geleasten", "geleastem", "mit eigentumsvorbehalt"
    ],
    "pressure": ["ich werde erpresst"],
    "ineligible": [
      "aktie",
      "beteiligung an der gesellschaft", "beteiligung am unternehmen", "beteiligung an meiner firma",
      "anteile an der familienfirma", "anteile an meiner firma", "geschäftsanteile", "gesellschaftsanteile",
      "lieferwagen meines arbeitgebers", "firmenlieferwagen", "firmen-lieferwagen", "wagen meines arbeitgebers", "fahrzeug meines arbeitgebers", "rentenkonto", "rentenkontos", "altersvorsorgekonto",
      "einzelunternehmen", "reihenhaus", "einfamilienhaus", "eigentumswohnung", "mein flurstück",
      "dachgeschosswohnung", "eigentumswohnung", "ferienwohnung", "mietwohnung", "wohnungseigentum",
      "lebensversicherung", "lebensversicherungspolice", "lebensversicherungsvertrag", "lebensversicherungsleistung",
      "altersvorsorge", "altersvorsorgevertrag", "altersvorsorgekonto", "rentenersparnisse",
      "Aktien", "Aktie", "Gesellschaftsanteil", "Geschäftsanteile", "Geschäftsanteil", "GmbH-Anteile",
      "GmbH-Anteil", "Unternehmensanteile", "Firmenwagen", "girokonto", "sparkonto", "tagesgeldkonto",
      "aktienpaket", "wertpapierdepot", "geschäftsanteile", "kryptowährungen", "kryptowerte", "bitcoins",
      "anlagekonto", "grundstück", "grundstücke", "waldgrundstück", "immobilie", "immobilien",
      "ethereum", "ether", "betriebsrente", "betriebsrenten", "pensionsanspruch", "pensionsansprüche",
      "rentenanspruch", "rentenansprüche", "betriebliche altersvorsorge", "betrieblichen altersvorsorge", "gesellschaft mit beschränkter haftung", "gesellschaftsanteil",
      "gesellschaftsanteile", "anteile am unternehmen", "private rentenversicherung", "lebensversicherungspolice", "versicherungsleistung", "versicherungsvertrag",
      "sichteinlage", "vorsorgekonto", "sparguthaben", "eigentumswohnung", "einzimmerwohnung", "ferienwohnung",
      "lebensversicherungsvertrag", "lebensversicherungsverträge", "betriebsrentenanspruch", "betriebsrentenansprüche"
    ],
    "asset": [
      "lebensversicherung", "meine lebensversicherung", "lebensversicherungspolice", "meine lebensversicherungspolice", "gmbh", "meine gmbh",
      "unsere gmbh", "meine ug", "meine ag"
    ],
    "animal": [
      "haustierkaninchen", "hauskaninchen", "zwergkaninchen", "haustierkater",
      "schäferhund", "schäferhunde", "schäferhunden", "schäferhundes", "dackel", "dackels", "golden retriever",
      "hündin", "rüde", "welpe", "kater", "kätzchen", "haustier",
      "hündinnen", "katzen", "katerchen", "welpen", "haustiere", "wohnungskatze",
      "wohnungskater", "hauskatze", "freigängerkatze", "kaninchen", "meerschweinchen", "hamster",
      "wellensittich", "papagei", "haustieren", "hunde", "stute", "stuten",
      "hengst", "hengste", "fohlen", "pferde"
    ]
  },
  "it": {
    "unsure": [
      "nostra sorella", "nostro fratello", "la nostra sorella", "il nostro fratello", "il mio amico", "mia amica",
      "la mia amica", "il mio migliore amico", "la mia migliore amica", "la mia compagna", "il mio compagno", "la mia coniuge",
      "il mio coniuge", "me stessa", "me stesso", "io stessa", "io stesso", "a me stesso",
      "a me stessa", "nessuna persona", "a nessuno", "non ho deciso", "non ho ancora deciso", "non lo so ancora",
      "non saprei con certezza", "non ne sono sicuro", "non ne sono sicura", "sono ancora indeciso", "sono ancora indecisa", "a mia moglie",
      "a mio marito", "il mio convivente", "la mia convivente", "non ho ancora scelto nessuno", "non ho ancora scelto", "non so ancora chi",
      "sto ancora decidendo", "a mio figlio", "a mia figlia", "a mio padre", "a mia madre", "mia nuora",
      "mio genero", "non saprei", "non l'ho ancora scelto", "non l'ho ancora scelta", "non saprei dire chi", "non saprei chi scegliere",
      "non l'ho scelto ancora", "non l'ho scelta ancora"
    ],
    "condition": [
      "dopo la maturità",
      "se", "a condizione che", "finisce gli studi", "finirà gli studi", "finirà l’università", "quando si laurea", "quando si laureano", "quando si diploma", "quando si diplomano", "quando si diplomerà",
      "quando compie", "in un trust", "in un fondo fiduciario", "a un fondo fiduciario", "in amministrazione fiduciaria", "per conto di",
      "in rappresentanza di", "in veste di procuratore", "in veste di procuratrice", "in qualità di delegato di", "in qualità di delegata di", "dopo la sua laurea",
      "una volta ottenuta la laurea", "una volta che si sarà laureato", "una volta che si sarà laureata", "dopo il suo diploma", "dopo il loro diploma", "dopo la laurea",
      "dopo il diploma", "al posto di", "in luogo di", "in sostituzione di", "a nome di", "in nome di"
    ],
    "ownership": [
      "custodisco per conto di", "custodisco per conto del", "custodisco per conto della", "custodisco per conto dell’orchestra", "tengo per conto di", "tengo per conto dell’orchestra", "conservo per conto di",
      "dato in garanzia di un prestito", "data in garanzia di un prestito", "dati in garanzia di un prestito",
      "dato in garanzia del prestito", "data in garanzia del prestito", "a garanzia di un prestito", "gravato da pegno", "gravata da pegno", "di proprietà del mio datore di lavoro",
      "mi ha prestato", "mi ha prestata", "mi hanno prestato", "mi hanno prestata", "in prestito dal", "in prestito dalla",
      "con un finanziamento", "con finanziamento", "con il finanziamento", "finanziata con un prestito",
      "noleggiata", "noleggiato", "in leasing", "a noleggio", "in prestito", "finanziata",
      "non mi appartiene", "non mi appartengono", "non è di mia proprietà", "appartiene a un’altra persona", "è di un’altra persona", "preso in prestito",
      "presa in prestito", "che mi hanno prestato", "che mi è stato prestato", "che mi è stata prestata", "che possediamo insieme", "che possiedo con",
      "che abbiamo in comproprietà", "che sto ancora pagando", "sto pagando a rate", "stiamo pagando a rate", "pago a rate", "pago ancora a rate", "paghiamo a rate", "paghiamo ancora a rate", "comprato a rate", "comprata a rate", "possiedo insieme", "possediamo insieme",
      "posseduto insieme", "posseduta insieme", "siamo comproprietari", "siamo comproprietarie", "che affitto", "che affittiamo",
      "che noleggio", "che noleggiamo", "che è in affitto", "che ho noleggiato"
    ],
    "pressure": ["sono costretta"],
    "ineligible": [
      "un’azione di", "un’azione della", "una singola azione", "titoli",
      "furgone del mio datore di lavoro", "camion del mio datore di lavoro", "auto del mio datore di lavoro", "fondo pensione", "conto pensionistico",
      "villetta a schiera", "casa unifamiliare", "porzione di terreno", "impresa individuale",
      "monolocale", "bilocale", "trilocale", "quadrilocale", "abitazione", "villetta",
      "risparmi per la pensione", "risparmio previdenziale", "risparmio pensionistico",
      "quota societaria", "quote societarie", "auto aziendale", "furgone aziendale", "camion aziendale", "conto corrente", "conto di risparmio", "libretto di risparmio",
      "pacchetto azionario", "portafoglio azionario", "criptoattività", "criptovalute", "bitcoin", "conto d'investimento",
      "terreno", "appezzamento", "proprietà boschiva", "immobile", "immobili", "ethereum",
      "ether", "società a responsabilità limitata", "società per azioni", "società in nome collettivo", "capitale sociale", "quote di partecipazione",
      "conto in banca", "fondi pensione", "fondo pensionistico", "assicurazione sulla vita", "polizza assicurativa", "polizza vita",
      "indennizzo assicurativo", "monolocale", "monolocali", "casa vacanze", "posto auto"
    ],
    "asset": [
      "polizza vita", "la mia polizza vita", "la polizza vita", "polizza sulla vita", "la mia polizza sulla vita", "il mio piano pensionistico",
      "piano pensionistico", "mio piano pensionistico", "fondo pensionistico", "il mio fondo pensionistico", "fondo pensione", "il mio fondo pensione"
    ],
    "animal": [
      "cagna", "cucciolo", "cucciola", "gattino", "gattina", "animale da compagnia",
      "cuccioli", "cagnolina", "cagnolino", "gattini", "gattine", "animali da compagnia",
      "coniglio", "coniglietto", "porcellino d'india", "criceto", "pappagallo", "parrocchetto",
      "gatto da appartamento", "conigli", "coniglie", "cani", "gatti", "animali domestici",
      "criceti", "pappagalli", "cavalla", "cavalle", "cavalli", "stallone",
      "stalloni", "puledri", "pony"
    ]
  },
  "pt": {
    "unsure": [
      "o meu querido pai", "meu querido pai", "a minha querida mãe", "minha querida mãe", "ninguém em particular", "nenhuma pessoa em particular",
      "a nossa irmã", "nossa irmã", "o nosso irmão", "nosso irmão", "a minha amiga", "minha amiga",
      "meu amigo", "a minha companheira", "o meu companheiro", "a minha mulher", "eu mesma", "eu mesmo",
      "a mim mesma", "a mim mesmo", "não faço ideia", "ainda não sei", "não sei ainda", "ainda não decidi",
      "não decidi ainda", "não decidi", "não tenho a certeza disso", "não tenho certeza disso", "ainda estou indecisa", "ainda estou indeciso",
      "ainda não tenho uma resposta", "à minha mulher", "ao meu marido", "o meu companheiro de facto", "ainda não escolhi ninguém", "não escolhi ninguém ainda",
      "ainda não sei quem", "continuo sem saber quem", "ao meu pai", "à minha mãe", "ao meu filho", "à minha filha",
      "a minha nora", "o meu genro", "a minha cunhada", "o meu cunhado", "minha cunhada", "meu cunhado"
    ],
    "trust": [
      "em regime fiduciário", "em regime fiduciario", "sob regime fiduciário", "sob regime fiduciario",
      "em administração fiduciária", "em administracao fiduciaria", "em fideicomisso", "em um fideicomisso",
      "num fideicomisso", "em trust", "em fundo fiduciário", "em um fundo fiduciário"
    ],
    "condition": [
      "depois de concluir o ensino secundário", "depois de concluir o ensino médio",
      "se", "desde que", "terminar o curso", "acabar o curso", "concluir os estudos", "depois de concluir o curso",
      "quando fizer", "num trust", "em um trust", "para um trust", "num fundo fiduciário", "para um fideicomisso",
      "por conta de", "em representação de", "agindo em nome de", "na qualidade de mandatário de", "na qualidade de mandatária de", "depois de ela se formar",
      "após a formatura dela", "quando concluir o curso", "depois da formatura", "depois da graduação", "depois da sua formatura", "depois de se formar",
      "após a sua formatura", "em nome da", "em nome do", "em nome de", "por conta da", "por conta do",
      "em vez de", "no lugar de", "em substituição de", "em substituição do", "em substituição da"
    ],
    "ownership": [
      "em compropriedade",
      "dado em garantia do empréstimo", "dada em garantia do empréstimo", "serve de garantia ao empréstimo", "dado em penhor", "dada em penhor", "pertence ao meu empregador",
      "me emprestou", "me emprestaram", "emprestou-me", "emprestaram-me", "pedi emprestado", "pedi emprestada",
      "que estou a alugar", "que estou alugando", "que aluguei", "que estou a arrendar", "que estou arrendando",
      "alugado", "alugada", "financiado", "financiada", "não me pertence", "não me pertencem",
      "não é minha propriedade", "pertence a outra pessoa", "é de outra pessoa", "emprestado", "emprestada", "que me emprestaram",
      "que tomei emprestado", "que tomei emprestada", "em comodato", "que possuímos em conjunto", "que temos em conjunto", "que ainda estou a pagar",
      "que ainda estou pagando", "comprado em prestações", "comprada em prestações", "que alugo", "que alugamos", "que arrendo",
      "que arrendamos", "sou coproprietária", "sou coproprietário", "somos coproprietários", "somos coproprietárias", "em copropriedade"
    ],
    "pressure": ["estou a ser coagida", "estou a ser forçada"],
    "ineligible": [
      "uma ação da", "uma ação de", "uma ação do", "uma acção da", "uma acção de", "uma acção do",
      "participação na sociedade", "participação na empresa", "participação no capital social",
      "carrinha do meu empregador", "carro do meu empregador", "viatura do meu empregador", "plano de reforma", "conta de reforma", "poupança reforma",
      "moradia em banda", "moradia unifamiliar", "parcela de terreno", "a minha empresa individual",
      "poupanças para a reforma", "poupança para a reforma", "economias para a aposentadoria", "poupanças para a aposentadoria",
      "participação social", "participações sociais", "quota da sociedade", "quotas da sociedade", "veículo da empresa", "conta corrente",
      "conta à ordem", "conta-poupança", "conta poupança", "conta de poupança", "pacote de ações", "carteira de ações", "títulos", "títulos de dívida",
      "criptoativos", "criptomoedas", "bitcoins", "conta de investimento", "terreno", "lote de terreno",
      "propriedade florestal", "imóvel", "imóveis", "ethereum", "éter", "sociedade comercial",
      "sociedade empresária", "sociedade por quotas", "participação societária", "participações societárias", "quotas sociais", "participação no capital social",
      "conta no banco", "conta num banco", "conta em banco", "conta no meu banco", "contas no banco", "conta na caixa",
      "depósito bancário", "fundo de pensões", "fundos de pensões", "fundo de aposentadoria", "fundos de aposentadoria", "reforma mensal",
      "aposentadoria mensal", "valor da minha reforma", "direitos de reforma", "apólice de seguro", "apólice de vida", "benefício de seguro",
      "quota da empresa", "apartamento", "apartamentos", "casa de férias", "vaga de garagem"
    ],
    "animal": [
      "gata", "gatas", "gatinha", "gatinhas", "gatinho", "gatinhos",
      "cadela", "cachorro", "cachorra", "gatinho", "gatinha", "bicho de estimação",
      "animal de companhia", "cadelas", "cachorros", "cachorrinha", "cachorrinho", "gatinhos",
      "animais de companhia", "coelho", "coelhinho", "porquinho-da-índia", "hamster", "periquito",
      "papagaio", "gata de apartamento", "coelhos", "coelhas", "cães", "gatos",
      "gatas", "animais de estimação", "égua", "éguas", "cavalos", "potro",
      "potros", "garanhão", "garanhões", "pônei", "pónei"
    ]
  },
  "nl": {
    "unsure": [
      "onze zus", "onze zuster", "onze broer", "mijn vriendin", "mijn echtgenote", "mijn levensgezellin",
      "mijn levenspartner", "ik zelf", "ikzelf", "mij zelf", "mezelf", "mij persoonlijk",
      "ik heb nog niet gekozen", "ik heb nog niet beslist", "ik weet het nog niet", "geen persoon", "ik weet het niet zeker", "dat weet ik niet zeker",
      "ik ben nog onzeker", "ik weet het nog steeds niet", "aan mijn echtgenote", "aan mijn zoon", "mijn samenwonende partner", "ik heb nog niemand gekozen",
      "ik weet nog niet wie", "ik twijfel nog steeds", "aan mijn vader", "aan mijn moeder", "aan mijn kind", "aan mijn dochter",
      "mijn schoondochter"
    ],
    "condition": [
      "na het eindexamen",
      "als", "mits", "indien", "haar studie afrondt", "zijn studie afrondt", "afstudeert",
      "haar diploma haalt", "zijn diploma haalt", "in een trust", "in een trustfonds", "naar een trust", "in fiduciair beheer",
      "voor rekening van", "als gevolmachtigde van", "als vertegenwoordiger van", "handelend namens", "na haar afstuderen", "na zijn afstuderen",
      "zodra ze haar diploma haalt", "in plaats van", "ter vervanging van", "in ruil voor", "namens", "ten name van"
    ],
    "ownership": [
      "in gezamenlijke eigendom", "in gezamenlijk eigendom",
      "mij heeft uitgeleend", "mij is geleend", "dat ik in bruikleen heb", "aan mij heeft uitgeleend",
      "in pand gegeven voor een lening", "verpand", "verpande", "met hypotheek bezwaard", "met een hypotheek bezwaarde",
      "met een hypotheek is bezwaard", "waarop een hypotheek rust", "waar een hypotheek op rust",
      "als zekerheid voor mijn lening", "tot zekerheid voor een lening", "is eigendom van mijn werkgever", "behoort toe aan mijn werkgever",
      "voor de helft van", "onze gezamenlijke", "onze gedeelde", "gezamenlijk bezit", "geleasete", "geleasede", "geleased", "gehuurde",
      "geleased", "gehuurd", "gehuurde", "geleend", "geleende", "gefinancierd",
      "niet van mij is", "is niet van mij", "niet mijn eigendom", "van iemand anders is", "van iemand anders", "te leen gekregen",
      "die ik heb geleend", "dat ik heb geleend", "geleend van", "dat mij is uitgeleend", "in bruikleen", "die we samen bezitten",
      "die ik samen bezit met", "dat we gezamenlijk bezitten", "die ik nog afbetaal", "gekocht op afbetaling", "die ik huur", "die wij huren",
      "dat ik huur", "dat wij huren", "mede-eigenaar", "mede-eigendom"
    ],
    "ineligible": [
      "aandeel", "één aandeel",
      "belang in de vennootschap", "belang in mijn bedrijf", "eigendomsaandeel in de vennootschap",
      "bestelwagen van mijn werkgever", "bestelbus van mijn werkgever", "auto van mijn werkgever", "pensioenrekening", "pensioenspaarrekening",
      "mijn rijtjeshuis", "mijn vrijstaande woning", "mijn vakantiehuis", "mijn eenmanszaak",
      "pensioenspaargeld", "pensioenspaarrekening", "pensioensparen",
      "aandeel in de onderneming", "aandelen in de onderneming", "bedrijfswagen", "betaalrekening", "spaarrekening", "beleggingsrekening",
      "aandelenpakket", "aandelenportefeuille", "bedrijfsbelang", "cryptovaluta", "cryptomunten", "cryptoactiva",
      "bitcoins", "beleggingsportefeuille", "grondstuk", "perceel", "bosperceel", "onroerend goed",
      "ethereum", "ether", "ouderdomspensioen", "pensioenrechten", "aanvullend pensioen", "besloten vennootschap",
      "naamloze vennootschap", "vennootschapsaandeel", "aandelen in mijn bedrijf", "handelszaak", "onderneming", "levensverzekeringpolis",
      "verzekeringspolis", "verzekeringsuitkering", "pensioenfonds", "lijfrenteaanspraak", "tegoed op mijn rekening", "rekening bij de bank",
      "flatwoning", "studioappartement", "parkeerplaats"
    ],
    "asset": [
      "levensverzekering", "mijn levensverzekering", "de levensverzekering", "levensverzekeringspolis", "mijn overlijdensrisicoverzekering", "flat",
      "mijn flat", "onze flat", "zijn flat", "haar flat", "het appartement", "ons appartement",
      "mijn appartement", "mijn koopappartement", "koopappartement", "mijn huurflat", "ons huis", "mijn woning",
      "onze woning"
    ],
    "animal": [
      "poes", "kater", "kitten", "teef", "teefje", "reutje",
      "puppy", "huisdier", "poezen", "kittens", "pup", "puppies",
      "katertje", "binnenkat", "huiskat", "konijn", "konijntje", "cavia",
      "hamster", "parkiet", "papegaai", "konijnen", "huisdieren", "honden",
      "katten", "parkieten", "merrie", "merries", "hengst", "hengsten",
      "paarden", "pony"
    ]
  },
  "zh-Hans": {
    "condition": [
      "以信托方式", "以信託方式", "交给受托人", "交給受託人", "由受托人保管", "由受託人保管", "作为信托财产", "作為信託財產",
      "如果", "只要", "除非", "毕业后", "条件是", "完成学业后",
      "等她完成学业", "等他完成学业", "年满", "平等地", "平分", "均分",
      "对半分", "等分", "一人一半", "各一半", "均摊", "平均分给",
      "平均分配", "放入信托", "存入信托", "设立信托", "置于信托", "转入信托",
      "信托持有", "信托财产", "委托代管", "代为办理", "代表他人", "作为代理人",
      "以代理人身份", "受托代办", "代为持有", "代管给", "在她毕业后", "在他毕业后",
      "拿到毕业证之后", "等她拿到学位以后", "毕业再给", "毕业后再给", "毕业了才给", "毕业才给",
      "拿到文凭再给", "作为替代", "来代替", "用来替换", "代为保管", "替别人保管"
    ],
    "unsure": [
      "我家那位", "家里那位", "我家小孩", "我的小孩",
      "我姐姐", "我妹妹", "我哥哥", "我弟弟", "我的姐姐", "我的妹妹",
      "我们的姐姐", "我们的妹妹", "我们的哥哥", "我们的弟弟", "我们姐姐", "我们妹妹",
      "我们哥哥", "我们弟弟", "我朋友", "我的好友", "我老公", "我老婆",
      "我对象", "我太太", "我丈夫", "我妻子", "我爱人", "我的爱人",
      "我伴侣", "我先生", "我的先生", "我的太太", "我媳妇", "我的媳妇",
      "我本人", "本人自己", "我自己", "我个人", "我还没决定", "我还没有决定",
      "我还没想好", "我还没有想好", "尚未决定", "自己本人", "我拿不准", "还说不准",
      "我现在还不确定", "我不太确定", "我还不能肯定", "我的同居伴侣", "我的继子", "我的继女",
      "我还没选好", "我尚未作出选择", "我还没选定任何人", "我还不知道选谁", "我还没决定给谁", "我儿媳",
      "我女婿", "我的儿媳", "我的女婿"
    ],
    "ownership": [
      "作为贷款抵押", "作為貸款抵押", "为贷款作担保", "為貸款作擔保", "抵押給銀行", "抵押给银行", "归我的雇主所有", "歸我的僱主所有",
      "各占一半", "各佔一半", "各拥有一半", "各擁有一半",
      "借给我的", "借給我的", "借给我用的", "借給我用的", "借给我使用的",
      "租来的", "贷款买的", "租赁", "共同所有", "不属于我", "不归我所有",
      "非我所有", "不归本人所有", "不是我所有", "归别人所有", "别人的东西", "我没有所有权",
      "借来的", "向别人借的", "别人借给我的", "别人暂借给我", "租借来的", "不是我自己的",
      "我们共同拥有", "我与别人共同拥有", "我们一起买的", "我还在还贷", "我仍在还款", "我还在分期付款",
      "尚未付清", "合伙买", "合伙购", "合资买", "合资购", "一起拥有",
      "一起持有", "共同拥有", "共同持有", "共同购买", "共同购置", "联名持有",
      "联名购买", "合买的", "合购的", "一起买的", "还没还清贷款", "尚未还清贷款",
      "贷款尚未还清", "未还清贷款", "仍在还贷", "还在还贷", "仍在还贷款", "正在还贷款",
      "贷款未清", "贷款仍未结清", "还欠贷款"
    ],
    "ineligible": [
      "有價證券",
      "雇主的货车", "雇主的车辆", "僱主的貨車", "僱主的車輛", "退休账户", "退休賬戶", "退休帳戶", "约克夏犬", "約克夏犬",
      "我的联排房屋", "我的聯排房屋", "我的度假房屋", "我的个体工商户", "我的個體工商戶",
      "菜地", "菜园用地", "菜園用地", "自留地", "农用土地", "農用土地",
      "退休储蓄", "退休儲蓄", "养老储蓄", "養老儲蓄",
      "房子", "房屋", "房产", "股份", "公司车辆", "公司用车",
      "股权", "活期账户", "活期存款", "储蓄账户", "存款账户", "股票账户",
      "股票组合", "持有的股份", "持有的股权", "加密资产", "虚拟货币", "比特币",
      "以太币", "以太坊", "投资账户", "理财账户", "土地使用权", "林地",
      "地块", "不动产", "有限公司", "有限责任公司", "股份有限公司", "合伙企业",
      "合伙份额", "公司份额", "公司权益", "银行存款", "账户余额", "银行理财资金",
      "养老基金", "养老账户", "养老金权益", "保险合同", "人寿保险金", "房地产",
      "公寓产权", "住宅产权", "车位产权"
    ],
    "asset": ["我的寿险保单", "我的人寿保单", "寿险保单", "人寿保单", "我的人寿保险单", "我的寿险", "我的人寿险", "我名下的不动产", "我的不动产", "名下不动产", "不动产"],
    "animal": [
      "宠物", "猫", "狗", "犬", "宠物狗", "宠物猫",
      "母狗", "公狗", "小狗", "狗崽", "母猫", "公猫",
      "小猫", "猫崽", "宠物犬", "兔子", "宠物兔", "鹦鹉",
      "小鹦鹉", "仓鼠", "豚鼠", "荷兰猪", "家养猫", "室内猫",
      "母马", "公马", "小马", "马驹", "兔群", "活体动物"
    ]
  }
};

// A relationship description can have a different possessive or modifier from
// the glossary example. Check the whole label so ordinary names stay available.
const relationshipDescription = {
  en: /^(?:me personally|my own self|i personally|i (?:have not|haven't) decided(?: yet)?|i (?:still )?(?:do not|don't) know(?: yet)?|i(?: am|'m) not (?:completely |entirely |quite )?sure|(?:still )?not (?:completely |entirely |quite )?sure|i (?:have not|haven\x27t) (?:chosen|picked)(?: (?:anyone|one|somebody))?(?: yet)?|i (?:still )?(?:do not|don\x27t) know (?:who|whom) to (?:choose|pick)|no one yet)$|^(?:my|our|his|her|their|your) (?:(?:eldest|oldest|youngest|older|younger|only|adult|minor|grown|grown-up|full-grown|old|current|former|previous|late|twin|step|adopted|biological|favou?rite|beloved) )*(?:daughter|son|child|children|mother|father|mom|dad|(?:half[ -]?)?(?:sister|brother)|wife|husband|spouse|partner|aunt|uncle|grandchild|granddaughter|grandson|niece|nephew|cousin|(?:(?:school|childhood) )?friend|schoolmate|classmate|neighbou?r|colleague|coworker|co-worker|housemate)$|^(?:one of (?:my|our|his|her|your|their) (?:children|daughters|sons|kids|sisters|brothers|siblings|nieces|nephews|cousins|friends|grandchildren))$|^(?:(?:a member|someone|one member) of (?:my|our|his|her|their|your) family|a relative of (?:mine|ours|yours|theirs|hers|his))$|^(?:to )?(?:myself|me personally|me alone)$|^my (?:wife's|husband's|spouse's|partner's) (?:(?:youngest|oldest|eldest|only) )?(?:child|son|daughter) (?:from|of) (?:her|his|their) (?:first|prior|previous) (?:marriage|relationship)$|^(?:only|just) (?:me(?: myself)?|myself|i myself)$/u,
  cs: /^(?:můj|moje|má|náš|naše|jeho|její|jejich) (?:(?:nejstarší|nejmladší|starší|mladší|nevlastní|jediná|jediný|dospěl[áéý]|zletil[áéý]|nezletil[áéý]|adoptovan[áéý]|osvojen[áéý]|biologick[áéý]|současn[áéý]|býval[áéý]|zesnul[áéý]|zemřel[áéý]|dřívější|vlastní|oblíben[áéý]|nejlepší) )*(?:dcera|syn|dítě|sestra(?: dvojče)?|bratr(?: dvojče)?|maminka|máma|matka|otec|táta|tatínek|manželka|manžel|partner|partnerka|teta|strýc|vnučka|vnuk|neteř|synovec|sestřenice|bratranec|kamarád|kamarádka|soused|sousedka|koleg(?:a|yně)|spolubydlící)$|^(?:(?:jeden|jedna|jedno|jednu) z (?:mých|našich|svých|jeho|jejích|jejich) (?:dětí|dcer|synů|sester|bratrů|sourozenců|neteří|synovců|přátel|vnoučat))$|^(?:(?:někdo|někoho|jeden člen|jedna členka) z (?:mé|mojí|naší|své) rodiny|(?:člen|členka) (?:mé|mojí|naší|své) rodiny)$|^(?:mé|mojí|naší|své) (?:(?:starší|mladší|zesnulé|nevlastní) )?(?:matce|mamince|dceři|sestře|manželce|partnerce|kamarádce)$|^(?:mému|mojemu|našemu|svému) (?:otci|tatínkovi|synovi|bratrovi|muži|manželovi|partnerovi|kamarádovi)$|^(?:(?:jedin[áýé]|nejstarší|nejmladší) )?(?:dcera|syn|dítě|děti) (?:mé|mojí|mého|naší|našeho) (?:sestry|bratra|dcery|syna|přítelkyně|přítele)$|^(?:mamince|matce|tatínkovi|otci|sestře|bratrovi)$|^(?:(?:nejmladší|nejstarší|jediné) )?(?:dítě|syn|dcera) (?:mé|mojí) (?:ženy|manželky|partnerky) z (?:(?:jejího )?(?:prvního|předchozího)) (?:manželství|vztahu)$|^(?:(?:jen|jenom|pouze) )?(?:já (?:sám|sama)|jen (?:mně|mne)|mně samotnému|mně samotné)$/u,
  da: /^(?:min|mit|mine|vores|vor|hans|hendes|deres) (?:(?:ældste|yngste|ældre|yngre|eneste|elskede|kære|god(?:t|e)?|faste?|voksen|voksent|voksne|myndig(?:t|e)?|mindreårig(?:t|e)?|adopteret|adopterede|biologisk(?:e)?|gamle|nuværende|tidligere|afdøde|avdøde|bedste|egn(?:e)?|egen) )*(?:datter|søn|barn|børn|søster|bror|mor|far|morfar|mormor|farmor|farfar|(?:yndlings)?(?:niece|nevø|kusine|fætter)|tvillingebror|tvillingesøster|halvbror|halvsøster|lillebror|lillesøster|storebror|storesøster|kone|mand|hustru|ægtemand|ægtefælle|partner|kæreste|samlever|ven|veninde|nabo|kollega|bofælle)$|^(?:(?:en|ét|et) af (?:mine|vore|vores|hans|hendes|deres) (?:børn|døtre|sønner|søstre|brødre|søskende|niecer|nevøer|fætre|kusiner|venner|børnebørn))$|^(?:(?:et medlem|en person|nogen) (?:af|fra|i) (?:min|vores|vor) familie|en slægtning af (?:mig|os))$|^(?:min|vores) (?:søsters|brors|datters|søns|vens) (?:(?:eneste|ældste|yngste) )?(?:datter|søn|barn|børn)$|^(?:min|vores) (?:kones|mands|ægtefælles|partners) (?:(?:yngste|ældste|eneste) )?(?:barn|datter|søn) fra (?:hendes|hans|deres) (?:første|tidligere) (?:ægteskab|forhold)$|^(?:(?:bare|kun|udelukkende) )?(?:mig selv|mig alene|jeg selv)$/u,
  de: /^(?:mein|meine|meinen|unser|unsere|ihr|ihre|sein|seine) (?:(?:ältest|jüngst|groß|klein|älter|jünger|einzig|leiblich|eigen|erwachsen|volljährig|minderjährig|adoptiert|biologisch|jetzig|früher|ehemalig|verstorben|eigen|best)(?:e|er|es|en) )*(?:tochter|sohn|kind|kinder|(?:(?:zwillings|halb)[ -]?)?(?:schwester|bruder)|mutter|vater|ehefrau|ehemann|frau|mann|gatte|gattin|partner|partnerin|enkel|enkelin|(?:lieblings)?(?:nichte|neffe|cousin|cousine)|freund|freundin|nachbar(?:n|in)?|kolleg(?:e|in|en)|mitbewohner(?:in)?)$|^(?:ein(?:er|e|es|en)? (?:meiner|unserer|seiner|ihrer) (?:kinder|töchter|söhne|schwestern|brüder|geschwister|nichten|neffen|enkel|enkelkinder|freunde|freundinnen))$|^(?:ein(?:e|en|em)? (?:mitglied|angehörig(?:e|er|en)) (?:meiner|unserer) familie|jemand(?:en)? aus (?:meiner|unserer) familie)$|^(?:(?:die|der|das) )?(?:(?:einzig|ältest|jüngst)(?:e|er|es) )?(?:tochter|sohn|kind|kinder) (?:meiner|meines|unserer|unseres) (?:schwester|bruders|tochter|sohns|freundin|freundes)$|^(?:(?:das|der|die) )?(?:(?:jüngst|ältest|einzig)(?:e|er|es) )?(?:kind|sohn|tochter) (?:meiner|meines) (?:frau|mannes|ehefrau|ehemanns|partners|partnerin) aus (?:ihrer|seiner) (?:ersten|früheren) (?:ehe|beziehung)$|^(?:(?:nur|allein|ausschließlich) )?(?:ich selbst|mir selbst|mich selbst|ich persönlich)$/u,
  es: /^(?:mi|mis|nuestra|nuestro|nuestras|nuestros|su|sus) (?:(?:única|único|mayor|menor|primer|primera|actual|anteriores?|fallecid[oa]s?|difunt[oa]s?|antigu[oa]s?|ex|propi[oa]s?|favorit[oa]s?) )*(?:hij[oa]s?|(?:medi[oa]s? )?herman[oa]s?|madre|padre|mamá|papá|mujer|marido|espos[oa]|cónyuge|pareja|pareja de hecho|niet[oa]s?|amig[oa]s?|hermanit[oa]s?|sobrin[oa]s?|prim[oa]s?|vecin[oa]s?|compañer[oa]s?(?: de (?:trabajo|piso))?|primogénit[oa]s?|hijastr[oa]s?)(?: (?:gemel[oa]s?|melliz[oa]s?|favorit[oa]s?|preferid[oa]s?|mayor(?:es)?|menor(?:es)?|más (?:grande|joven)|(?:pequeñ|adoptiv|adoptad|adult|biológic)[oa]s?|(?:mayor|menor)(?:es)? de edad))?$|^(?:(?:un[oa]|algun[oa]) de (?:mis|nuestr[oa]s|sus) (?:hij[oa]s|herman[oa]s|sobrin[oa]s|niet[oa]s|prim[oa]s|amig[oa]s))$|^(?:(?:un miembro|una persona|alguien) de (?:mi|nuestra) familia|(?:un|algún) pariente mí[oa])$|^(?:la|el|las|los) (?:(?:únic[oa]|mayor|menor) )?(?:hija|hijo|hijos|hijas) (?:únic[oa] )?de (?:mi|nuestr[oa]) (?:hermana|hermano|hija|hijo|amiga|amigo)$|^(?:(?:el|la) )?(?:hijo|hija|menor) (?:menor |mayor |únic[oa] )?de mi (?:esposa|esposo|mujer|marido|pareja) de su (?:primer|anterior) (?:matrimonio|unión)$|^(?:(?:solo|sólo|solamente|únicamente) )?(?:yo mism[oa]|a mí mism[oa]|yo sol[oa]|a mí sol[oa])$/u,
  et: /^(?:minu|mu|meie|me|tema|ta|nende) (?:(?:vana|vanem|noorem|vanim|noorim|ainus|eakas|surnud|lahkunud|enda|parim|praegune|endine|seaduslik|oma|täiskasvanud|täisealine|alaealine|lapsendatud|bioloogiline) )*(?:lemmik)?(?:tütar|poeg|laps|lapsed|(?:kaksik|pool)?(?:õde|vend)|ema|isa|abikaasa|mees|naine|elukaaslane|lapselaps|õetütar|vennatütar|õepoeg|vennapoeg|nõbu|(?:lapsepõlve|kooli|ülikooli|töö)?(?:sõber|sõbranna)|(?:kooli|klassi|kursuse|ülikooli)kaaslane|naaber|kolleeg|toakaaslane|korterikaaslane)$|^(?:üks (?:mu|minu|meie|ta|tema|nende) (?:lastest|tütardest|poegadest|õdedest|vendadest|õdedest-vendadest|lapselastest|sõpradest))$|^(?:(?:keegi|kedagi) (?:minu|mu|meie) (?:pere|perekonna)st|(?:minu|mu|meie) pereliige)$|^(?:mu|minu|meie) (?:õe|venna|tütre|poja|sõbra) (?:(?:ainus|vanim|noorim|vanem|noorem) )?(?:tütar|poeg|laps|lapsed)$|^(?:mu|minu) (?:naise|mehe|abikaasa|elukaaslase) (?:(?:noorim|vanim|ainus) )?(?:laps|tütar|poeg) (?:tema )?(?:esimesest|eelmisest) (?:abielust|suhtest)$|^(?:(?:ainult|üksnes|vaid) )?(?:mina ise|ma ise|minu enda jaoks|mulle endale)$|^(?:oma|minu|mu|meie) (?:lapsepõlve|kooli|ülikooli|töö)sõbr(?:ale|annale)$/u,
  fi: /^(?:(?:minun|mun|meidän|hänen|oma) )?(?:(?:vanhin|nuorin|ainoa|paras|nykyinen|entinen|laillinen|aikuinen|aikuistunut|täysi-ikäinen|alaikäinen|adoptoitu|biologinen|edesmennyt|kuollut) )*(?:suosikki)?(?:aviomiehe|miehe|aviovaimo|vaimo|aviopuoliso|avopuoliso|puoliso|kumppani|avomiehe|avovaimo|poika|tyttäre|lapse|äiti|isä|velje|kaksoisvelje|velipuole|sisarpuole|siskopuole|pikkuvelje|isovelje|kaksoissisko|kaksoissisare|sisko|pikkusisko|isosisko|sisare|sisarentyttäre|veljentyttäre|sisarenpoika|veljenpoika|serkku|ystävä|naapuri|työkaveri|kollega|kämppäkaveri)(?:ni|mme|nsa|nsä)$|^(?:mun|minun|meidän|hänen) (?:(?:vanhin|nuorin|ainoa|nykyinen|entinen|laillinen|aikuinen|aikuistunut|täysi-ikäinen|alaikäinen|adoptoitu|biologinen) )*(?:suosikki)?(?:tytär|poika|lapsi|äiti|isä|sisko|veli|velipuoli|sisarpuoli|siskopuoli|kaksoissisar|kaksoissisko|kaksoisveli|sisarentytär|veljentytär|sisarenpoika|veljenpoika|serkku|vaimo|mies|aviopuoliso|avopuoliso|puoliso|kumppani|ystävä|naapuri|työkaveri|kollega|kämppäkaveri)$|^(?:yksi (?:minun |meidän )?(?:lapsista|tyttäristä|pojista|siskoista|veljistä|sisaruksista|lapsenlapsista|ystävistä)(?:ni|mme|nsa|nsä))$|^(?:(?:joku|jonkun|jollekin) (?:minun |meidän )?perheestä(?:ni|mme)|(?:minun |meidän )?perheenjäsen(?:eni|emme))$|^(?:(?:minun|meidän|oma) )?(?:edesmennyt|kuollut) (?:aviopuoliso|puoliso|miehe|vaimo|kumppani)(?:ni|mme|nsa|nsä)$|^(?:siskoni|sisareni|veljeni|tyttäreni|poikani|ystäväni) (?:(?:ainoa|vanhin|nuorin) )?(?:tytär|poika|lapsi|lapset)$|^(?:(?:omalle|minun|mun|meidän) )?(?:vaimolle|puolisolle|miehelle|äidille|isälle|siskolle|veljelle|tyttärelle|pojalle|lapselle|ystävälle)(?:ni|mme|nsa|nsä)$|^(?:vaimoni|mieheni|puolisoni|kumppanini) (?:(?:nuorin|vanhin|ainoa) )?(?:lapsi|tytär|poika) hänen (?:ensimmäisestä|edellisestä) (?:avioliitostaan|suhteestaan)$|^(?:(?:vain|ainoastaan) )?(?:minä itse|minulle itselleni|itselleni yksin)$/u,
  fr: /^(?:mon|ma|mes|notre|nos|son|sa|ses|leur|leurs) (?:(?:petit|petite|grand|grande|seul|seule|aîné|aînée|jeune|plus jeune|meilleur|meilleure|actuel|actuelle|ancien|ancienne|défunt|défunte|décédé|décédée|propre) )*(?:fille|fils|enfants?|(?:demi[ -]?)?(?:sœurs?|soeurs?|frères?)|mère|père|maman|papa|épou(?:x|se)|conjoint(?:e)?|mari|femme|compagn(?:on|e)|partenaire|petits?-enfants?|ami(?:e)?s?|neveu(?:x)?|nièces?|voisin(?:e)?s?|collègue(?:s)?|colocataire(?:s)?)(?: (?:jumeau|jumelle|préféré(?:e|es|s)?|favori(?:te|ts|tes|s)?|aîné|aînée|cadet|cadette|majeur|majeure|mineur|mineure|décédé(?:e)?|défunt(?:e)?|plus âgé|plus âgée|plus jeune|adultes?|adopté(?:e|s|es)?|adoptif|adoptive|biologique))?$|^(?:(?:l')?un(?:e)? d(?:e |'entre )(?:mes|nos|ses|leurs) (?:enfants|filles|fils|sœurs|soeurs|frères|petits-enfants|nièces|neveux|amis|amies))$|^(?:(?:un membre|une personne|quelqu'un) de (?:ma|notre) famille|un(?:e)? de (?:mes|nos) proches)$|^(?:la|le|les) (?:(?:seul[ea]?|uniques?|aîn[ée]e?) )?(?:fille|fils|enfants?) (?:uniques? |aîn[ée]e? )?de (?:ma|mon|notre) (?:sœur|soeur|frère|fille|fils|amie?|partenaire)$|^(?:l'|(?:le|la) )(?:(?:plus jeune|plus âgé[e]?|seul[e]?) )?(?:enfant|fille|fils) de (?:mon|ma) (?:épouse|époux|femme|mari|conjoint[e]?) (?:issu[e]? )?de son (?:premier|précédent) (?:mariage|union)$|^(?:(?:seulement|uniquement|juste) )?(?:moi-même|moi seul[e]?|moi personnellement|à moi seul[e]?)$/u,
  hr: /^(?:moj|moja|moje|naš|naša|naše|njegov|njegova|njezin|njezina) (?:(?:najstarij[aei]|najmlađ[aei]|starij[aei]|mlađ[aei]|jedin[aoei]|odrasl[aoie]|punoljetn[aoie]|maloljetn[aoie]|posvojen[aoie]|biološk[aoie]|sadašnj[ai]|bivš[ai]|pokojn[ai]|najbolj[ai]|najdraž[ai]|vlastit[ai]) )*(?:kći|kćer|kćerka|sin|dijete|djeca|(?:polu)?(?:sestra(?: blizanka)?|brat(?: blizanac)?)|majka|otac|mama|tata|suprug|supruga|supružnik|supružnica|bračni drug|partner|partnerica|nećakinja|nećak|rođak|rođakinja|prijatelj|prijateljica|susjed(?:a|ica)?|komšij(?:a|inica)|koleg(?:a|ica)|cimer(?:ica)?)$|^(?:jed(?:an|na|no|nu) od (?:mojih|naših|svojih|njihovih|moje|naše|svoje) (?:djece|kćeri|sinova|sestara|braće|nećakinja|nećaka|unučadi|prijatelja|prijateljica))$|^(?:(?:netko|nekoga|jedan član|jedna članica) iz (?:moje|naše|svoje) obitelji|(?:član|članica) (?:moje|naše|svoje) obitelji)$|^(?:(?:jedin[ai]|najstarij[ai]|najmlađ[ai]) )?(?:kći|sin|dijete|djeca) (?:moje|mojega|mog|svoga|naše|našeg) (?:sestre|brata|kćeri|sina|prijatelja|prijateljice)$|^(?:(?:najmlađ[aei]|najstarij[aei]|jedin[aeio]) )?(?:dijete|sin|kći) (?:moje|mojeg|moga|mog) (?:supruge|supruga|žene|muža|partnera|partnerice) iz (?:njezina|njezinog|njegova|njegovog) (?:prvog|prethodnog) (?:braka|odnosa)$|^(?:(?:samo|jedino|isključivo) )?(?:ja osobno|ja sâm|ja sam|ja sama|meni osobno)$/u,
  is: /^(?:(?:minn|mín|mitt|okkar|hans|hennar) )?(?:(?:(?:eldri|yngri|elsta|elsti|yngsta|yngsti|fullorð(?:in|inn|ið)|lögráða|ólögráða|ættleidd(?:ur|t)?|líffræðileg(?:ur|t)?|besti|besta|núverandi|fyrrverandi|látin(?:n)?|eigin) )*)(?:uppáhalds)?(?:dóttir|sonur|barnið|börnin|(?:tvíbura|hálf)?(?:systir|bróðir)|móðir|mamma|faðir|pabbi|eiginkona|eiginmaður|maki|sambýliskona|sambýlismaður|frænka(?:n)?|frændi|frændinn|systurdóttir|systursonur|bróðurdóttir|bróðursonur|vinur|vinkona|nágrann(?:i|inn)|samstarfsmað(?:ur|urinn)|samstarfskona|herbergisfélag(?:i|inn))(?: (?:minn|mín|mitt|okkar|hans|hennar))(?: sem er (?:fullorð(?:in|inn|ið)|lögráða|ólögráða|ættleidd(?:ur|t)?))?$|^(?:(?:einn|ein|eitt) af (?:börnum|börnunum|dætrum|dætrunum|sonum|sonunum|systrum|systrunum|bræðrum|bræðrunum|systkinum|systkinunum|vinum|vinunum) (?:mínum|minnum|okkar|þeirra))$|^(?:einhver(?:n)? úr fjölskyldu(?:nni)? (?:minni|okkar)|einhver úr (?:minni|okkar) fjölskyldu)$|^(?:(?:einka)?(?:dóttir|sonur)|(?:eina|eini|elsta|elsti|yngsta|yngsti) (?:dóttir|sonur|barn)) (?:systur|bróður|dóttur|sonar|vinar|vinkonu) (?:minnar|míns|okkar)$|^(?:(?:eiginmanni|manni|föður|bróður|syni|vini) (?:mínum|okkar)|(?:eiginkonu|konu|móður|systur|dóttur|vinkonu) (?:minni|okkar))$|^(?:yngsta|elsta|eina) (?:barn|dóttir|sonur) (?:konunnar|mannsins|maka) (?:minnar|míns) úr (?:fyrra|fyrsta|eldra) (?:hjónabandi|sambandi) (?:hennar|hans)$|^(?:(?:bara|aðeins|eingöngu) )?(?:ég sjálf(?:ur)?|mér sjálf(?:um|ri))$|^(?:(?:handa|fyrir|til) )?(?:sjálfri mér|sjálfum mér|sjálfrar mín|sjálfs mín)$/u,
  it: /^(?:(?:il|la|i|le|lo|un|una|uno) )?(?:mio|mia|miei|mie|nostro|nostra|nostri|nostre|suo|sua|suoi|sue) (?:(?:unico|unica|maggiore|minore|primo|prima|attuale|precedente|ex|defunt[oa]|precedent[ei]|legittim[oa]|car[oa]) )*(?:figli[oaie]|bambin[oaie]|sorell[ae]|fratell[oi]|madre|padre|matrigna|patrigno|mamma|papà|moglie|marito|coniuge|compagna|compagno|convivente|partner|nipote|amic[oa]|vicin[oaie]|colleg[aihe]|coinquilin[oaie]|primogenit[oa]|secondogenit[oa]|ultimogenit[oa]|fratellastr[oa]|sorellastr[oa]|figliastr[oa])(?: (?:gemell[oaie]|preferit[oaie]|favorit[oaie]|maggiore|minore|unico|unica|adult[oaie]|maggiorenn[ei]|minorenn[ei]|adottiv[oaie]|adottat[oaie]|biologic[oaie]|più (?:grande|piccol[oa]|giovane|anzian[oa])))?$|^(?:un[oa] (?:de(?:i|lle) (?:miei|mie|nostri|nostre|suoi|sue)) (?:figli[ei]|bambin[ie]|sorelle|fratelli|nipoti|cugin[ei]|amic(?:i|he)))$|^(?:(?:un membro|una persona|qualcuno) della (?:mia|nostra) famiglia|un(?: mio| nostro)? parente)$|^(?:(?:il|la) )?(?:minore|maggiore|più (?:giovane|grande|piccol[oa])) de(?:i|lle) (?:miei|mie|nostri|nostre) (?:(?:due|tre|quattro) )?(?:figl[ie]|bambin[ie]|sorelle|fratelli)$|^(?:(?:l'|il |la |i |le ))?(?:(?:unic[oa]|sol[oa]|prim[oa]|ultim[oa]) )?(?:figlia|figlio|figli|figlie) di (?:mia|mio|nostra|nostro) (?:sorella|fratello|figlia|figlio|amica|amico)$|^(?:(?:il|la) )?(?:figlio|figlia) (?:più (?:giovane|grande) )?di mi[oa] (?:moglie|marito|compagna|compagno) (?:avut[oa] )?dal suo (?:primo|precedente) (?:matrimonio|rapporto)$|^(?:(?:solo|soltanto|unicamente) )?(?:me stess[oa]|io stess[oa]|me sol[oa])$/u,
  mt: /^(?:oħti|oħtna|ħija|ħuna)$|^(?:(?:l-akbar|l-iżgħar|l-aħjar) )?(?:(?:l-|il-|in-|ir-|it-|is-|id-|iz-|iż-))?(?:bint|iben|wild|ulied|tifel|tifla|oħt|ħu|nofs oħt|nofs ħu|omm|missier|mara|raġel|konjuġi|sieħeb|sieħba|neputija|neputi|kuġin|kuġina|ħabib|ħabiba|ġar|ġara|kollega)(?: (?:il-kbir|il-kbira|l-kbir|l-kbira|i?ż-żgħir|i?ż-żgħira|(?:l-)?adult[ai]?|maġġorenni|minuri|adottat[ai]?|favorit[ai]?))? (?:tiegħi|tagħna|tiegħu|tagħha|tagħhom)$|^(?:binti|ibni|oħti|ħija|ommi|missieri|marti|żewġi)(?: (?:t-tewmi(?:ja)?|l-kbir|il-kbir|l-kbira|il-kbira|i?ż-żgħir|i?ż-żgħira|(?:l-)?adult[ai]?|maġġorenni|minuri|adottat[ai]?))?$|^(?:(?:wieħed|waħda) (?:minn (?:ħuti|ulied[ina])|mill-(?:ulied|bniet|subien|aħwa|neputijiet) (?:tiegħi|tagħna|tagħhom)))$|^(?:xi ħadd mill-familja (?:tiegħi|tagħna|tagħhom)|membru tal-familja (?:tiegħi|tagħna))$|^(?:(?:is-|s-)?sieħ(?:eb|ba) ta' (?:ħajti|ħajjitna)|sieħb(?:i|ti))$|^(?:il-ġar|il-ġara) li (?:qabel )?(?:(?:kien|kienet) )?(?:joqgħod|toqgħod|joqgħodu) (?:ħdejja|ħdejna|maġenbi|maġenbna)$|^(?:il-mibki|il-mejjet) (?:żewġi|missieri|ħija)$|^(?:il-mibkija|il-mejta) (?:marti|ommi|oħti)$|^(?:(?:l-|il-)?(?:unika|uniku) )?(?:bint|iben|wild|ulied) (?:ta'|tad-|tal-) ?(?:oħti|ħija|binti|ibni|ħabibti|ħabibi)$|^(?:l-|il-)?(?:iżgħar|akbar|unika?|uniku) (?:wild|tifel|tifla|bint|iben) (?:ta' )?(?:marti|żewġi|sieħbi|sieħbti) mill-(?:ewwel|qabel) (?:żwieġ|relazzjoni) (?:tagħha|tiegħu)$|^(?:jien (?:biss|waħdi|stess)|lili (?:biss|waħdi|nnifsi)|jiena biss)$/u,
  nb: /^(?:min|mi|mitt|mine|vår|vårt|våre|hans|hennes|deres) (?:(?:eldste|yngste|eldre|yngre|eneste|beste|god(?:e|t)?|kjær(?:e|t)?|nåværende|tidligere|avdøde|egen|gamle|voksen|voksent|voksne|myndig(?:e)?|mindreårig(?:e)?|adoptert(?:e)?|biologisk(?:e)?) )*(?:datter|sønn|barn|gutt|jente|søster|bror|mor|far|mamma|pappa|kone|mann|hustru|ektefelle|samboer|partner|(?:favoritt)?(?:niese|nevø|kusine|fetter)|tvillingbror|tvillingsøster|halvbror|halvsøster|lillebror|storebror|lillesøster|storesøster|(?:(?:barndoms|skole|studie)?(?:venn|venninne)|klassekamerat)|nabo|kollega|romkamerat)$|^(?:(?:den|det|de) )?(?:(?:eldste|yngste|eldre|yngre|nåværende|tidligere|gamle|voksne|myndige|mindreårige|adopterte|biologiske) )*(?:datteren|dattera|sønnen|barnet|(?:favoritt)?(?:niesen|niesa|nevøen|kusina|kusinen|fetteren)|søsteren|søstera|broren|tvillingbroren|tvillingsøstera|tvillingsøsteren|halvbroren|halvsøsteren|halvsøstera|lillebroren|storebroren|lillesøsteren|storesøsteren|moren|mora|faren|kona|konen|mannen|ektefellen|samboeren|partneren|naboen|kollegaen|romkameraten) (?:min|mi|mitt|vår|vårt|hans|hennes|deres)$|^(?:(?:en|én|ei|ett) av (?:(?:mine|våre|hans|hennes|deres) (?:barn|døtre|sønner|søstre|brødre|søsken|nieser|nevøer|venner|barnebarn)|(?:barna|døtrene|sønnene|søstrene|brødrene|søsknene|vennene) (?:mine|våre|hans|hennes|deres)))$|^(?:(?:et medlem|en person|noen) (?:av|fra|i) (?:(?:familien min|familien vår)|(?:min|vår) familie)|en slektning av (?:meg|oss))$|^(?:(?:den|det|de) )?(?:(?:eldste|yngste|beste)(?:[ -])?)?(?:(?:ste|foster)[ -]?)?(?:datteren|dattera|sønnen|barnet|søsteren|søstera|broren|moren|faren) (?:min|mi|mitt|vår|vårt|hans|hennes|deres)$|^(?:(?:den|det|de) )?(?:(?:eneste|eldste|yngste) )?(?:datteren|dattera|sønnen|barnet|barna) til (?:søster(?:en|a)|broren|datter(?:en|a)|sønnen|venn(?:en|inna)) (?:min|mi|vår|vårt)$|^(?:(?:den|det) )?(?:eldste|yngste|eneste) av (?:søstrene|brødrene|døtrene|sønnene|barna|søskena|søsknene|vennene) (?:mine|våre|hans|hennes|deres)$|^(?:(?:det|den) )?(?:(?:yngste|eldste|eneste) )?(?:barnet|datteren|sønnen) til (?:kona|konen|mannen|samboeren|ektefellen) (?:mi|min|vår) fra (?:hennes|hans|deres) (?:første|tidligere) (?:ekteskap|forhold)$|^(?:(?:bare|kun|utelukkende) )?(?:meg selv|jeg selv|meg alene|meg personlig)$/u,
  nl: /^(?:mijn|m'n|onze|ons|jouw|je|zijn|z'n|haar|d'r|hun|uw) (?:(?:oudste|jongste|oudere|jongere|enige|eigen|eerste|tweede|pleeg|stief|huidige|wettige|wettelijke|voormalige|vroegere|overleden|beste|favoriete|geliefde|vaste|huidige vaste|volwassen|meerderjarig(?:e)?|minderjarig(?:e)?|geadopteerd(?:e)?|biologisch(?:e)?) )*(?:(?:pleeg|stief)[ -]?)?(?:dochter|zoon|kind|kinderen|(?:half[ -]?)?(?:zus(?:je)?|zuster|broer(?:tje)?)|tweelingzus(?:je)?|tweelingbroer(?:tje)?|moeder|vader|mama|papa|vrouw|man|echtgenoot|echtgenote|partner|levenspartner|kleindochter|kleinzoon|kleinkind|(?:lievelings)?(?:nicht|neef|nichtje|neefje)|vriend|vriendin|buur|buurman|buurvrouw|collega|huisgenoot)$|^(?:(?:een|één) van (?:mijn|m'n|onze|zijn|haar|hun|jouw|je|uw) (?:kinderen|dochters|zonen|zussen|zusters|broers|nichtjes|neefjes|vrienden|vriendinnen|kleinkinderen))$|^(?:(?:een lid|iemand|een persoon) (?:van|uit) (?:mijn|onze) familie|een familielid van (?:mij|ons))$|^(?:de|het) (?:(?:enige|oudste|jongste) )?(?:dochter|zoon|kind|kinderen) van (?:mijn|m'n|onze) (?:zus|zuster|broer|dochter|zoon|vriendin|vriend)$|^(?:ikzelf|mijzelf|mezelf|onszelf|mij persoonlijk|aan mezelf|aan mijzelf)$|^(?:(?:het|de) )?(?:(?:jongste|oudste|enige) )?(?:kind|dochter|zoon) van (?:mijn|onze) (?:vrouw|man|partner|echtgenote|echtgenoot) uit (?:haar|zijn|hun) (?:eerste|vorige) (?:huwelijk|relatie)$|^(?:(?:alleen|enkel|uitsluitend) )?(?:mijzelf|mezelf|ikzelf|mij alleen|mij persoonlijk)$/u,
  pl: /^(?:mój|moja|moje|nasz|nasza|nasze|jego|jej|ich) (?:(?:najstarsz[ay]|najmłodsz[ay]|starsz[ay]|młodsz[ay]|jedyn[ay]|dorosł[aye]|pełnoletni[ae]?|niepełnoletni[ae]?|małoletni[ae]?|adoptowan[aye]|biologiczn[aye]|obecn[aye]|poprzedni[ae]?|był[aye]|dawn[aye]|zmarł[aye]|własn[aye]|najlepsz[aye]|ulubion[aye]) )*(?:córka|syn|dziecko|dzieci|siostra(?: bliźniaczka| przyrodnia)?|brat(?: bliźniak| przyrodni)?|przyrodni brat|przyrodnia siostra|matka|mama|ojciec|tata|żona|mąż|małżonka|małżonek|partner|partnerka|wnuk|wnuczka|siostrzenica|siostrzeniec|bratanica|bratanek|kuzyn|kuzynka|przyjaciel|przyjaciółka|sąsiad|sąsiadka|kolega(?: z pracy)?|koleżanka(?: z pracy)?|współlokator(?:ka)?)$|^(?:jed(?:en|na|no|ną) z (?:moich|naszych|swoich|jego|jej|ich) (?:dzieci|córek|synów|sióstr|braci|siostrzenic|siostrzeńców|bratanic|bratanków|wnuków|przyjaciół))$|^(?:(?:ktoś|kogoś|komuś|jeden członek|jedna członkini) z (?:mojej|naszej|swojej) rodziny|(?:członek|członkini) (?:mojej|naszej|swojej) rodziny)$|^(?:(?:jedyn[ay]|najstarsz[ay]|najmłodsz[ay]) )?(?:córka|syn|dziecko|dzieci) (?:mojej|mojego|naszej|naszego) (?:siostry|brata|córki|syna|przyjaciółki|przyjaciela)$|^(?:(?:najmłodsz[eya]|najstarsz[eya]|jedyn[eya]) )?(?:dziecko|córka|syn) (?:mojej|mojego|naszej|naszego) (?:żony|męża|partnerki|partnera) z (?:jej|jego) (?:pierwszego|wcześniejszego) (?:małżeństwa|związku)$|^(?:(?:tylko|wyłącznie|jedynie) )?(?:ja sam[a]?|mnie sam(?:ego|ą)|mnie osobiście)$|^(?:(?:mojemu|mojemu własnemu|naszemu|swojemu) (?:małżonkowi|mężowi|partnerowi)|(?:mojej|naszej|swojej) (?:małżonce|żonie|partnerce))$/u,
  pt: /^(?:(?:a|o|as|os) )?(?:meu|minha|meus|minhas|nosso|nossa|nossos|nossas|seu|sua|seus|suas) (?:(?:único|única|primeiro|primeira|mais velho|mais velha|mais novo|mais nova|atual|anterior|falecid[oa]|antig[oa]|ex|própri[oa]|favorit[oa]) )*(?:filh[oa]s?|(?:mei[oa][- ]?)?irm(?:ão|ã|ãos|ãs)|mãe|pai|espos[oa]|marido|mulher|cônjuge|companheir[oa]|parceir[oa]|net[oa]s?|amig[oa]s?|sobrinh[oa]s?|rapaz|rapariga|menin[oa]s?|vizinh[oa]s?|colegas?(?: de trabalho)?|companheir[oa] de casa)(?: (?:mais velho|mais velha|mais novo|mais nova|g[êé]me[oa]s?|favorit[oa]s?|preferid[oa]s?|adotiv[oa]s?|adult[oa]s?|maior(?:es)?(?: de idade)?|menor(?:es)?(?: de idade)?|adop?tad[oa]s?|biológic[oa]s?))?$|^(?:um(?:a)? d[oa]s (?:meus|minhas|nossos|nossas|seus|suas) (?:filh[oa]s|irm(?:ãos|ãs)|sobrinh[oa]s|net[oa]s|prim[oa]s|amig[oa]s))$|^(?:(?:um membro|uma pessoa|alguém) da (?:minha|nossa) família|um(?: dos meus| dos nossos)? parente(?:s)?)$|^(?:(?:a|o|as|os) )?(?:(?:únic[oa]|mais velh[oa]|mais nov[oa]) )?(?:filha|filho|filhos|filhas) (?:únic[oa] )?d[ao] (?:minh[ao]|noss[ao]) (?:irmã|irmão|filha|filho|amiga|amigo)$|^(?:(?:o|a) )?(?:filh[oa]|criança) (?:mais (?:nov[oa]|velh[oa]) )?d[oa] minh[ao] (?:mulher|marido|esposa|esposo|companheir[ao]) d[oa] (?:primeir[oa]|anterior) (?:casamento|união) del[ae]$|^(?:(?:só|somente|apenas|unicamente) )?(?:eu mesm[oa]|eu própri[oa]|para mim mesm[oa]|a mim mesm[oa])$/u,
  sk: /^(?:môj|moja|moje|náš|naša|naše|jeho|jej|ich) (?:(?:najstarš(?:ia|ie|í)|najmladš(?:ia|ie|í)|starš(?:ia|ie|í)|mladš(?:ia|ie|í)|jedin[ýá]|dospel[áéý]|plnolet[áéý]|neplnolet[áéý]|malolet[áéý]|milovan[áéý]|adoptovan[áéý]|osvojen[áéý]|biologick[áéý]|súčasn[áéý]|býval[áéý]|predošl[áéý]|zosnul[áéý]|zomrel[áéý]|vlastn[áéý]|najlepš(?:ia|ie|í)|obľúben[áéý]|najobľúbenejš(?:ia|ie|í)) )*(?:dcéra|syn|dieťa|deti|sestra(?: dvojča)?|brat(?: dvojča)?|polorod[áý] (?:sestra|brat)|matka|mama|otec|tato|manžel|manželka|muž|žena|partner|partnerka|vnuk|vnučka|neter|synovec|sesternica|bratranec|kamarát|kamarátka|sused|susedka|kolega|kolegyňa|spolubývajúc[ai])$|^(?:(?:jeden|jedna|jedno|jednu) z (?:mojich|našich|svojich|jeho|jej|ich) (?:detí|dcér|synov|sestier|bratov|súrodencov|neterí|synovcov|vnúčat|priateľov))$|^(?:(?:niekto|niekoho|jeden člen|jedna členka) z (?:mojej|našej|svojej) rodiny|(?:člen|členka) (?:mojej|našej|svojej) rodiny)$|^(?:mojej|našej|svojej) (?:(?:staršej|mladšej|zosnulej|nevlastnej) )?(?:matke|mame|dcére|sestre|manželke|partnerke|priateľke|kamarátke)$|^(?:môjmu|mojemu|nášmu|svojmu) (?:otcovi|synovi|bratovi|manželovi|partnerovi|priateľovi|kamarátovi)$|^(?:mojim|našim|svojim) (?:(?:dvom|trom|štyrom|všetkým|obom) )?(?:deťom|synom|dcéram|priateľom|súrodencom)$|^(?:(?:jedin[áýé]|najstarš(?:ia|í|ie)|najmladš(?:ia|í|ie)) )?(?:dcéra|syn|dieťa|deti) (?:mojej|môjho|nášho|našej) (?:sestry|brata|dcéry|syna|priateľky|priateľa)$|^(?:(?:najmladš(?:ie|í|ia)|najstarš(?:ie|í|ia)|jedin[éýá]) )?(?:dieťa|dcéra|syn) (?:mojej|môjho|našej|nášho) (?:manželky|manžela|partnerky|partnera|ženy|muža) z (?:jej|jeho) (?:prvého|predchádzajúceho) (?:manželstva|vzťahu)$|^(?:(?:len|iba|výhradne) )?(?:ja sám|ja sama|mne osobne|mne samotn(?:ej|ému))$/u,
  sv: /^(?:min|mitt|mina|vår|vårt|våra|hans|hennes|deras) (?:(?:äldsta|yngsta|äldre|yngre|enda|vuxen|vuxet|vuxna|myndig[at]?|minderårig[at]?|adopterad|adopterat|adopterade|biologisk[at]?|äkta|bästa|älskad[ae]?|nuvarande|tidigare|avlidn[ae]|egen) )*(?:dotter|son|barn|syster|bror|mor|far|mamma|pappa|fru|man|hustru|äkteman|make|maka|partner|livskamrat|tvillingbror|tvillingsyster|halvbror|halvsyster|lillebror|storebror|lillasyster|storasyster|sambo|särbo|fästman|fästmö|pojkvän|flickvän|(?:favorit)?(?:systerdotter|systerson|brorsdotter|brorson|syskonbarn|kusin)|vän|väninna|granne|kollega|rumskamrat)(?: som är (?:äldst|yngst|äldre|yngre))?$|^(?:(?:en|ett) av (?:mina|våra|hans|hennes|deras) (?:barn|döttrar|söner|systrar|bröder|syskon|syskonbarn|barnbarn|kusiner|vänner))$|^(?:(?:en medlem|en person|någon) (?:av|i|från) (?:min|vår) familj|en släkting till (?:mig|oss))$|^(?:mamma|pappa|mor|far|bror|syster) (?:själv|själva)$|^(?:min|mitt|vår) (?:systers|brors|dotters|sons|väns) (?:(?:enda|äldsta|yngsta) )?(?:dotter|son|barn)$|^(?:min|vår) (?:frus|mans|partners|makas|makes) (?:(?:yngsta|äldsta|enda) )?(?:barn|dotter|son) från (?:hennes|hans|deras) (?:första|tidigare) (?:äktenskap|förhållande)$|^(?:(?:bara|endast|enbart) )?(?:jag själv|mig själv|mig ensam|mig personligen)$/u,
  "zh-Hans": /^(?:我|我们|他|她|他们|你|你们)(?:的)?(?:[双雙]胞胎的?|[孪孿]生的?|大|小|老|亲|继|长|年迈的?|最小的|最大的|唯一的|最喜[欢歡]的|最疼[爱愛]的|最[亲親]的|最[亲親]近的|最要好的|(?:已(?:经)?)?成年的?|未成年的?|(?:亲生|领养|收养)的?|(?:年纪|年龄|岁数)最[大小]的?|已经去世的?|已故的?|过世的?|已過世的?|同父异母的?|同母异父的?|同父異母的?|同母異父的?|现在的|现任|以前的|前任|原来的|过去的)?(?:女儿|儿子|孩子|侄女|侄子|外甥女|外甥|独生女|独生子(?:女)?|[长長]子|[长長]女|次子|次女|幼子|幼女|女儿们|儿子们|孩子们|姐姐|妹妹|哥哥|弟弟|姐妹|兄弟|母亲|父亲|[养養]父(?:亲|親)?|[养養]母(?:亲|親)?|[养養]子|[养養]女|[继繼]父|[继繼]母|爸爸|妈妈|丈夫|妻子|老公|老婆|爱人|配偶|伴侣|伴侶|另一半|对象|對象|朋友|[邻鄰]居|同事|室友|房客|孙子|孙女|外孙|外孙女)$|^(?:(?:我(?:[们們])?的?)(?:(?:其中)?[一1](?:[个個]|位)(?:女[儿兒]|[儿兒]子|孩子|姐妹|兄弟|[侄姪]女|[侄姪]子|外甥女|外甥|朋友)|(?:女[儿兒]|[儿兒]子|孩子|姐妹|兄弟|[侄姪]女|[侄姪]子|外甥女|外甥|朋友)(?:之一|中的[一1][个個])))$|^(?:(?:我(?:[们們])?家(?:[里裡])?的?(?:[一1])?[个個]人|我(?:[们們])?的?家庭成[员員](?:之一)?|我(?:[们們])?的?[一1][个個]家人|我(?:[们們])?的?某[个個]家人))$|^(?:我家|我)(?:先生|太太)$|^(?:我|我们|我們)(?:的)?(?:姐姐|妹妹|哥哥|弟弟|兄弟|姐妹|女儿|女兒|儿子|兒子|朋友)(?:的)?(?:唯一的|唯一|最年长的|最年長的|最年幼的)?(?:女儿|女兒|儿子|兒子|孩子)$|^(?:我家|我们家|我們家|咱家)(?:的)?(?:大|小|头|頭|二|三|长|長|最小的|最大的)?(?:儿子|兒子|女儿|女兒|孩子|独生子|獨生子|独生女|獨生女|哥哥|姐姐|弟弟|妹妹)$|^(?:我(?:的)?)(?:妻子|丈夫|伴侣|伴侶|配偶)(?:的)?(?:第一次|第一段|前一段|之前的)(?:婚姻|婚事)(?:中|里|裡)?最(?:小|大)的(?:孩子|女儿|女兒|儿子|兒子)$|^(?:(?:只|仅|僅)(?:有|是)?)?(?:我自己|我本人|我一个人|我一個人)$/u,
};

// Match relationship descriptions after the ordinary words for "to" and "for".
// Each remaining phrase still has to match a complete description of the relationship.
const recipientPrefix = {
  en: /^(?:to|for) /u, da: /^(?:til|for) /u, de: /^für /u,
  es: /^(?:a|para) /u, fr: /^(?:à|pour) /u, it: /^(?:(?:a|ad|al|allo|alla|ai|agli|alle|per) |all')/u,
  mt: /^(?:(?:għal|lil) |l(?=(?:il|it|ir|is|id|iz|iż|l)-))/u, nb: /^(?:til|for) /u, nl: /^(?:aan|voor) /u,
  pt: /^(?:a|à|ao|aos|às|para) /u, sv: /^(?:till|åt|för) /u,
  "zh-Hans": /^(?:留[给給]|[给給]|跟|為了|为了)/u,
};
const declinedFamily = {
  cs: /^(?:mému|svému|našemu|jejímu|jeho|jejich) (?:(?:nejstaršímu|nejmladšímu|staršímu|mladšímu|jedinému|nevlastnímu|dospělému|zletilému|nezletilému|adoptovanému|osvojenému) )*(?:dítěti|synovi|vnukovi|manželovi|bratrovi|otci|partnerovi|synovci|bratrovi dvojčeti)$|^(?:mé|své|naší|její|jeho|jejich) (?:(?:nejstarší|nejmladší|starší|mladší|jediné|nevlastní|dospělé|zletilé|nezletilé|adoptované|osvojené) )*(?:dceři|sestře|matce|manželce|vnučce|partnerce|neteři|sestře dvojčeti)$/u,
  de: /^(?:meinem|unserem|seinem|ihrem) (?:(?:ältest|jüngst|älter|jünger|einzig|leiblich|eigen|erwachsen|volljährig|minderjährig|adoptiert|biologisch)en )*(?:kind|sohn|enkel|(?:zwillings)?bruder|vater|mann|ehemann|partner|(?:lieblings)?neffen)$|^(?:meiner|unserer|seiner|ihrer) (?:(?:ältest|jüngst|älter|jünger|einzig|leiblich|eigen|erwachsen|volljährig|minderjährig|adoptiert|biologisch)en )*(?:tochter|mutter|(?:zwillings)?schwester|frau|ehefrau|partnerin|enkelin|(?:lieblings)?nichte)$/u,
  et: /^(?:oma|minu|mu|meie|tema|ta) (?:(?:nooremale|vanemale|noorimale|vanimale|ainsale|täiskasvanud|täisealisele|alaealisele|lapsendatud|bioloogilisele) )*(?:pojale|tütrele|lapsele|lastele|(?:kaksik)?õele|(?:kaksik)?vennale|emale|isale|abikaasale|elukaaslasele)$/u,
  fi: /^(?:(?:minun|mun|meidän|oma|omalle) )?(?:(?:vanhimmalle|nuorimmalle|ainoalle|vanhemmalle|nuoremmalle|nykyiselle|entiselle|lailliselle|aikuiselle|täysi-ikäiselle|alaikäiselle|adoptoidulle|biologiselle) )*(?:lapselle|pojalle|tyttärelle|äidille|isälle|(?:kaksois)?veljelle|(?:kaksois)?sisarelle|kaksoissiskolle|puolisolle|avopuolisolle|kumppanille)(?:ni|mme|nsa|nsä)$/u,
  hr: /^(?:mojemu?|mom|mome|svojemu?|svom|svome|našemu|našem) (?:(?:najstarijem|najmlađem|starijem|mlađem|jedinom|odraslom|punoljetnom|maloljetnom|posvojenom|najdražem) )*(?:djetetu|sinu|ocu|bratu(?: blizancu)?|nećaku|suprugu|partneru)$|^(?:mojoj|svojoj|našoj) (?:(?:najstarijoj|najmlađoj|starijoj|mlađoj|jedinoj|odrasloj|punoljetnoj|maloljetnoj|posvojenoj|najdražoj) )*(?:kćeri|majci|sestri(?: blizanki)?|nećakinji|supruzi|partnerici)$/u,
  is: /^(?:(?:yngri|eldri|elsta|elstu|yngsta|yngstu|eina|einu|fullorð(?:n(?:u|um)|inni)|lögráða|ólögráða|ættleidd(?:u|um|ri)) )*(?:barninu|syni|dóttur|maka|móður|föður|(?:tvíbura)?bróður|(?:tvíbura)?systur|vini|vinkonu) (?:mínu|mínum|minni|okkar)$|^(?:til )?(?:(?:sonar|föður|bróður|frænda|vinar) (?:míns|okkar)|(?:dóttur|móður|systur|frænku|vinkonu) (?:minnar|okkar)|barnsins (?:míns|okkar))$/u,
  pl: /^(?:mojemu|memu|swojemu|swemu|naszemu) (?:(?:najstarszemu|najmłodszemu|starszemu|młodszemu|jedynemu|dorosłemu|pełnoletniemu|niepełnoletniemu|małoletniemu|adoptowanemu|ulubionemu) )*(?:dziecku|synowi|wnukowi|bratu(?: bliźniakowi)?|siostrzeńcowi|bratankowi|ojcu|mężowi|partnerowi|przyjacielowi)$|^(?:mojej|mej|swojej|swej|naszej) (?:(?:najstarszej|najmłodszej|starszej|młodszej|jedynej|dorosłej|pełnoletniej|niepełnoletniej|małoletniej|adoptowanej|ulubionej) )*(?:córce|siostrze(?: bliźniaczce)?|siostrzenicy|bratanicy|mamie|matce|żonie|wnuczce|partnerce|przyjaciółce)$/u,
  sk: /^(?:môjmu|svojmu|nášmu|jeho|jej) (?:(?:najstaršiemu|najmladšiemu|staršiemu|mladšiemu|jedinému|dospelému|plnoletému|neplnoletému|maloletému|adoptovanému|osvojenému) )*(?:dieťaťu|synovi|otcovi|bratovi(?: dvojčaťu)?|manželovi|partnerovi)$|^(?:mojej|svojej|našej|jeho|jej) (?:(?:najstaršej|najmladšej|staršej|mladšej|jedinej|dospelej|plnoletej|neplnoletej|maloletej|adoptovanej|osvojenej) )*(?:dcére|matke|sestre(?: dvojčaťu)?|manželke|partnerke)$/u,
};

// Match complete statements of indecision where a person must be named.
const uncertainRecipient = {
  cs: /^(?:zatím )?(?:ještě )?nevím(?:,)? (?:koho|komu)(?: mám)? (?:vybrat|zvolit|to dát)$|^(?:ještě|dosud|doposud|doteď) jsem (?:si )?nikoho nevybral[ao]?$|^(?:(?:zatím |ještě )?(?:opravdu |vůbec )?(?:nevím|nemám ponětí),? (?:koho|komu)(?: mám)? (?:vybrat|vybrala|vybral|zvolit|uvést|jmenovat|určit))$|^(?:(?:(?:ještě|zatím) )?nemám (?:ještě |zatím )?nikoho na mysli|(?:zatím |ještě )?jsem si nikoho nevybral[ao]?)$|^(?:ještě |zatím )?jsem (?:si )?nevybral[ao]?(?:,)? (?:které|kterého|koho) z (?:mých|svých) (?:dětí|synů|dcer)$|^(?:(?:zatím|ještě|dosud) (?:nikdo|nikoho)|(?:nikdo|nikoho) (?:zatím|ještě)|(?:to |já )?(?:ještě |zatím )?nevím(?: to| to ještě)?)$/u,
  da: /^(?:jeg )?ved (?:endnu |stadig )?ikke(?:,)? hvem jeg (?:skal|vil) vælge$|^(?:jeg har (?:(?:stadig |endnu )?ikke (?:nogen|nogle) (?:i tankerne|i tanker)|ikke valgt nogen(?: endnu)?|(?:endnu )?ingen i tankerne))$|^(?:jeg )?har (?:endnu |stadig )?ikke valgt(?:,)? (?:hvilket|hvem|hvilke|hvilken) af mine (?:børn|sønner|døtre)$/u,
  de: /^ich (?:weiß|weiss) (?:noch |immer noch )?nicht(?:,)? wen ich (?:auswählen|wählen|nehmen) soll$|^(?:mir fällt (?:noch )?niemand ein|ich habe (?:noch )?niemanden im sinn)$|^ich habe (?:noch |immer noch )?nicht (?:entschieden|ausgewählt)(?:,)? (?:welches|welchen|welche|wen) meiner (?:kinder|söhne|töchter)$/u,
  es: /^(?:aún |todavía )?(?:no me he decidid[oa](?: aún| todavía)?|no sé (?:a )?qui[eé]n (?:escoger|elegir))$|^(?:(?:aún |todavía )?no (?:tengo (?:a )?nadie en mente|he elegido (?:a )?nadie)(?: aún| todavía)?)$|^(?:yo )?(?:todavía |aún )?no he (?:elegido|decidido|escogido) (?:a )?(?:cuál|quién) de mis (?:hijos|hijas)(?: todavía| aún)?$/u,
  et: /^(?:ma )?(?:pole|ei ole) veel otsustanud(?:,)? keda valida$|^(?:ma )?ei tea veel(?:,)? keda valida$|^(?:mitte ühelegi (?:inimesele|isikule)|ei kellelegi|mitte kellelegi|ei ühtegi (?:inimest|isikut)|mitte keegi)$|^(?:(?:mul|minul) (?:pole|ei ole) (?:veel )?kedagi (?:meeles|mõttes))$|^(?:ma )?(?:pole|ei ole) (?:veel )?(?:otsustanud|valinud)(?:,)? (?:milline|kelle|keda) (?:mu|minu) (?:lastest|tütardest|poegadest)$/u,
  fi: /^(?:en tiedä|en vielä tiedä) (?:vielä )?(?:ketä|kenet|kenelle) (?:valita|valitsisin|antaa)$|^en ole (?:vielä )?varma(?:,)? (?:ketä|kenet|kenelle) (?:valitsen|valitsisin|nimeän|valita)$|^en (?:vielä )?(?:osaa|voi) (?:vielä )?sanoa,? (?:ketä|kenet|kenelle) (?:haluan|valitsen|valitsisin|nimeän)$|^(?:(?:minulla|mulla) ei ole (?:vielä )?ketään mielessä|ei ole (?:vielä )?ketään mielessä)$|^en ole (?:vielä )?(?:valinnut|päättänyt)(?:,)? (?:kuka|kenet|kenelle|kumpi) (?:lapsistani|pojistani|tyttäristäni)$|^en (?:vielä |edelleenkään )?tiedä (?:kenelle|ketä|kenet)(?: (?:jättäisin|valitsisin|nimetä|valita))?$/u,
  fr: /^je ne sais (?:toujours |encore )?pas(?: encore)? (?:qui choisir|à qui le donner)$|^je n'en sais rien$|^je n'ai (?:encore )?choisi personne(?: pour (?:l'instant|le moment))?$|^j'hésite (?:encore |toujours )?entre (?:deux|plusieurs) personnes$|^aucune idée(?: pour (?:le moment|l'instant))?$|^(?:je ne sais (?:(?:vraiment|toujours) )?pas(?: encore)?|je n'ai pas (?:encore )?décidé(?: encore)? (?:qui (?:choisir|nommer)|à qui le donner))$|^(?:je n'ai (?:encore |toujours )?personne (?:en tête|à l'esprit)|personne ne me vient (?:à l'esprit|en tête)(?: pour l'instant)?)$|^(?:je )?ne sais pas (?:encore )?à qui(?: (?:donner|léguer|le laisser|laisser (?:cela|ce bien)))?$|^je n'ai pas (?:encore )?(?:choisi|décidé) (?:lequel|laquelle|qui) de mes (?:enfants|filles|fils)$|^je suis (?:encore |toujours )?indécis(?:e)?$/u,
  hr: /^(?:još )?nisam odluči[ol](?:a)? (?:još )?koga (?:odabrati|izabrati)$|^sam(?:om(?:e|u)?|oj) sebi$|^(?:nikome(?: od njih)?|nikom(?:e)?(?: od njih)?|ni jednoj osobi|nijednoj osobi|ni jednome od njih|nijednom od njih)$|^(?:(?:još )?nemam (?:još )?nikoga (?:na umu|u mislima)|nitko mi (?:još )?ne pada na pamet)$|^(?:još )?nisam (?:odabral[ao]|odluči[ol][ao]?)(?:,)? (?:koje|kojeg|koju|koga) od (?:svoje|moje) (?:djece|kćeri|sinova)$/u,
  is: /^ég veit ekki (?:enn )?hvern ég (?:á að velja|ætti að velja)$|^ég er (?:enn |ennþá )?í vafa$|^ég er (?:enn |ennþá )?ekki búin(?:n)? að (?:ákveða|velja)(?: þetta| neinn| neina)?$|^(?:mér dettur (?:ennþá )?enginn í hug(?: ennþá)?|ég (?:hef|er) (?:enn |ennþá )?ekki (?:valið neinn|með neinn í huga))$|^ég er (?:enn |ekki enn )?(?:ekki )?búin(?:n)? að velja(?:,)? (?:hvert|hvern|hverja) (?:barnanna|dætra|sona) minna$/u,
  it: /^non (?:lo so ancora|so (?:ancora )?chi (?:scegliere|indicare)(?: ancora)?|saprei chi (?:scegliere|indicare))$|^(?:proprio )?me stess[oa]$|^(?:non ho (?:ancora )?(?:nessuno in mente|in mente nessuno)(?: ancora)?|non mi viene (?:ancora )?in mente nessuno)$|^non ho (?:ancora )?(?:scelto|deciso) (?:quale|chi) de(?:i|lle) mie[io]? (?:figli|figlie)$/u,
  mt: /^(?:għadni )?ma (?:ddeċidejtx|għażiltx|nafx) (?:lil )?min (?:nagħżel|se nagħżel|se nsemmi)$|^(?:għadni )?m'iniex ċert[ai]? (?:lil )?min (?:se )?(?:nagħżel|nsemmi|ninnomina)$|^(?:(?:għadni |għad )?m'għandix? lil ħadd f'moħħi|(?:għadni |għad )?ma għandi lil ħadd f'moħħi)$|^(?:jien )?(?:(?:għadni|għadna) ma għażil(?:tx|niex)) liem[ai] minn ulied(?:i|na)$/u,
  nb: /^jeg har (?:fortsatt |fremdeles |ennå )?ikke bestemt meg(?: ennå)?$|^(?:jeg )?vet (?:ennå |fortsatt )?ikke hvem jeg skal velge$|^jeg har (?:(?:ennå|fortsatt|fremdeles) )?ikke (?:tatt|truffet) (?:en |noen )?(?:avgjørelse|beslutning)(?: ennå)?$|^jeg har (?:(?:ennå|fortsatt|fremdeles) )?ingen (?:bestemt )?i tankene(?: ennå)?$|^(?:jeg )?har (?:ennå |fortsatt |enda )?ikke valgt(?:,)? (?:hvilket|hvilken|hvem) av (?:barna|døtrene|sønnene) (?:mine|våre)$/u,
  nl: /^ik weet (?:nog |nog steeds )?niet wie ik (?:moet|zal) kiezen$|^ik twijfel (?:nog |nog steeds )?(?:over )?wie ik (?:wil|moet|zal) (?:kiezen|noemen)$|^(?:ik heb )?geen idee wie ik (?:wil|moet|zal) (?:kiezen|noemen|benoemen)$|^ik heb (?:nog |nog steeds )?geen idee$|^(?:dat|het) weet ik (?:nog |nog steeds )?niet$|^ik ben er (?:nog |nog steeds )?niet uit$|^(?:ik heb (?:nog |nog steeds )?niemand (?:in gedachten|op het oog)|er schiet me (?:nog |nog steeds )?niemand te binnen)$|^ik heb (?:nog )?niet (?:gekozen|beslist)(?:,)? (?:welk[e]?|wie) van (?:mijn|m'n|onze) (?:kinderen|zonen|dochters)$/u,
  pl: /^(?:wciąż |nadal |jeszcze )?nie wiem(?:,)? kogo (?:mam )?wybrać$|^(?:(?:wciąż |nadal |jeszcze )?nie (?:wiem|jestem (?:jeszcze )?pewn[ay]),? kogo (?:mam )?(?:wybrać|wybrała|wybrał|wskazać|powołać|wyznaczyć))$|^(?:nie mam (?:jeszcze )?nikogo na myśli|nikt nie przychodzi mi (?:jeszcze )?do głowy)$|^(?:jeszcze )?nie (?:wybrał[ea]m|zdecydował[ea]m)(?:,)? (?:które|którego|którą|kogo) z (?:moich|swoich) (?:dzieci|córek|synów)$|^(?:jeszcze |nadal |wciąż )?nie wiem(?: jeszcze)?(?:,)? (?:komu|kogo|któremu)(?: (?:zapisać|wybrać|wskazać))?$/u,
  pt: /^(?:ainda )?estou indecis[oa] quanto a quem escolher$|^(?:ainda )?não sei (?:quem escolher|a quem deixar)$|^(?:(?:ainda )?não tenho ninguém em mente(?: ainda)?|(?:ainda )?não me ocorre ninguém)$|^(?:(?:eu )?(?:ainda )?não (?:me decidi|decidi|escolhi(?: ninguém)?)(?: ainda)?|não faço ideia (?:de )?(?:quem escolher|a quem deixar))$|^(?:eu )?(?:ainda )?não (?:escolhi|decidi) (?:qual|quem) dos meus (?:filhos|filhas)(?: ainda)?$/u,
  sk: /^(?:ešte |stále |zatiaľ )?neviem(?:,)? koho (?:si |mám )?vybrať$|^(?:mňa|mne|seba|sebe) (?:samého|samú|samého|samému|samej|sám|sama)$|^(?:(?:ešte |zatiaľ )?nemám (?:ešte |zatiaľ )?nikoho na mysli|nikto mi (?:ešte )?nenapadá)$|^(?:ešte |zatiaľ |stále )?nemám (?:ešte |zatiaľ )?nikoho vybran(?:ého|ú)$|^(?:som si )?zatiaľ nikoho nevybral[ao]?$|^(?:ešte |zatiaľ )?som (?:si )?nevybral[ao]?(?:,)? (?:ktoré|ktorého|ktorú|koho) z (?:mojich|svojich) (?:detí|synov|dcér)$|^(?:zatiaľ |ešte |stále )?neviem(?:,)? (?:komu|koho)(?: (?:to |ho )?(?:odkázať|zanechať|vybrať|určiť))?$/u,
  sv: /^(?:jag )?vet (?:fortfarande |ännu )?inte vem jag (?:ska|skall) välja$|^(?:jag har (?:ännu |fortfarande )?ingen i åtanke|jag har (?:ännu |fortfarande )?ingen särskild person i tankarna)$|^(?:jag )?har (?:ännu |fortfarande )?inte valt(?:,)? (?:vilket|vilken|vem) av mina (?:barn|döttrar|söner)$/u,
  "zh-Hans": /^(?:我)?(?:还|仍然)?不知道(?:该|应该|要)?(?:选|选择|指定|留给)谁$|^我(?:一时)?(?:还|仍然)?(?:拿不定主意|拿不[准準](?:人[选選]|[选選]誰|[选選]谁))$|^(?:人选|要选谁)(?:还|仍然)?没想好$|^(?:暂时|一时)定不下来$|^(?:我(?:现在|目前|暫時|暂时)?还(?:没有|沒選到|没)(?:选定|選定|选到|想到|想好|決定|决定)(?:任何人|[合适適]+的人|合適人選|合适人选|合适的人)|我还没有想到(?:合适的|任何)人)$|^我(?:还|還)?(?:没|沒)(?:有)?(?:从|從)(?:我(?:的)?|家里(?:的)?)?(?:孩子|女儿|女兒|儿子|兒子)中(?:还|還)?(?:选定|選定|选出|選出|选|選)(?:[一1]?[个個]|谁|誰)$/u,
  en: /^(?:no(?:body| one) (?:comes|springs) to mind(?: yet)?|i (?:have no one|don't have anyone) in mind(?: yet)?)$|^i (?:have not|haven't) (?:yet |still )?(?:picked|chosen|decided) (?:which |which one )of my (?:children|kids|sons|daughters)(?: yet)?$|^(?:no ?one|nobody) (?:in particular|specific)$|^no specific person$|^(?:no one|nobody|not anybody|not anyone) (?:yet|so far|for now|right now)$/u,
};

// Common partner descriptions typed into a recipient name field.
const partnerDescription = {
  en: /^(?:(?:my|our) )?(?:life|domestic|long[- ]?time) partner$/u,
  cs: /^(?:(?:můj|náš) (?:životní partner|druh)|(?:má|moje|naše) (?:životní partnerka|družka)|partnerka mého života)$/u,
  da: /^(?:(?:min|vores) (?:livspartner|livsledsager)|samleveren min)$/u,
  de: /^(?:(?:mein|meine|unser|unsere) (?:lebensgefährt(?:e|in)|lebenspartner(?:in)?|langjährig(?:er|e) partner(?:in)?))$/u,
  es: /^(?:mi|nuestro|nuestra) (?:conviviente|pareja sentimental|compañer[oa] de vida)$/u,
  et: /^(?:minu|mu|meie) elupartner$/u,
  fi: /^(?:(?:minun|meidän) )?(?:elämänkumppani(?:ni|mme)|avokumppani(?:ni|mme))$/u,
  fr: /^(?:(?:mon|ma|notre) )?(?:partenaire de vie|conjoint(?:e)? de fait)$/u,
  hr: /^(?:(?:moj|naš) (?:životni|izvanbračni|nevjenčani) partner|(?:moja|naša) (?:(?:životna|izvanbračna|nevjenčana) partnerica|životna družica))$/u,
  is: /^(?:(?:lífsförunautur|lífsfélagi|félagi) (?:minn|okkar)|(?:lífsförunauti|lífsfélaga) (?:mínum|okkar))$/u,
  it: /^(?:(?:il |la )?(?:mio|mia|nostro|nostra) )?(?:compagn[oa]|partner) di vita$/u,
  mt: /^(?:(?:is-sieħeb|is-sieħba) tal-ħajja (?:tiegħi|tagħna)|(?:sieħbi|sieħbti) ta' ħajti|is-sieħeb li ngħix miegħu|is-sieħba li ngħix magħha)$/u,
  nb: /^(?:(?:min|vår) (?:livspartner|livsledsager)|(?:livspartneren|livsledsageren) (?:min|vår))$/u,
  nl: /^(?:mijn|onze) (?:levensgezel|samenwonende partner)$/u,
  pl: /^(?:(?:mój|nasz) (?:konkubent|współmałżonek|partner życiowy)|(?:moja|nasza) (?:konkubina|współmałżonka|partnerka życiowa)|(?:mojej|naszej) partnerce życiowej)$/u,
  pt: /^(?:(?:o )?(?:meu|nosso) (?:unido de facto|companheiro de (?:vida|facto|fato)|parceiro de vida)|(?:a )?(?:minha|nossa) (?:unida de facto|companheira de (?:vida|facto|fato)|parceira de vida))$/u,
  sk: /^(?:(?:môj|náš) (?:životný partner|partner v domácnosti|druh)|(?:moja|naša) (?:životná partnerka|partnerka v domácnosti|družka))$/u,
  sv: /^(?:min|vår) (?:livspartner|långvariga partner)$/u,
  "zh-Hans": /^(?:(?:我|我们|我們)的(?:生活|[终終]身|同居|人生)伴[侣侶]|和我同居的伴[侣侶]|我生命中的伴[侣侶])$/u,
};

function recipientDescription(value, language) {
  const prefix = recipientPrefix[language];
  return prefix ? value.replace(prefix, "") : value;
}

function isRelationshipDescription(phrase, language) {
  const relationship = recipientDescription(phrase, language);
  return relationshipDescription[language]?.test(relationship) ||
    declinedFamily[language]?.test(phrase) ||
    partnerDescription[language]?.test(relationship) || partnerDescription.en.test(relationship);
}

function describesRelationship(value, language) {
  const matches = phrase => isRelationshipDescription(phrase, language);
  if (matches(value)) return true;

  // Ask for the name alone when a relationship label precedes the name.
  if (language === "zh-Hans") {
    const characters = Array.from(value);
    for (let end = 2; end < characters.length; end++) {
      if (matches(characters.slice(0, end).join(""))) return true;
    }
    return false;
  }
  return [...value.matchAll(/ /g)].some(({index}) => matches(value.slice(0, index)));
}

const chineseGiftTiming = /只有(?:在)?[^\s，。！？]{1,24}(?:才|才能|才会|才會)(?:把|将|將|给|給|送)/u;

// Common clause introductions can precede any name or event. These checks
// apply to keepsake descriptions, where a condition needs a separate route.
const conditionalItem = {
  cs: /(?:^| )(?:(?:až|pokud|dokud|jestliže|ledaže) |za předpokladu,? že |namísto |místo slíben(?:ého|é|ých) |po (?:(?:mém|jeho|její|jejich|vašem|tvém|tvé|svém|své) )?(?:maturitě|státnicích|absolutoriu|promoci|složení (?:závěrečné )?zkoušky|(?:úspěšném )?(?:dokončení|absolvování) (?:vysoké školy|univerzity|studia|školy))(?![\p{L}\p{M}]))|(?:^| )po (?:dokončení|ukončení|absolvování) (?:učňovského studia|studia|vzdělávání|kurzu|odborné přípravy)(?![\p{L}\p{M}])/u,
  da: /(?:^| )(?:hvis|medmindre|når|indtil|så snart) /u,
  de: /(?:^| )(?:wenn|falls|sofern|sobald|solange|bis|es sei denn) |(?:^| )nach (?:dem )?(?:abschluss|beendigung|erfolgreichem abschluss) (?:der|meiner|seiner|ihrer|einer) (?:ausbildung|schulung|lehre|schule|studien)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:muss(?: in (?:der|unserer) familie (?:bleiben|verbleiben)| beim empfänger bleiben))(?![\p{L}\p{M}])/u,
  es: /(?:^| )(?:en (?:lugar|vez) de(?:l)?|siempre que|con tal de que|a menos que|cuando|en cuanto|hasta que) |(?:^| )después de (?:terminar|acabar|concluir|completar) (?:los |mis |sus |el |mi |su )?(?:estudios|formación|curso|carrera|aprendizaje)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:(?:tiene que|debe) (?:quedarse|permanecer) (?:en la familia|con el beneficiario))(?![\p{L}\p{M}])/u,
  et: /(?:^| )(?:niipea kui|juhul kui|senikaua kui|välja arvatud juhul,? kui) |(?:^| )(?:alles )?pärast (?:tema |ta |saaja )?(?:[\p{L}\p{M}-]+|[1-9]\d*\.) sünnipäeva(?![\p{L}\p{M}])/u,
  fi: /(?:^| )(?:kun|mikäli|ellei|heti kun|siihen saakka kunnes) |(?:^| )(?:(?:yliopisto|korkeakoulu)?tutkinnon (?:suorittamisen|valmistumisen) jälkeen|opintojen päätyttyä|valmistumisen jälkeen)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:(?:pitää|täytyy|on pakko) (?:pysyä|säilyä|säilyttää) (?:suvussa|perheessä))(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:jaettavaksi|jaetaan|jakaa|jaa) (?:tasan|tasapuolisesti)(?![\p{L}\p{M}])/u,
  fr: /(?:^| )(?:quand (?:il|elle|ils|elles|on) |dès qu(?:e |')|à moins qu(?:e |')|jusqu'à ce qu(?:e |')|pourvu qu(?:e |')|une fois (?:qu(?:e |')|(?:(?:son|leur|mon|ton|notre|votre) )?diplôme (?:obtenu|reçu)(?![\p{L}\p{M}])))|(?:^| )après (?:la fin de|l'achèvement de) (?:mes|ses|nos|vos|leurs|les) (?:études|formations?|apprentissages?)(?![\p{L}\p{M}])/u,
  hr: /(?:^| )(?:kad|kada|čim|dok|osim ako|pod uvjetom da) |(?:^| )po (?:završetku|okončanju) (?:školovanja|studija|osposobljavanja|tečaja)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:još(?: uvijek)?|i dalje) (?:otplaćujem|plaćam na rate)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:podjednako|jednako|u jednakim dijelovima) (?:mojim|svojim|našim) (?:sinovima|kćerima|djeci)(?![\p{L}\p{M}])/u,
  is: /(?:^| )(?:ef|nema|þegar|um leið og|þar til|þangað til) |(?:^| )að lokn(?:u|um|inni) (?:(?:háskóla|framhalds|grunnskóla)?námi|(?:háskóla|framhalds|grunnskóla)?próf(?:i|um)?|skóla(?:göngu)?)(?![\p{L}\p{M}])|(?:^| )að loknu (?:starfsnámi|iðnnámi|námskeiði)(?![\p{L}\p{M}])/u,
  it: /(?:^| )(?:quando|dopo che|dopo aver|solo nel caso in cui|non appena|a meno che|purché|finché|a patto che) |(?:^| )dopo essersi (?:laureat[oa]|diplomat[oa])(?: |$)|(?:^| )dopo (?:la fine|il completamento) (?:de(?:gli|llo|lla|l) |dei miei |del mio )(?:studi(?:o)?|corso|formazione|apprendistato)(?![\p{L}\p{M}])|(?:^| )(?:al posto de(?:l|lla|i) |anziché |anziche |invece de(?:l|lla|i) )(?:il |la |lo )?(?:lascito|regalo|dono|legato|denaro|contanti)(?![\p{L}\p{M}])/u,
  mt: /(?:^| )(?:meta|sa ma|mindu|kemm-il darba|sakemm|bil-kundizzjoni li|basta|bil-patt li|li (?:jrid|trid) (?:iżomm|jżomm|tilbes|jilbes|tuża|juża)|dment li|wara li|malli|hekk kif) |(?<![\p{L}\p{M}])għadni (?:nħallas bin-nifs|inħallas bin-nifs|nħallas bin-nifsijiet)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:(?:trid|irid|għandha|għandu) ti?bqa['’] (?:fil-familja|għand il-benefiċjarju))(?![\p{L}\p{M}])/u,
  nb: /(?:^| )(?:hvis|dersom|såfremt|med mindre|når|så snart|inntil|så lenge|om (?:hun|han|de|jeg|vi|du)) /u,
  nl: /(?:^| )(?:als|indien|wanneer|zodra|tenzij|totdat|op voorwaarde dat) |(?:^| )nadat (?:ik|hij|zij|die) (?:mijn|zijn|haar|de|een) (?:opleiding|studie|cursus) (?:heb|heeft|hebben)? ?(?:afgerond|voltooid)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:nog|nog steeds) (?:in termijnen )?afbetaal(?:t|de)?(?![\p{L}\p{M}])/u,
  pl: /(?:^| )(?:gdy|kiedy|jeśli|jeżeli|chyba że|dopóki|pod warunkiem że) |(?:^| )po (?:ukończeniu|zakończeniu) (?:szkolenia|kursu|nauki|praktyki|studiów)(?![\p{L}\p{M}])/u,
  pt: /(?:^| )(?:assim que|quando|caso|enquanto|até que|a menos que|contanto que) |(?:^| )depois de (?:concluir|terminar|acabar|completar) (?:a |o |os |as |a minha |o meu )?(?:formação|estudos|curso|aprendizagem)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:(?:tem de|tem que|deve) (?:ficar|permanecer|continuar) (?:na família|com o beneficiário))(?![\p{L}\p{M}])|(?:^| )que (?:el[ea]s?|o beneficiário|a beneficiária) (?:tem de|têm de|tem que|têm que|deve|devem) (?:conservar|guardar|manter|reter)(?![\p{L}\p{M}])/u,
  sk: /(?:^| )(?:ak|len ak|keď|hneď ako|pokiaľ|kým|ibaže) /u,
  sv: /(?:^| )(?:om|när|så snart|såvida inte|tills|förrän|så länge som) |(?:^| )efter (?:sin |hans |hennes |deras )?(?:högskole|universitets|gymnasie)examen(?![\p{L}\p{M}])|(?:^| )efter avslutad(?:e)? (?:universitetsstudier|högskolestudier|studier|utbildning)(?![\p{L}\p{M}])|(?:^| )efter att (?:jag|han|hon|de) (?:(?:har )?(?:slutfört|avslutat|klarat)) (?:utbildningen|kursen|studierna|skolan)(?![\p{L}\p{M}])|(?:^| )såvida (?:hon|han|hen|de|mottagaren) inte (?:redan )?/u,
  "zh-Hans": /若是|倘若|一旦|只要|除非|直到|视情况而定|(?:等|待)[^\s,，、。]{0,12}(?:之后|以后|后再|后才(?:能|会|可|要)?(?:给|送|交|留))|在(?:他|她|受益人)[^\s，。]{0,12}(?:以|之)?后(?:再)?给(?:他|她)?|(?:(?:等到|留到|留待)(?:他|她)[^\s，。]{0,12}(?:时|時)再给)|^(?:让|讓|由)(?:他|她|(?:受益|继承)人)[^，。！？]{0,30}(?:选|選|决定|決定)[^，。！？]{1,28}(?:或|或者|还是|還是)[^，。！？]{1,28}[。]?$/u,
};

// An ownership clause can name the lender or other owner between longer words.
// An ownership statement can identify another owner or a group of owners.
const ownership = {
  en: [/\b(?:belongs? to|(?:(?:is|are) )?(?:still )?owned by) (?<owner>[^,.;!?]+)$|\b(?:that|which) (?<ownerBefore>[^,.;!?]+?) (?:owns?|possess(?:es)?)(?: outright| alone)?$/u, /^(?:(?:only|just|solely|exclusively) )?(?:me|i)(?: (?:alone|only|personally|solely|fully|exclusively|now))?$/u],
  cs: [/patří (?!(?:k|ke|mezi|do) )(?<owner>[^,.;!?]+)$/u, /^(?:(?:jen|jenom|výhradně|pouze) )?(?:mně|mi)(?: samotnému| samotné| osobně)?$/u],
  da: [/tilhører (?<owner>[^,.;!?]+)$/u, /^(?:(?:kun|alene|udelukkende) )?mig(?: alene| personligt)?$/u],
  de: [/gehör(?:t|en) (?!(?:zu|in) )(?<owner>[^,.;!?]+)$|(?<ownerBefore>mir und [^,.;!?]+|(?:meinem|meiner|meinen|unserer|unserem) [\p{L}\p{M}]+ und mir|ihm|ihr|ihnen|euch) gehör(?:t|en)$/u, /^(?:(?:nur|allein|ausschließlich) )?mir(?: allein| persönlich)?$/u],
  es: [/(?:pertenecen?|perteneciente) (?:(?:solo|solamente|únicamente|exclusivamente) )?(?:a|al) (?<owner>[^,.;!?]+)$/u, /^(?:(?:solo|solamente|únicamente|exclusivamente) )?mí(?: sol[oa]| solamente| únicamente)?$/u],
  et: [/kuulu(?:b|vad) (?<owner>[^,.;!?]*le(?: [^,.;!?]+)?)$|^(?<ownerBefore>[^,.;!?]{1,46}?le) kuuluv(?:a[dt]?|aid)? (?=[\p{L}\p{M}])/u, /^(?:(?:vaid|ainult|üksnes|ainuüksi) )?(?:mulle|minule)(?: üksi| ainuüksi)?$/u],
  fi: [/kuulu(?:u|vat) (?<owner>[^,.;!?]*lle(?:ni|si|mme|nne|nsa|nsä)?(?: [^,.;!?]+)?)$/u, /^(?:(?:vain|ainoastaan|yksinomaan) )?minulle(?: yksin| henkilökohtaisesti)?$/u],
  fr: [/(?:appartien(?:t|nent)|appartenant) (?:(?:seulement|exclusivement|uniquement) )?à (?<owner>[^,.;!?]+)$/u, /^(?:(?:seulement|exclusivement|uniquement) )?moi(?: seul[ea]?| personnellement)?$/u],
  hr: [/pripada(?:ju)? (?<owner>[^,.;!?]+)$/u, /^(?:(?:samo|jedino|isključivo) )?meni(?: osobno)?$/u],
  is: [/tilheyr(?:ir|a) (?<owner>[^,.;!?]+)$|(?:^| )sem (?<ownerBefore>[^,.;!?]+) á$|(?<![\p{L}\p{M}])í eigu (?<registeredOwner>[^,.;!?]+)$/u, /^(?:(?:aðeins|eingöngu|einungis) )?(?:mér(?: einum| einni| sjálfum| sjálfri)?|ég|minni)$/u],
  it: [/appart(?:iene|engono) (?:(?:solo|soltanto|unicamente|esclusivamente) )?(?:(?:a|al|alla|allo|ai|agli|alle) |all')(?<owner>[^,.;!?]+)$/u, /^(?:(?:solo|soltanto|unicamente|esclusivamente) )?me(?: soltanto| stess[oa]| sol[oa])?$/u],
  mt: [/(?:(?:[jt]appartjen[iu]|jappartjenu) (?:lil |lill-)|(?:huwa|hija|hi|hu|huma) tal-(?=(?:ġar|ġar[ai]|ġirien|omm|missier|oħt|ħu|ħabib|sieħeb|sid)))(?<owner>[^,.;!?]+)$|(?:^| )proprjetà (?:(?:ta' |t(?:al|ad|as|at|aċ|an|ar)-))?(?<ownerBefore>[^,.;!?]+)$/u, /^(?:lili|lili biss|biss lili|lili waħd[ia]|tiegħi(?: biss| waħd[ia])?)$/u],
  nb: [/(?:tilhører|eies av) (?<owner>[^,.;!?]+)$/u, /^(?:(?:bare|kun|utelukkende) )?meg(?: alene| personlig)?$/u],
  nl: [/(?:(?:behoort|behoren) toe aan |(?:is|zijn) van (?=(?:mij|mijn|m'n|onze|ons|zijn|haar|hun|jouw|uw|de buur|de eigenaar|iemand|een ander)\b))(?<owner>[^,.;!?]+)$|(?:^| )(?:die|dat) (?:(?:enkel|alleen|uitsluitend) )?(?:van|aan) (?<ownerBefore>[^,.;!?]+?) (?:is|zijn|toebehoort|toebehoren)$/u, /^(?:(?:alleen|uitsluitend|enkel) )?mij(?: alleen| persoonlijk)?$/u],
  pl: [/należ(?:y|ą) (?:(?:tylko|wyłącznie|jedynie) )?do (?<owner>[^,.;!?]+)$/u, /^(?:(?:tylko|wyłącznie|jedynie) )?mnie(?: samego| samej| osobiście)?$/u],
  pt: [/pertenc(?:em|e) (?:(?:só|somente|exclusivamente|unicamente) )?(?:a|à|ao|às|aos) (?<owner>[^,.;!?]+)$/u, /^(?:(?:só|somente|exclusivamente|unicamente) )?mim(?: apenas| somente| mesm[oa])?$/u],
  sk: [/patr(?:í|ia) (?!(?:k|ku|medzi|do) )(?<owner>[^,.;!?]+)$/u, /^(?:(?:len|iba|výlučne|výhradne) )?(?:mne|mi)(?: osobne)?$/u],
  sv: [/tillhör (?<owner>[^,.;!?]+)$/u, /^(?:(?:bara|endast|enbart|uteslutande) )?mig(?: ensam| personligen)?$/u],
  "zh-Hans": [/(?:(?:属于|归)(?<owner>[^，。；！？]+?)(?:所有)?$|是(?<namedOwner>(?:只属于)?(?:我(?:自己|一人)?|我们|邻居|我的邻居|别人|他人|房东|我(?:的)?(?:姐姐|妹妹|哥哥|弟弟|父母|父亲|母亲|妻子|丈夫)))的$|^(?<institution>酒店|旅馆|旅館|宾馆|賓館|公司|企业|企業|雇主|房东|房東|邻居|鄰居)所有的(?:那|这|這)?(?:一)?(?:枚|个|個|台|把)?(?:戒指|项链|項鏈|手表|手錶|相机|相機|小提琴|钢琴|鋼琴|吉他|花瓶|画|畫|手镯|手鐲|桌子|椅子)$)/u, /^(?:只|仅)?(?:有)?我(?:自己|一人|个人|单独)?$/u],
};


// A share in an object is different from owning the whole object outright.
const sharedKeepsakeInterest = {
  en: /^(?:my|our) (?:half|share|interest) (?:of|in) (?:our|their|the) |(?:^| )i (?:only |just )?own (?:only |just )?(?:one |a )?half of /u,
  cs: /^(?:moje|má|naše) (?:polovina|půlka|část|podíl) (?:naší|našeho|jejich|na )/u,
  da: /^min og min [\p{L}\p{M}-]+s fælles |^(?:min|vores) (?:halvdel|andel) af |(?:^| )(?:vi|jeg og [^,.;!?]{1,38}|[^,.;!?]{1,38} og jeg) ejer (?:den |det )?(?:i fællesskab|sammen)(?![\p{L}\p{M}])/u,
  de: /^(?:meine|unsere) hälfte (?:unseres?|unserer|des|der) |^(?:mein|unser) anteil (?:an|von) /u,
  es: /^(?:mi|nuestra) (?:mitad|parte) de (?:nuestr[oa]|su|l[ao]|el )|^mi parte del /u,
  et: /^(?:minu|mu|mulle kuuluv|meie) (?:pool|osa) (?:meie|nende|ühisest) /u,
  fi: /^(?:(?:minun|meidän) )?(?:puolikkaa(?:ni|mme)|puoliskoni|osuuteni) (?:yhteisestä|meidän) /u,
  fr: /^(?:ma|notre) (?:moitié|part) (?:de (?:notre|leur|la)|du|des) /u,
  hr: /^(?:moja|naša) (?:polovica|polovina) (?:naše|našeg|njihove|njihova) |^(?:moj|naš) udio u /u,
  is: /^(?:minn|mín|okkar) (?:helmingur|hluti) af |^(?:sameiginleg(?:a|i|u|ur|t)?|samnýtt(?:a|i)?) [\p{L}\p{M}-]+ (?:okkar|þeirra)$/u,
  it: /^(?:la )?(?:mia|nostra) (?:metà|parte|quota) (?:del(?:la|lo|l')? |di )/u,
  mt: /^(?:in-)?nofs tiegħi (?:tad-|tal-|ta' )/u,
  nb: /^(?:min|mi|vår) (?:halvpart|halvdel|andel) (?:av|i) /u,
  nl: /^(?:mijn|onze|m'n) (?:helft|aandeel|deel) (?:van|in) (?:onze|ons|de|het|hun) /u,
  pl: /^(?:moja|nasza) połowa (?:nasz(?:ej|ego|ych)|ich|wspóln(?:ej|ego|ych)) |^(?:mój|nasz) udział w /u,
  pt: /^(?:(?:a|o) )?(?:minha|meu|nossa|nosso) (?:metade|parte|quota) d[oa] (?:noss[oa]|seu|sua) /u,
  sk: /^(?:moja|naša) (?:polovica|časť) (?:našej|nášho|spoločnej|spoločného) |^(?:môj|náš) podiel na /u,
  sv: /^(?:min|vår) (?:halva|andel) (?:av|i) (?:vår|vårt|deras|den|det) |^(?:vår|vårt|våra|deras) gemensamma [\p{L}\p{M}-]+$|(?<![\p{L}\p{M}])gemensamt ägd[at]?(?![\p{L}\p{M}])|(?:^| )(?:vi|jag och [^,.;!?]{1,32}|[^,.;!?]{1,32} och jag) äger (?:den |det )?(?:tillsammans|gemensamt)(?![\p{L}\p{M}])/u,
  "zh-Hans": /(?:共有|共同所有|共同擁有|共同拥有)[^，。]{1,28}(?:份额|份額|一半)/u,
};

function belongsToSomeoneElse(description) {
  // Danish and Norwegian both use tilhører. A sole-owner phrase valid in
  // either language must stay valid when the user switches between them.
  let found = false;
  for (const [predicate, soleOwner] of Object.values(ownership)) {
    const match = predicate.exec(description);
    if (!match) continue;
    const {owner, ownerBefore, namedOwner, registeredOwner, institution} = match.groups;
    if (soleOwner.test(owner ?? namedOwner ?? ownerBefore ?? registeredOwner ?? institution)) return false;
    found = true;
  }
  return found;
}

// Future purchases and a currently pledged item do not establish present outright ownership.
const incompleteKeepsakeOwnership = {
  fi: /(?<![\p{L}\p{M}])(?:yhtiö(?:mme|ni|si|nsä|nne|n)|yritykse(?:mme|ni|si|nsä|nne|n)|koulun|museon|orkesterin) omistam[aeiouäö][\p{L}\p{M}]*(?![\p{L}\p{M}])/u,
  sk: /(?<![\p{L}\p{M}])nie (?:je|sú) (?:môj|moja|moje|moji|v mojom vlastníctve)(?![\p{L}\p{M}])/u,
  en: /(?<![\p{L}\p{M}])(?:i|we) (?:(?:will|shall|plan to|intend to|expect to|am going to|are going to) (?:only |soon |later )?)(?:buy|purchase|receive|acquire|inherit|get)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:i|we)'ll (?:only |soon |later )?(?:buy|purchase|receive|acquire|inherit|get)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:i|we) have (?:yet|still) to (?:buy|purchase|receive|acquire|inherit|get)(?![\p{L}\p{M}])/u,
  cs: /(?<![\p{L}\p{M}])(?:(?:si )?teprve (?:koupím|koupíme|pořídím|pořídíme|zdědím|zdědíme)|(?:si )?(?:hodlám|hodláme|plánuji|plánujeme) (?:koupit|pořídit))(?![\p{L}\p{M}])/u,
  nl: /(?<![\p{L}\p{M}])(?:die|dat) (?:ik|wij|we) (?:pas |nog )?(?:(?:volgend(?:e)?|komend(?:e)?) (?:maand|week|jaar) |later |binnenkort )?(?:nog )?(?:zal|zullen|ga|gaan|wil|willen) (?:kopen|aanschaffen|erven|krijgen)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:die|dat) (?:ik|wij|we) (?:van (?:mijn |onze |m\x27n )?(?:opa|oma|vader|moeder|ouders|tante|oom|broer|zus) )(?:pas |nog )?(?:zal|zullen|ga|gaan|wil|willen) erven(?![\p{L}\p{M}])/u,
  it: /(?<![\p{L}\p{M}])(?:(?:ho|abbiamo|ha|hanno) (?:dato|messo) in pegno|(?:è|sono) (?:ancora )?in pegno)(?![\p{L}\p{M}])/u,
  de: /^(?:(?:der|ein|mein|unser) )?(?:lieferwagen|dienstwagen|firmenwagen|transporter|lastwagen) (?:des|meines|unseres) (?:unternehmens|betriebs|arbeitgebers)$/u,
  es: /(?<![\p{L}\p{M}])(?:comprar|adquirir|recibir|heredar)(?:é|emos)(?![\p{L}\p{M}])/u,
  hr: /(?<![\p{L}\p{M}])(?:založen[aeio]? (?:banci|vjerovniku|za (?:kredit|zajam))|u zalogu)(?![\p{L}\p{M}])/u,
  pt: /(?<![\p{L}\p{M}])(?:que (?:ainda )?(?:tenho|temos) de devolver (?:à|ao|a)|que (?:ainda )?precis(?:o|amos) devolver (?:à|ao|a))(?![\p{L}\p{M}])/u,
};

// The description keeps its original language when the user changes the screen
// language or opens a saved gift. Check explicit denials, rentals and other ownership
// terms in that description even if the current catalog is different.
const disputedOwnership = {
  en: /(?:isn't|aren't|not) (?:solely |entirely |fully )?mine|(?:doesn't|don't|does not|do not) belong to (?:me|us)/u,
  cs: /(?:není|nejsou) (?:má|mé|můj|moje|moji|mojí|v mém vlastnictví)|(?:mi|mně) nepatří|nájemní|(?:pronajat|(?:vy|za)?půjčen)(?:ý|á|é|í|ou|ého|ému|ým|ých|ými)|v pronájmu|na leasing|financov(?:áno|an(?:ý|á|é|ou|ého|ým|ých|ými))|zatížen(?:o|ý|á|é|ou) hypotékou|spoluvlastnictví|spoluvlastněn(?:ý|á|é|ou|ého)|patří mé společnosti/u,
  da: /ikke (?:er )?(?:min|mit|mine)|tilhører ikke mig|lejede|leasede|lejet|leaset|lånt|lånte|på lån|til låns|(?:jeg|vi) lejer|finansieret|finansierede|belånt|belånte|fællesejet|fællesejede|medejerskab|tilhører mit firma/u,
  de: /nicht (?:allein )?mein(?:e|s|es)?(?: eigentum)?|(?:mir nicht|nicht mir) gehör(?:t|en)|gehör(?:t|en) (?:mir nicht|nicht mir)|ich nicht besitze|(?:gemietet|geleast|(?:aus)?geliehen|geborgt)(?:e[rmns]?)?|finanziert(?:e[rmns]?)?|mit einer hypothek belastet(?:e[rmns]?)?|im miteigentum|gehört meiner firma|meiner firma gehört/u,
  es: /no (?:es|son) (?:solo |sólo |exclusivamente )?(?:m[ií][ao]s?|de mi propiedad)|no me pertenecen?|no (?:soy|somos) (?:el |la )?(?:propietari[oa]s?|dueñ[oa]s?)|(?:alquilad|arrendad|rentad|prestad)[ao]s?|en (?:préstamo|alquiler|arrendamiento)|que (?:alquilo|alquilamos|arriendo|arrendamos)|(?:financiad|hipotecad)[ao]s?|de propiedad conjunta|copropiedad|pertenecen? a mi (?:empresa|compañía)/u,
  et: /(?:ei ole|pole) minu(?: oma)?|ei kuulu (?:mulle|minule)|(?:rend|üür)ile võetud|(?:rend|üür|liis)itud|laenatud|laenul|(?:ma|me) (?:rendin|rendime|üürin|üürime)|finantseeritud|hüpoteegiga koormatud|kaasomanikuna|kuulub minu ettevõttele/u,
  fi: /ei (?:ole )?minun|ei kuulu minulle|en omista|(?:vuokra|laina)(?:ttu|tun|tut|ttua|amani|amamme)|vuokralla|lainassa|rahoite(?:ttu|tun|tut)|kiinnite(?:tty|tyn|tyt)|yhteisomistuksessa|kuuluu yritykselleni/u,
  fr: /pas (?:à moi|le mien|la mienne|les mien(?:ne)?s)|(?:ne )?m'appartien(?:t|nent) pas|(?:lou|emprunt|prêt)é(?:es?|s)?|en (?:location|prêt|crédit-bail)|que (?:je loue|nous louons)|(?:financ|hypothéqu)é(?:es?|s)?|en copropriété|appartien(?:t|nent) à mon entreprise/u,
  hr: /(?:nije|nisu) moj[aeio]?|mi ne pripada(?:ju)?|(?:iznajmljen|unajmljen|posuđen|pozajmljen)(?:a|e|i|o|u|og|oga|ih|im|om)?|na posudbi|(?:financiran|hipotekarno opterećen)[aeiou]?|u zajedničkom vlasništvu|pripada(?:ju)? mojoj tvrtki/u,
  is: /ekki (?:minn|mín|mitt|mínir|mínar)|ég á (?:þetta |það |hana |hann )?ekki|tilheyrir mér ekki|leig(?:ður|ð|t|ði|ða|ðu|ðan|ðir|ðar)|að láni|ég leigi|fjármagn(?:að|aður|uð|aða|aðan)|veðsett(?:ur|a|an)?|sameign|tilheyrir fyrirtæki mínu/u,
  it: /non (?:è|e'|sono) (?:solo )?(?:mi[aoei]|di mia proprietà)|non mi appart(?:iene|engono)|(?:noleggiat|affittat)[oaie]|in (?:leasing|affitto|prestito)|a noleggio|che (?:affitto|affittiamo|noleggio|noleggiamo)|(?:finanziat|ipotecat)[oaie]|in comproprietà|appart(?:iene|engono) alla mia azienda/u,
  mt: /(?:mhux|mhix|mhumiex|m'huwiex|m'hijiex) tiegħi|ma [jt]appartjen(?:ix|ux) lili|mikri(?:ja|jin)?|misluf[ai]? lili|b'kera|fuq self|li (?:qed )?nikr(?:i|u)|finanzjat[ai]?|mgħobbi(?:ja)? b'ipoteka|fi sjieda konġunta|[jt]appartjen(?:i|u) lill-kumpanija tiegħi/u,
  nb: /ikke (?:er )?(?:min|mi|mitt|mine)|tilhører ikke meg|leid(?:e)?|leiet|leaset|leasede|lånt|lånte|på lån|(?:jeg|vi) leier|finansierte?|pantsatte?|felles eid|sameide?|tilhører mitt selskap/u,
  nl: /niet van mij|(?:mij niet|niet aan mij) toebeho(?:ort|ren)|(?:behoort|behoren) niet (?:aan mij toe|toe aan mij)|(?:gehuurd|geleend|geleased|geleaset)e?|in bruikleen|(?:ik huur|wij huren)|gefinancierde?|met een hypotheek bezwaarde?|gezamenlijk eigendom|behoort tot mijn bedrijf|tot mijn bedrijf behoort/u,
  pl: /nie (?:jest|są) (?:mój|moja|moje|moi|moją własnością|moją wyłączną własnością)|nie należ(?:y|ą) do mnie|nie jestem (?:jej |jego |ich )?właściciel(?:em|ką)|(?:wynajęt|wynajmowan|(?:wy)?pożyczon|użyczon|leasingowan)(?:y|a|e|ą|ej|ego|emu|ych|ym|ymi)|w leasingu|na użyczeniu|któr[ąey] wynajmuję|finansowan(?:y|a|e|ą|ej|ego|emu|ych|ym|ymi)|obciążon[yaeą] hipoteką|współwłasność|należ(?:y|ą) do mojej firmy/u,
  pt: /n[ãa]o (?:[ée]|s[ãa]o) (?:só )?(?:meus?|minhas?|da minha propriedade)|não me pertencem?|(?:alugad|arrendad|emprestad)[ao]s?|em (?:comodato|aluguer)|que (?:alugo|alugamos|arrendo|arrendamos)|(?:financiad|hipotecad)[ao]s?|propriedade conjunta|em copropriedade|pertencem? à minha empresa/u,
  sk: /nie (?:je|sú) (?:môj|moja|moje|moji|v mojom vlastníctve)|mi nepatr(?:í|ia)|(?:prenajat|(?:vy)?požičan)(?:ý|á|é|í|ú|ého|ej|ému|ým|ých|ými)|v (?:prenájme|nájme)|si prenajímam(?:e)?|financovan[ýáéú]|zaťažen[ýáéú] hypotékou|v spoluvlastníctve|spoluvlastníck[yaeu]|patrí mojej spoločnosti/u,
  sv: /inte (?:är )?(?:min|mitt|mina)|tillhör inte mig|hyr(?:d|da|t)|(?:leas|lån)(?:ad|ade|at)|på lån|(?:jag|vi) hyr|(?:finansier|belån)(?:ad|at|ade)|(?:gemensamt |del|sam)äg(?:d|t|da)|tillhör mitt företag/u,
};
const disputedKeepsake = new RegExp(
  "(?<![\\p{L}\\p{M}\\p{N}_])(?:"+Object.values(disputedOwnership).map(re=>re.source).join("|")+")(?![\\p{L}\\p{M}\\p{N}_])", "u",
);
const chineseDisputedKeepsake = /不是我(?:自己)?的|不(?:属于|屬於)我|不(?:归|歸)(?:本人|我)所有|(?:非|不是)我所有|我没有所有权|(?:租用|租赁|租賃|租来|租來|租借来|租借來|借来|借來)的|借用中|已融资|已抵押|共同拥有|共有|属于我的公司|屬於我的公司/u;

// Look for an outstanding purchase loan, including unsecured financing.
// The item may have been described in any edition before a language switch.
// Use phrases about active borrowing. A loan that is paid off is not enough.
const outstandingLoans = {
  en: /(?:on credit|on finance) (?:that |which )?(?:i|we) (?:am |are )?still (?:repay(?:ing)?|paying (?:off|for))|(?:i(?:'m| am)?|we(?:'re| are)?) still (?:repay(?:ing)?|making payments (?:on|for))/u,
  cs: /(?:s |se )(?:dosud |ještě |stále )?nesplacen(?:ým úvěrem|ou půjčkou)|(?:ještě|stále) splácí(?:m|me) (?:půjčku|úvěr)/u,
  da: /med (?:et )?(?:ubetalt|udestående) lån|(?:jeg|vi) (?:stadig|fortsat) betaler af på (?:et lån|lånet)/u,
  de: /mit (?:einem )?(?:noch )?(?:laufenden|offenen) (?:kredit|darlehen)|(?:ich|wir) noch (?:einen kredit|ein darlehen|den kredit|das darlehen) (?:abbezahl|zurückzahl|abzahl)(?:e|en)/u,
  es: /con (?:un )?(?:préstamo|crédito) (?:aún |todavía )?(?:pendiente|sin pagar)|(?:todavía|aún) (?:estoy |estamos )?pagando (?:un|el) (?:préstamo|crédito)|(?:sigo|seguimos) pagando (?:un|el) (?:préstamo|crédito)/u,
  et: /(?:ostu)?laen on (?:veel )?tasumata|(?:ostu)?laenu (?:ma |me )?(?:ikka )?veel tagasi maksa(?:n|me)/u,
  fi: /(?:on )?vielä (?:osto)?lainaa maksamatta|(?:osto)?lainaa maksa(?:n|mme) (?:edelleen|vielä) takaisin/u,
  fr: /(?:avec|par) (?:un |le |mon |notre )?(?:prêt|crédit|emprunt)(?: personnel| bancaire| à la consommation)? (?:encore |toujours )?(?:en cours|à rembourser|non remboursé|non soldé)|(?:je rembourse|nous remboursons) (?:encore|toujours) (?:un|le|mon|notre) (?:prêt|crédit|emprunt)|dont (?:le |mon |notre )?(?:prêt|crédit|emprunt) (?:est (?:encore |toujours )?en cours|n'est pas (?:encore )?(?:remboursé|soldé))/u,
  hr: /s(?:a)? (?:još )?neotplaćenim (?:kreditom|zajmom)|još otplaćuje(?:m|mo) (?:zajam|kredit)/u,
  is: /(?:ógreitt|útistandandi) lán|(?:ég er|við erum) enn að (?:greiða|borga) af (?:láni|láninu)/u,
  it: /con (?:un |il )?(?:prestito|finanziamento) (?:ancora )?(?:da rimborsare|in corso|da pagare)|(?:sto|stiamo) ancora pagando (?:le rate del |il |un )(?:prestito|finanziamento)/u,
  mt: /self li għadu ma tħallasx(?: kollu)?|(?:għadni nħallas|għadna nħallsu) (?:is-)?self/u,
  nb: /med (?:et )?(?:utestående|ubetalt) lån|(?:jeg|vi) (?:fortsatt|fremdeles) betaler (?:ned|på) (?:et lån|lånet)/u,
  nl: /met (?:een )?(?:nog )?openstaande lening|(?:ik|wij|we) nog (?:een|de) lening (?:afbetaal|afbetalen|aflos|aflossen)/u,
  pl: /z (?:jeszcze )?niespłacon(?:ym kredytem|ą pożyczką)|(?:nadal|wciąż|jeszcze) spłaca(?:m|my) (?:pożyczkę|kredyt)/u,
  pt: /com (?:um )?(?:empréstimo|crédito) (?:ainda )?(?:por liquidar|em curso|por pagar)|ainda (?:estou|estamos) (?:a pagar|pagando) (?:um|o) (?:empréstimo|crédito)/u,
  sk: /s (?:ešte |stále )?nesplaten(?:ým úverom|ou pôžičkou)|(?:ešte|stále) spláca(?:m|me) (?:pôžičku|úver)/u,
  sv: /med (?:ett )?(?:obetalt|utestående) lån|(?:jag|vi) (?:fortfarande|alltjämt) betalar (?:av|på) (?:ett lån|lånet)/u,
};
const activePurchaseLoan = new RegExp(
  "(?<![\\p{L}\\p{M}\\p{N}_])(?:" + Object.values(outstandingLoans).map(re => re.source).join("|") + ")(?![\\p{L}\\p{M}\\p{N}_])", "u",
);
const chinesePurchaseLoan = /(?:还在|仍在|尚在|正在)(?:偿还|归还|还)(?:购[表车物]|购买|个人|消费)?贷款|(?:贷款|借款)(?:尚未|还未|仍未|还没)(?:还清|结清|付清)/u;

// Explicit loan clauses still disqualify the keepsake after an edition change
// or when an earlier draft is validated by the account service.
const loanClauses = [
  /(?:lent|loaned) (?:it )?(?:to )?(?:me|us)|(?:i|we) (?:have )?borrowed (?:it )?from/u,
  /(?:mi|nám) (?:ji |je |ho )?půjči(?:l[ao]?|li)|půjči(?:l[ao]?|li) (?:mi|nám)|(?:jsem|jsme) si (?:ji |je |ho )?(?:vy)?půjči(?:l[ao]?|li)/u,
  /lån(?:te|er|t) (?:ud til )?(?:mig|os)|(?:jeg|vi) (?:har )?lån(?:te|er|t) (?:den |det )?(?:af|hos)|udlånt til (?:mig|os)/u,
  /(?:mir|uns)(?: [\p{L}\p{M}-]+){0,5} (?:aus)?geliehen|(?:ich|wir) von(?: [\p{L}\p{M}-]+){1,5} (?:aus)?geliehen/u,
  /(?:me|nos) (?:lo |la |los |las )?(?:prest(?:ó|aron|a|an)|(?:ha|han) prestado)|(?:tomé|tomamos|pedí|pedimos) prestad[oa]s?/u,
  /(?:mulle|minule|meile) laena(?:s|ti|b|nud)|laena(?:sin|sime) [\p{L}\p{M}-]+lt|[\p{L}\p{M}-]+lt laena(?:sin|sime|tud)/u,
  /lainas(?:i|ivat|it|itte) (?:minulle|meille)|(?:minulle|meille) lainas(?:i|ivat)|lainas(?:in|imme)(?: [\p{L}\p{M}-]+){0,2} [\p{L}\p{M}-]+lt[äa](?:ni|mme)?/u,
  /(?:m'(?:a|ont|avait|avaient)|nous (?:a|ont|avait|avaient)) prêté(?:es?|s)?|me prête(?:nt)?|(?:j'ai|nous avons) emprunté(?:es?|s)?/u,
  /(?:mi|nam) (?:je|su)(?: [\p{L}\p{M}-]+){0,4} posudi(?:o|la|li|le)|posudi(?:o|la|li|le) (?:mi|nam)|(?:sam|smo) posudi(?:o|la|li|le) od/u,
  /lánað(?:i|u)? (?:mér|okkur)|(?:mér|okkur) lánað(?:i|u)?|(?:fékk|fengum|fengið) (?:hana |hann |það )?lánað(?:an|a|ar|ir|ið)?|tók(?:um)? (?:hana |hann |það )?að láni/u,
  /(?:(?:mi|ci) (?:ha|hanno|aveva|avevano)|(?:me|ce) l'(?:ha|hanno|aveva|avevano)) prestat[oaie]|(?:ho|abbiamo) pres[oaie] in prestito/u,
  /sellf(?:it|et|u)?l(?:i|na)|sellefl(?:i|na)|(?:is|s)?sellift[^,.;!?]{0,35} mingħand/u,
  /lån(?:te|er|t) (?:ut til |til )?(?:meg|oss)|(?:jeg|vi) (?:har )?lån(?:te|er|t) (?:den |det )?(?:av|fra|hos)/u,
  /(?:mij|me|ons) (?:(?:heeft|hebben|had|hadden|is|werd) (?:uit)?geleend|(?:uit)?leende(?:n)?)|(?:ik|we|wij) van(?: [\p{L}\p{M}-]+){1,5} (?:heb|hebben|had) geleend/u,
  /(?:wy)?pożyczy(?:ł[ao]?|li|ły) (?:mi|nam)|(?:mi|nam) (?:wy)?pożyczy(?:ł[ao]?|li|ły)|(?:wy)?pożyczy(?:łem|łam|liśmy|łyśmy) (?:ją |je |go )?od/u,
  /(?:me|nos) emprest(?:ou|aram|a|am)|emprest(?:ou|aram|a|am)-(?:me|nos)|(?:pedi|pedimos|peguei|pegamos|tomei|tomamos) emprestad[oa]s?/u,
  /(?:mi|nám) (?:ju |ich |ho )?požič(?:al[oa]?|ali)|požič(?:al[oa]?|ali) (?:mi|nám)|(?:som|sme) si (?:ju |ich |ho )?požič(?:al[oa]?|ali)/u,
  /lån(?:ade|at|ar) ut till (?:mig|oss)|(?:jag|vi) (?:har )?lån(?:ade|at|ar) (?:den |det )?(?:av|från)/u,
];
const borrowedKeepsake = new RegExp(
  "(?<![\\p{L}\\p{M}])(?:"+loanClauses.map(pattern=>pattern.source).join("|")+")(?![\\p{L}\\p{M}])", "u",
);
const chineseBorrowedKeepsake = /(?:借给|借給)(?:我们|我們|我)(?:的|用)|(?:我|我们|我們)(?:从|從|向|跟)[^，。 ]{1,12}借(?:来的|來的|到|了)|(?:我|我们|我們)借(?:来|來)的/u;

const icelandicOwnership = [
  /(?:^| )ég á (?:þetta |þá |þann |það )?ekki sjálf(?:ur|t)?(?![\p{L}\p{M}])/u,
  /ég á [^,.;]{1,52} með (?:maka|systur|bróður|syni|dóttur|móður|föður|konu|manni|öðrum|einhverjum|henni|honum|þeim)(?![\p{L}\p{M}])/u,
  /(?:sem )?(?:fyrirtækið|félagið) (?:mitt|okkar|hans|hennar|þeirra) (?:á|keypti)(?![\p{L}\p{M}])/u,
];

// A plain description of an animal is excluded. A photograph, toy or piece
// of art depicting an animal is a keepsake if the other gift checks pass.
const depictionHead = {
  en: /^(?:(?:a|an|the|(?:my|our)(?: own)?) )?(?:(?:porcelain|ceramic|wooden|framed|small|antique|glazed|painted|handmade|hand-carved|bronze|gold|silver|dog|cat|horse|mare|pony|donkey|rabbit|puppy|kitten|bird) )*(?:figurine|statuette|statue|sculpture|scale model|model|painting|drawing|portrait|medal|medallion|photograph|photo|picture|print|watercolou?r(?: painting)?|wood carving|woodcut|engraving|etching|toy|plush|stuffed animal)(?=[ ,]|$)|^(?:(?:my|a|the) )?(?:(?:carved|hand-carved|painted|wooden|traditional|antique|small) )*dala[ -]horse(?=[ .]|$)|^(?:(?:my(?: own)?|the|a) )?(?:(?:porcelain|ceramic|wooden|painted|antique|small) )*piggy bank$|^(?:(?:my(?: own)?|the|a) )?(?:miniature |scale model of (?:a |my )?)(?:holiday |summer |doll[ -]?)?(?:house|cottage|village)$/u,
  cs: /^(?:(?:malá|starší|stará|porcelánová|dřevěná|zarámovaná|stříbrná|zlatá|moje) )*(?:figurka|soška|fotografie|foto|obraz|portrét|medaile|kresba|hračka|plyšák)(?=[ ,]|$)/u,
  da: /^(?:(?:en|et|min|mit|den|det|gammel|gammelt|gamle|lille|egen|eget|egne|indrammet|indrammede) )*(?:figur|statuette|porcelænsfigur|fotografi|foto|billede|maleri|tegning|(?:sølv|guld|bronze)?medalje|legetøj|plysdyr)(?=[ ,]|$)/u,
  de: /^(?:(?:eine|ein|die|das|meine|mein|unser|unsere|eigene|eigenes|kleine|kleines|alte|altes|silberne|silbernes|goldene|goldenes|gerahmte|gerahmtes|porzellanene|porzellanenes|keramische|hölzerne|hölzernes) )*(?:porzellanfigur|keramikfigur|figur|spielfigur|statuette|fotografie|foto|bild|gemälde|zeichnung|medaille|medaillon|spielzeug|plüschtier|stofftier)(?=[ ,]|$)/u,
  es: /^(?:(?:una|un|la|el|mi|propia|propio|pequeña|pequeño|antigua|antiguo) )*(?:figura|figurita|estatuilla|escultura|fotografía|foto|retrato|dibujo|cuadro|medalla|medallón|juguete|peluche)(?=[ ,]|$)/u,
  et: /^(?:(?:minu|mu|väike|vana|raamitud|portselanist) )*(?:kujuke|portselankuju|foto|fotograafia|pilt|maal|joonistus|(?:hõbe|kuld|pronks)?medal(?:jon)?|mänguasi|kaisuloom)(?=[ ,]|$)|(?<![\p{L}\p{M}])(?:akvarell|õlimaal|puunikerdus)$/u,
  fi: /^(?:(?:pieni|vanha|oma|posliininen|puinen|kehystetty) )*(?:figuuri|hahmo|patsas|valokuva|kuva|muotokuva|maalaus|piirros|piirroks(?:eni|esi|emme)|(?:hopea|kulta|pronssi)?mitali(?:ni)?|lelu|pehmolelu)(?=[ ,]|$)/u,
  fr: /^(?:(?:une|un|la|le|ma|mon|propre|petite|petit|ancienne|ancien|grande|grand|argentée|dorée) )*(?:figurine|statuette|sculpture|maquette|photographie|photo|portrait|dessin|tableau|médaille|jouet|peluche)(?=[ ,]|$)/u,
  hr: /^(?:(?:moja|moj|mala|mali|stara|stari|vlastita|vlastiti|srebrna|srebrni|zlatna|zlatni|porculanska|uokvirena) )*(?:figurica|kipić|fotografija|slika|portret|crtež|medalja|medaljon|igračka|plišana igračka)(?=[ ,]|$)/u,
  is: /^(?:(?:lítil|lítið|gömul|gamalt|minn|mín|innrömmuð|postulíns) )*(?:stytta|bronsstytta|líkan|fígúra|ljósmynd(?:in|in mín)?|mynd(?:in)?|málverk|teikning|(?:silfur|gull|brons)?(?:medalía(?:n)?|verðlaunapeningur(?:inn)?)|leikfang|bangsi)(?=[ ,]|$)/u,
  it: /^(?:(?:una|un|la|il|mia|mio|piccola|piccolo|vecchia|vecchio) )*(?:figurina|statuina|statuetta|scultura|fotografia|foto|ritratto|dipinto|disegno|medaglia|medaglione|giocattolo|peluche)(?=[ ,]|$)/u,
  mt: /^(?:(?:din|dan|żgħira|żgħir|l-antika|l-antik) )*(?:(?:il-|ir-|it-|l-))?(?:figurina|statwetta|ritratt|pittura|tpinġija|midalja|ġugarell|pupazz)(?=[ ,]|$)/u,
  nb: /^(?:(?:en|ei|et|min|mi|mitt|den|det|liten|lite|gammel|innrammet|innrammede|porselens|keramisk|tre) )*(?:figur|statuett|keramikkfigur|porselensfigur|fotografi(?:et)?|foto(?:et)?|bilde(?:t)?|maleri|tegning|(?:sølv|gull|bronse)?medalje(?:n)?|leketøy|kosedyr)(?=[ ,]|$)/u,
  nl: /^(?:(?:een|het|de|mijn|m'n|eigen|klein|kleine|oud|oude|ingelijst|ingelijste|porseleinen|zilveren|gouden|keramisch|keramische|houten|bronzen) )*(?:beeldje|figuurtje|foto|fotografie|portret|tekening|schilderij|medaille|medaillon|knuffel|speelgoed)(?=[ ,]|$)/u,
  pl: /^(?:(?:moja|mój|moje|mała|mały|stara|stary|srebrny|srebrna|złoty|złota|porcelanowa|drewniana|oprawiona|oprawione) )*(?:figurka|rzeźba|fotografia|zdjęcie|portret|obraz|rysunek|medal|medalion|zabawka|pluszak)(?=[ ,]|$)/u,
  pt: /^(?:(?:uma|um|a|o|minha|meu|própria|próprio|pequena|pequeno|antiga|antigo) )*(?:miniatura|maquete|maqueta|figura|figurinha|estatueta|escultura|fotografia|foto|retrato|desenho|aguarela|aquarela|quadro|medalha|medalhão|brinquedo|peluche)(?=[ ,]|$)/u,
  sk: /^(?:(?:malá|staršia|stará|porcelánová|drevená|strieborná|zlatá|zarámovaná|moja) )*(?:figúrka|soška|fotografia|fotka|obraz|portrét|kresba|medaila|medailón|hračka|plyšák)(?=[ ,]|$)/u,
  sv: /^(?:(?:en|ett|min|mitt|den|det|liten|litet|gammal|gammalt|egen|eget|egna|inramad|inramat|inramade) )*(?:figur|porslinsfigur|statyett|fotografi|foto|bild|målning|teckning|(?:silver|guld|brons)?medalj(?:en)?|leksak|gosedjur)(?=[ ,]|$)/u,
  "zh-Hans": /(?:摆件|雕像|雕塑|木雕|水彩画|水彩畫|造型|模型|照片|相片|画像|画作|奖章|獎章|纪念章|紀念章|玩具|毛绒公仔)$/u,
};
const itemConjunction = {
  en: ["and", "or", "plus"], cs: ["a", "nebo", "plus"], da: ["og", "eller", "plus"],
  de: ["und", "oder", "plus"], es: ["y", "o", "más"], et: ["ja", "või", "pluss"],
  fi: ["ja", "tai", "sekä"], fr: ["et", "ou", "plus"], hr: ["i", "ili", "plus"],
  is: ["og", "eða", "ásamt"], it: ["e", "o", "più"], mt: ["u", "jew", "flimkien"],
  nb: ["og", "eller", "pluss"], nl: ["en", "of", "plus"], pl: ["i", "lub", "oraz"],
  pt: ["e", "ou", "mais"], sk: ["a", "alebo", "plus"], sv: ["och", "eller", "plus"],
};
const chineseItemConjunction = /和|以及|还有|外加|另加/u;

const joinedHanNames = / *(?:以及|或者|還有|还有|和|与|與|或) */u;
const commonHanSurname =
  /^(?:歐陽|欧阳|司馬|司马|上官|諸葛|诸葛|慕容|尉遲|尉迟|公孫|公孙|令狐|王|李|張|张|劉|刘|陳|陈|楊|杨|黃|黄|趙|赵|吳|吴|周|徐|孫|孙|馬|马|朱|胡|郭|何|高|林|羅|罗|鄭|郑|梁|謝|谢|宋|唐|許|许|韓|韩|鄧|邓|曹|彭|曾|蕭|萧|肖|田|董|潘|袁|蔡|蔣|蒋|余|于|杜|葉|叶|程|蘇|苏|魏|呂|吕|丁|任|沈|姚|盧|卢|姜|崔|鍾|钟|譚|谭|陸|陆|汪|范|金|石|廖|賈|贾|夏|韋|韦|付|傅|方|白|鄒|邹|孟|熊|秦|邱|江|尹|薛|閆|闫|段|雷|侯|龍|龙|史|陶|黎|賀|贺|顧|顾|毛|郝|龔|龚|邵|萬|万|錢|钱|戴|文|莫)/u;
const nameParticle = /^(?:al|da|das|de|del|della|den|der|di|do|dos|du|el|la|las|le|les|los|van|von|zu|zur)$/u;

// The name can be in a different language from the interview. A single y
// or e can be part of a surname. Never infer a split or drop the connector.
const nameConnectors = new Set(Object.values(itemConjunction).flat());
function nameJoin(value, language) {
  const parts = value.split(joinedHanNames);
  if (parts.length > 1 && parts.every(part =>
    /^\p{Script=Han}{2,4}$/u.test(part) && commonHanSurname.test(part))) return "list";
  const words = value.split(" ");
  let join = "";
  for (let i = 1; i < words.length - 1; i++) {
    const word = words[i];
    if (!nameConnectors.has(word)) continue;
    if (word === "y" || word === "e") {
      // Even two short names can mean two people. An unnamed relative,
      // omission request or another joined person cannot be confirmed away.
      const left=words.slice(0,i).join(" "),right=words.slice(i+1).join(" ");
      if (join || unnamedPerson(left) || unnamedPerson(right) || includesNameCondition(right)) return "list";
      join = "ambiguous";
      continue;
    }
    if (i<2 || i>words.length-3 || nameParticle.test(words[i-1]) || nameParticle.test(words[i+1])) continue;
    // An undotted middle initial can be a conjunction in another language.
    if (word.length > 1 || itemConjunction[language]?.includes(word)) return "list";
    join = "ambiguous";
  }
  return join;
}


// Two complete object names joined as a list describe separate gifts. A
// conjunction between modifiers on a single object can describe one keepsake.
const giftNoun = {
  en: /^(?:ring|bracelet|bangle|necklace|watch|clock|violin|guitar|camera|piano|bicycle|bike|car|truck|van|pendant|painting|portrait|photo|vase|book|desk|chair|cup|bowl|box|brooch|lamp|sundial|compass|revolver)s?$/u,
  cs: /^(?:prsten|náramek|náhrdelník|hodinky|hodiny|housle|kytara|fotoaparát|klavír|kolo|auto|přívěsek|obraz|fotografie|váza|kniha|stůl|židle|hrnek|miska|krabice|brož)$/u,
  da: /^(?:ring|armbånd|halskæde|ur|violin|guitar|kamera|klaver|cykel|bil|vedhæng|maleri|fotografi|foto|vase|bog|bord|stol|kop|skål|kasse|broche)(?:en|et)?$/u,
  de: /^(?:ring|armband|halskette|kette|uhr|geige|violine|gitarre|kamera|klavier|fahrrad|auto|wagen|anhänger|gemälde|bild|foto|vase|buch|tisch|stuhl|tasse|schale|schachtel|brosche)$/u,
  es: /^(?:anillo|pulsera|collar|reloj|violín|guitarra|cámara|piano|bicicleta|coche|carro|auto|colgante|cuadro|fotografía|foto|retrato|jarrón|libro|mesa|silla|taza|cuenco|caja|broche)s?$/u,
  et: /^(?:sõrmus|sõrmuse|käevõru|kaelakee|kell|viiul|kitarr|kaamera|klaver|jalgratas|ratas|auto|ripats|maal|foto|pilt|vaas|raamat|laud|tool|tass|kauss|laegas|pross)$/u,
  fi: /^(?:sormus|sormuksen|rannekoru|rannerengas|kaulakoru|kello|viulu|kitara|kamera|piano|polkupyörä|pyörä|auto|riipus|maalaus|valokuva|kuva|maljakko|kirja|pöytä|tuoli|kuppi|kulho|rasia|rintaneula)$/u,
  fr: /^(?:bague|bracelet|collier|montre|horloge|violon|guitare|caméra|piano|vélo|bicyclette|voiture|pendentif|tableau|portrait|photographie|photo|vase|livre|table|chaise|tasse|bol|boîte|broche)s?$/u,
  hr: /^(?:prsten|narukvica|ogrlica|sat|violina|gitara|fotoaparat|klavir|bicikl|auto|automobil|privjesak|slika|fotografija|vaza|knjiga|stol|stolica|šalica|zdjela|kutija|broš)$/u,
  is: /^(?:hringur|hringurinn|armband|armbandið|hálsmen|hálsmenið|úr|úrið|klukka|klukkan|fiðla|gítar|myndavél|píanó|hjól|bíll|bíllinn|hengiskraut|málverk|ljósmynd|vasi|bók|borð|stóll|bolli|skál|kassi)$/u,
  it: /^(?:anell[oi]|braccial[ei]|collan[ae]|orologio|sveglia|violin[oi]|chitarr[ae]|fotocamera|pianoforte|bicicletta|auto|automobile|ciondolo|quadro|dipinto|fotografia|foto|vaso|libro|tavolo|sedia|tazza|ciotola|scatola|spilla)$/u,
  mt: /^(?:ċurkett|ċ-ċurkett|brazzuletta|ġiżirana|arloġġ|l-arloġġ|vjolin|kitarra|kamera|pjanu|rota|karozza|pendil|pittura|ritratt|vażun|ktieb|mejda|siġġu|tazza|skutella|kaxxa|labra)$/u,
  nb: /^(?:ring|armbånd|halskjede|ur|klokke|fiolin|gitar|kamera|piano|sykkel|bil|anheng|maleri|fotografi|foto|vase|bok|bord|stol|kopp|skål|eske|brosje)(?:en|et|a)?$/u,
  nl: /^(?:ring|armband|halsketting|ketting|horloge|klok|viool|gitaar|camera|piano|fiets|auto|hanger|schilderij|portret|foto|vaas|boek|tafel|stoel|kop|kom|doos|broche)$/u,
  pl: /^(?:pierścionek|obrączka|bransoletka|naszyjnik|zegarek|zegar|skrzypce|gitara|aparat|pianino|rower|samochód|wisiorek|obraz|fotografia|zdjęcie|wazon|książka|stół|krzesło|filiżanka|miska|pudełko|broszka)$/u,
  pt: /^(?:anel|pulseira|colar|relógio|violino|guitarra|câmera|câmara|piano|bicicleta|carro|automóvel|pingente|pendente|quadro|pintura|fotografia|foto|vaso|livro|mesa|cadeira|chávena|xícara|tigela|caixa|broche)s?$/u,
  sk: /^(?:prsteň|náramok|náhrdelník|hodinky|hodiny|husle|gitara|fotoaparát|klavír|bicykel|auto|prívesok|obraz|fotografia|fotka|váza|kniha|stôl|stolička|šálka|miska|krabica|brošňa)$/u,
  sv: /^(?:ring|armband|halsband|ur|klocka|fiol|violin|gitarr|kamera|piano|cykel|bil|hänge|målning|fotografi|foto|vas|bok|bord|stol|kopp|skål|ask|brosch)(?:en|et|an)?$/u,
};
const chineseGiftPair = /(?:戒指|手表|项链|手镯|耳环|相机|钢琴|小提琴|古董钟|手链|花瓶|杯子|木盒|瓷碗|照片|画作)(?:和|以及|还有|或|加上)(?:(?:[一两二三四五六七八九十\d]+)[枚只条件幅张台本把辆个架对副套])?(?:戒指|手表|项链|手镯|耳环|相机|钢琴|小提琴|古董钟|手链|花瓶|杯子|木盒|瓷碗|照片|画作)/u;

function describesSeveralItems(value, language) {
  if (language === "zh-Hans") return chineseGiftPair.test(value);
  const nouns = giftNoun[language];
  const connectors = itemConjunction[language];
  const words = value.match(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu) || [];
  return words.some((word, index) => index > 0 && connectors.includes(word) &&
    nouns.test(words[index - 1]) && words.slice(index + 1, index + 5).some(word => nouns.test(word)));
}

const depictingClause = {
  en: /, (?=showing |depicting |which )/gu,
  et: /, (?=millel |mille peal |kus )/gu,
  fi: /, (?=jossa |johon |joka (?:esittää|kuvaa) )/gu,
  "zh-Hans": /^(我(?:本人|自己)?所有的)[、,] ?/u,
};

export function describesDepiction(raw) {
  const language = currentLanguage(), value = normalize(raw).replace(/[.!?。！？]+$/u, "");
  const words = new Set(value.match(/\p{L}[\p{L}\p{M}]*/gu) || []);
  const hasConjunction = code => code === "zh-Hans" ? chineseItemConjunction.test(value) :
    itemConjunction[code].some(word => words.has(word));
  const single = code => !hasConjunction(code) &&
    !/[,、]/u.test(value.replace(depictingClause[code] || depictingClause.en, ""));
  if (depictionHead[language]?.test(value)) return single(language);
  if (depictionHead.en.test(value)) return single("en");
  // A saved item's description can stay in its original language when the kit language changes.
  return Object.keys(depictionHead).some(code => depictionHead[code].test(value) && single(code));
}


// A single keepsake can include a clause identifying its provenance or storage.
const keepsakeCommaDetails = {
  en: /^(?:which i |i )?inherited from (?:my (?:grandfather|grandmother|grandparents|father|mother|parents|aunt|uncle|sister|brother))(?: (?:last (?:spring|summer|autumn|fall|winter|year)|in [0-9]{4}))?$|^(?:which |that )?my (?:grandmother|grandfather|mother|father|parents|aunt|uncle|sister|brother|cousin|neighbou?r|friend) (?:(?:restored|repaired|refinished)(?: for me)?|(?:(?:sometimes|occasionally|often) )?(?:plays?|uses?)(?: it)?)$/u,
  cs: /^(?:které|který|kterou|která) jsem (?:(?:již|už|loni|minulý rok|předloni) )?zdědil[ao]? po (?:dědovi|babičce|otci|matce|rodičích|tetě|strýci|sestře|bratrovi)$|^(?:který|které|kterou|která) mi (?:maminka|matka|máma|otec|tatínek|babička|dědeček) dal[ao]? jako (?:svatební|narozeninový|vánoční) dar$|^(?:které|který|kterou|která) jsem (?:si )?(?:už|již) koupil[ao]?$|^(?:který|které|kterou|která) mi (?:(?:strýc|teta|bratr|sestra|otec|maminka|babička|dědeček) (?:opravil[ao]?|zrestauroval[ao]?)|(?:opravil[ao]?|zrestauroval[ao]?) (?:strýc|teta|bratr|sestra|otec|maminka|babička|dědeček))$/u,
  da: /^som jeg arvede efter min (?:far|mor|morfar|mormor|farfar|farmor|søster|bror|tante|onkel)$|^som jeg opbevarer hos min (?:far|mor|søster|bror|tante|onkel|ven|veninde)$/u,
  de: /^(?:die|der|das) ich von (?:meinem|meiner|meinen) (?:großvater|großmutter|großeltern|vater|mutter|eltern|tante|onkel|schwester|bruder) geerbt habe$|^(?:das|der|die|den) ich bei (?:meinem|meiner) (?:schwester|bruder|mutter|vater|eltern|tante|onkel|partner|partnerin) (?:aufbewahre|lagere)$|^(?:das|der|die|den) ich im (?:büro|lager|gebäude) (?:meiner|unserer) (?:firma|gesellschaft)(?: (?:in|bei) [\p{L}\p{M}\x27\p{Pd}]{1,38})? (?:aufbewahre|lagere)$/u,
  et: /^(?:mille|mida) ma (?:vanaisalt|vanaemalt|isalt|emalt|vanematelt|tädilt|onult|õelt|vennalt) pärisin$|^(?:mida|mille) (?:hoian|hoidlen|säilitan) (?:naabri|sõbra|õe|venna|ema|isa|vanemate|tädi|onu|nõo) (?:kodus|juures)$|^(?:mida|mille) (?:sõber|naaber|õde|vend|ema|isa|tädi|onu|nõbu) (?:mu|minu) eest (?:hoiab|säilitab)$|^(?:mille|mida) (?:mu |minu )?(?:tädi|onu|õde|vend|ema|isa|sõber|naaber) (?:restaureeris|parandas|taastas)$|^(?:mida|mille) (?:ma )?(?:hoian|hoidlen|säilitan) (?:oma |minu )?(?:ettevõtte|firma) (?:kontoris|laos)(?: [\p{L}\p{M}\x27\p{Pd}]{1,38})?$/u,
  fi: /^(?:jonka|jotka) perin (?:isoisältäni|isoäidiltäni|isältäni|äidiltäni|vanhemmiltani|sedältäni|tädiltäni|siskoltani|veljeltäni)$|^(?:jota|joita|jossa|jotka) (?:säilytän|pidän) (?:veljeni|siskoni|sisareni|äitini|isäni|vanhempieni|tätini|setäni|ystäväni|serkkuni|naapurini) (?:kotona|luona)$|^joka on (?:veljeni|siskoni|sisareni|äitini|isäni|vanhempieni|tätini|setäni|ystäväni|serkkuni|naapurini) (?:kotona|luona)$|^joka on (?:ystävälläni|veljelläni|siskollani|serkullani|naapurillani|äidilläni|isälläni) säilytyksessä$|^(?:jota|joita) (?:säilytän|pidän) (?:yritykseni|yhtiöni|yrityksemme|yhtiömme|työpaikkani) tiloissa$|^(?:jota|joita) (?:sisareni|siskoni|veljeni|äitini|isäni|ystäväni|serkkuni|naapurini) (?:säilyttää|pitää) puolestani$|^(?:jota|joita) (?:sisareni|siskoni|veljeni|äitini|isäni|ystäväni|serkkuni|naapurini) (?:(?:joskus|toisinaan|usein) )?soittaa$|^(?:jota|joita) (?:säilytän|pidän) (?:yritykseni|yhtiöni|yrityksemme|yhtiömme|työpaikkani) (?:toimistossa|varastossa)(?: [\p{L}\p{M}\x27\p{Pd}]{1,38})?$/u,
  fr: /^que je (?:garde|range|conserve) chez (?:mon|ma) (?:père|mère|sœur|soeur|frère|tante|oncle|ami|amie)$/u,
  nb: /^som jeg oppbevarer hos (?:(?:moren|søsteren|tanten|venninnen) mi[n]?|(?:faren|broren|onkelen|vennen) min|min (?:mor|far|søster|bror|tante|onkel|venn|venninne))$/u,
  nl: /^(?:die|dat) ik bij mijn (?:vader|moeder|zus|broer|tante|oom|vriend|vriendin) bewaar$/u,
  pl: /^(?:który|którą|które) odziedziczy(?:łem|łam) po (?:dziadku|babci|ojcu|matce|rodzicach|cioci|wujku|siostrze|bracie)$|^(?:(?:który|którą|które) (?:przechowuję|trzymam)|przechowywan[yaeo]|trzyman[yaeo]) u (?:siostry|brata|matki|ojca|rodziców|ciotki|wujka|przyjaciela|przyjaciółki)$|^(?:który|którą|które) (?:ciotka|wujek|brat|siostra|mama|tata|babcia|dziadek) (?:mi )?(?:naprawiła?|naprawił[ay]?|odrestaurował[ay]?)$|^(?:który|którą|które) (?:przechowuję|trzymam) w (?:biurze|magazynie) (?:mojej|naszej) (?:firmy|spółki)(?: w [\p{L}\p{M}\x27\p{Pd}]{1,38})?$/u,
  pt: /^que (?:guardo|conservo|tenho guardad[oa]) em casa (?:d[oa]|de) (?:(?:meu|minha|um|uma) )?(?:primo|prima|amigo|amiga|vizinho|vizinha|irmão|irmã|pai|mãe|tio|tia)$/u,
  sk: /^(?:ktorý|ktoré|ktorú|ktorá) som zdedil[ao]? po (?:starom otcovi|starej mame|dedovi|babke|otcovi|matke|rodičoch|tete|strýkovi|sestre|bratovi)$|^(?:ktorý|ktoré|ktorú|ktorá) (?:mám uložen[ýúéá]|skladujem|uchovávam) u (?:sestry|brata|matky|otca|rodičov|tety|strýka|priateľa|priateľky)$|^(?:ktorý|ktorú|ktoré|ktorá) (?:mám uložen[ýúéá]|skladujem|uchovávam) v (?:kancelárii|sklade) (?:mojej|našej) (?:firmy|spoločnosti)(?: v [\p{L}\p{M}\x27\p{Pd}]{1,38})?$/u,
};
const keepsakeSuffixes = [
  /,? (?:kterou|který|které) jsem (?:dostal[ao]?|koupil[ao]?|získal[ao]?) (?:po ukončení střední školy|po dokončení střední školy)$/u,
  /,? li (?:rċevejt|xtrajt|ksibt) (?:wara t-tmiem tal-iskola sekondarja|wara t-tlestija tal-iskola sekondarja)$/u,
  /,? (?:ktorú|ktorý|ktoré) som (?:dostal[ao]?|kúpil[ao]?|získal[ao]?) (?:po skončení strednej školy|po ukončení strednej školy)$/u,
  /,? (?:som )?jag (?:fick|köpte) (?:efter gymnasiet)$/u,
  /,? som jeg (?:fik|købte) (?:efter studentereksamen|efter gymnasiet)$/u,
  /,? (?:die|der|das) ich (?:nach dem abitur|nach dem schulabschluss) (?:bekommen|erhalten|gekauft) habe$/u,
  /,? que (?:recibí|compré|adquirí) (?:al terminar el bachillerato|después de terminar el bachillerato|tras el bachillerato)$/u,
  /,? mille (?:sain|ostsin) (?:pärast gümnaasiumi lõpetamist)$/u,
  /,? jonka (?:sain|ostin) (?:lukion päätyttyä|lukion päättymisen jälkeen)$/u,
  /,? que j'ai (?:reçu[es]?|reçues|acheté[es]?|achetées) (?:après le bac|après le baccalauréat|après la fin du secondaire)$/u,
  /,? (?:koji|koju|koje) sam (?:dobio|dobila|kupio|kupila|primio|primila) (?:nakon državne mature|nakon završetka srednje škole)$/u,
  /,? (?:sem )?ég (?:fékk|keypti) (?:eftir stúdentspróf)$/u,
  /,? che ho (?:ricevuto|comprato|acquistato) (?:dopo la maturità)$/u,
  /,? (?:som )?jeg (?:fikk|kjøpte) (?:etter videregående)$/u,
  /,? (?:die|dat) ik (?:na het eindexamen) (?:kreeg|kocht|heb gekregen|heb gekocht)$/u,
  /,? que (?:recebi|comprei|adquiri) (?:depois de concluir o ensino secundário|depois de concluir o ensino médio)$/u,
  / (?:that |which )?i own(?: outright| by myself)? (?:that |which )?is (?:at|in) my (?:sister|brother|parent|mother|father|aunt|uncle|partner|spouse|friend|cousin|neighbou?r)'s (?:house|home|flat|apartment|garage)$/u,
  / dat mijn (?:moeder|vader|oma|opa|zus|broer) (?:me|mij) als (?:huwelijkscadeau|verjaardagscadeau|trouwcadeau) (?:gaf|gegeven heeft)$/u,
  / (?:that |which )?i (?:got|received|bought|purchased|was given) (?:after (?:my )?graduation|after i graduated|when i graduated|after (?:leaving|finishing|completing) (?:school|high school|secondary school|college|university))$/u,
  / (?:som )?jag (?:fick|köpte) (?:när jag tog examen|efter (?:min |avslutad )?examen)$/u,
  /,? (?:który|którą|które) (?:dosta|otrzyma|kupi)(?:łem|łam) po (?:maturze|zdaniu matury|(?:ukończeniu|skończeniu) (?:szkoły|studiów|nauki))$/u,
  / (?:som )?jeg (?:fikk|kjøpte) (?:etter fullført utdanning|etter at jeg fullførte (?:skolen|utdanningen|studiene))$/u,
  / (?:(?:(?:that|which) )?i (?:(?:alone own|own(?: alone| outright| by myself)?) and )?(?:store|keep) (?:jointly )?|(?:and )?(?:stored|kept) )with my (?:sister|brother|parents?|mother|father|aunt|uncle|partner|spouse|friend|cousin|neighbou?r)$/u,
  / (?:(?:(?:that|which) )?i (?:(?:alone own|own(?: alone| outright| by myself)?) and )?(?:store|keep)|(?:and )?(?:stored|kept)) (?:at|in) my (?:sister|brother|parent|mother|father|aunt|uncle|partner|spouse|friend|cousin|neighbou?r)(?:'s|s')(?: (?:house|home|flat|apartment|garage))?$/u,
  / (?:(?:that |which )?i (?:store|keep)|stored|kept) (?:at|in) (?:my|our) (?:company's|business's|firm's|employer's) (?:office|garage|premises|workshop)(?: in [\p{L}\p{M}][\p{L}\p{M}'\p{Pd}]{0,38})?$/u,
  / (?:(?:that|which) )?i (?:solely |exclusively )?own(?: outright)? and my (?:sister|brother|mother|father|partner|spouse|aunt|uncle|cousin|friend|neighbou?r) (?:stores|keeps|looks after) for me$/u,
  / que (?:guardo|conservo|tenho guardad[oa]) em casa (?:d[oa]|de) (?:(?:meu|minha|um|uma) )?(?:primo|prima|amigo|amiga|vizinho|vizinha|irmão|irmã|pai|mãe|tio|tia)$/u,
  / que (?:guardo|conservo|tengo guardad[oa]) en (?:el|la) (?:oficina|almacén) de (?:mi|nuestra) (?:empresa|compañía)(?: en [\p{L}\p{M}'\p{Pd}]{1,38})?$/u,
  / que je (?:garde|range|conserve) (?:au bureau|dans les locaux) de (?:mon|notre) (?:entreprise|société)(?: à [\p{L}\p{M}'\p{Pd}]{1,38})?$/u,
  / (?:koji|koju|koje) (?:čuvam|držim) u (?:uredu|skladištu) (?:svojeg|svog|mojeg|mog|našeg) (?:poduzeća|poduzeću)(?: u [\p{L}\p{M}'\p{Pd}]{1,38})?$/u,
  / sem ég (?:geymi|varðveiti) á (?:skrifstofu|starfsstöð) (?:fyrirtækisins|félagsins) (?:míns|okkar)(?: [áí] [\p{L}\p{M}'\p{Pd}]{1,38})?$/u,
  / li n(?:żomm|ħalli) f(?:l-uffiċċju|il-maħżen) (?:tal-kumpanija|tad-ditta) (?:tiegħi|tagħna)(?: f'(?:(?:san|santa) )?[\p{L}\p{M}'\p{Pd}]{1,38})?$/u,
  / dat ik op (?:het|mijn|ons) (?:kantoor|magazijn) van (?:mijn|ons) (?:bedrijf|onderneming)(?: in [\p{L}\p{M}'\p{Pd}]{1,38})? (?:bewaar|houd)$/u,
  / que (?:guardo|conservo|tenho guardad[oa]) n[oa] (?:escritório|armazém) d[ao] (?:minha|nossa|meu|nosso) (?:empresa|companhia)(?: em [\p{L}\p{M}'\p{Pd}]{1,38})?$/u,
  /^我(?:亲自|自己)?(?:存放|保管|放)(?:在|于)[\p{Script=Han}]{0,8}(?:公司|企业)(?:的)?(?:办公室|办公场所)(?:里)?的(?=\p{Script=Han})/u,
];

function withoutKeepsakeProvenance(value) {
  const parts = value.match(/^([^,]+), ([^,]+)$/u);
  if (parts && Object.values(keepsakeCommaDetails).some(pattern => pattern.test(parts[2]))) return parts[1];
  const detail = keepsakeSuffixes.find(pattern => pattern.test(value));
  return detail ? value.replace(detail, "") : value;
}

export function keepsakeDescription(raw) {
  const value = normalize(raw);
  const description = withoutKeepsakeProvenance(value);
  return {description, hasProvenance: description !== value};
}

// A person's tools can be personal or used for a business. Require a work
// qualifier. Saved descriptions can be in a different language from the UI.
const workEquipment = [
  /pracovní (?:nářadí|nástroje?|vybavení)|firemní dodávka/u,
  /arbejdsværktøj(?:et)?|arbejdsudstyr(?:et)?|firmavarebil(?:en)?/u,
  /arbeitswerkzeuge?|arbeitsausrüstung|firmenwagen|beruflich genutzte[rs]? (?:werkzeug|lieferwagen)/u,
  /(?:herramientas?|equipo|furgoneta) de trabajo|furgoneta que uso para trabajar/u,
  /(?:töös|ettevõtluses) kasutatav(?:ad)? (?:tööriist(?:ad)?|seadmed|kaubik)|(?:tööriistad|kaubik),? mida kasutan (?:oma )?töös/u,
  /(?:työssä|yrityksessä) käyttämäni (?:työkalut?|välineet|pakettiauto)|työkalut,? joita käytän työssäni/u,
  /(?:outils?|matériel|équipement) de travail|fourgonnette (?:professionnelle|que j'utilise pour mon travail)/u,
  /(?:alat|oprema|kombi)(?: koj[iu] koristim)? za (?:rad|posao)|radni alat|radna oprema/u,
  /(?:verkfæri|sendibíll) sem ég (?:á og )?nota við vinnu|vinnutæki(?:ð)?/u,
  /(?:attrezz[oi]|strument[oi]|attrezzatur[ae]|furgone) da lavoro|furgone che uso per lavoro/u,
  /(?:għodda|għodod|tagħmir|vann) (?:tax-xogħol|(?:li huma tiegħi u )?li nuża għax-xogħol)/u,
  /arbeidsverktøy(?:et|ene)?|arbeidsutstyr(?:et)?|firmabil(?:en)?|(?:verktøy|varebil) jeg (?:selv eier og )?bruker i jobben/u,
  /bedrijfsgereedschap|werkgereedschap|bedrijfsbus(?:je)?|(?:gereedschap dat|bestelbus die) ik voor mijn werk gebruik/u,
  /narzędzi[ae] (?:pracy|do pracy)|sprzęt do pracy|samochód (?:firmowy|służbowy)/u,
  /(?:ferramentas?|equipamento|carrinha) de trabalho|carrinha que uso para trabalhar/u,
  /pracovné (?:náradie|nástroje|vybavenie)|firemná dodávka/u,
  /arbetsverktyg(?:et|en)?|arbetsutrustning(?:en)?|firmabil(?:en)?|(?:verktyg|skåpbil) som jag (?:själv äger och )?använder i jobbet/u,
].map(pattern => new RegExp("(?<![\\p{L}\\p{M}\\p{N}_])(?:" + pattern.source + ")(?![\\p{L}\\p{M}\\p{N}_])", "u"));

export function describesWorkEquipment(raw) {
  const {description} = keepsakeDescription(raw);
  return (/(?:工作|经营)(?:用的?|时使用的)?(?:工具|设备|厢式货车)|用于工作的工具/u.test(description) ||
    workEquipment.some(pattern => pattern.test(description))) && !describesDepiction(raw);
}

const normalize = s => s.normalize("NFKC").toLowerCase().replace(/[’‘]/gu,"'").replace(/\s+/gu," ").trim();
let previous, groups;
function lexicon() {
  const language=currentLanguage();
  if(previous===language)return groups;
  previous=language;
  groups=Object.fromEntries(Object.entries(phrases).map(([name,english])=>[name,
    [...new Set([...english.map(k=>display(k)),...(variants[language]?.[name] || [])].map(normalize))].filter(Boolean)
  ]));
  return groups;
}
function includesTerm(value,term,unsegmented=currentLanguage()==="zh-Hans") {
  if(unsegmented)return value.includes(term);
  let at=value.indexOf(term);
  while(at!==-1){
    if(!/[\p{L}\p{M}]/u.test(value[at-1]||"") && !/[\p{L}\p{M}]/u.test(value[at+term.length]||""))return true;
    at=value.indexOf(term,at+term.length);
  }
  return false;
}
// Finnish descriptions can inflect the asset noun and add a possessive suffix.
const finnishAsset = /(?<![\p{L}\p{M}])(?:osakeyhtiö(?:nsa|nsä|mme|ni|si|n|t|tä|ssä|stä|lle|llä)?|avoime(?:n|ssa|sta) yhtiö(?:n|ssä|stä)?|yritykse(?:ni|mme|si|nsa|nsä|n)|virtuaalivaluut(?:tani|tamme|ta|taan|an|at|toja)|kryptovaluut(?:tani|tamme|ta|taan|an|at|toja)|bitcoin(?:i(?:nsa|nsä|mme|ni|si|t|n)?|eja|ejani)?|pankkitili(?:ni|mme|si|nsa|nsä|t|n)?|vakuutuskorvaukse(?:ni|mme|si|nsa|nsä|n)|omistusasunto(?:ni|mme|si|nsa|nsä|nne|a|ja)?|omistusasunnon)(?![\p{L}\p{M}])/u;

const lifeInsurance = {
  fi: /(?<![\p{L}\p{M}])henkivakuutu(?:s(?:sopimus|sopimuks(?:e[ns]?|esta|ella|ia)|kirja(?:n|ssa|sta)?|polii(?:si|sin))?|ks(?:e[ns]?|esta|ella|ia))(?:ni|si|mme|nne|nsa|nsä)?(?![\p{L}\p{M}])/u,
  is: /(?<![\p{L}\p{M}])líftrygging(?:ar(?:samning(?:ur(?:inn)?|s(?:ins)?|i(?:num)?|inn)?|skírteini(?:ð|s(?:ins)?)?)?|in|una|u|unni)?(?![\p{L}\p{M}])/u,
  nb: /(?<![\p{L}\p{M}])livsforsikring(?:en|a|er|ene|s(?:polis(?:e(?:n|r|ne)?|en)|avtale(?:n|r|ne)?|bevis(?:et)?))?(?![\p{L}\p{M}])/u,
  nl: /(?<![\p{L}\p{M}])(?:levensverzekering(?:s?(?:polis(?:sen)?|contract(?:en)?)|en)?|overlijdensrisicoverzekering(?:s?(?:polis(?:sen)?|contract(?:en)?)|en)?)(?![\p{L}\p{M}])/u,
};

const voluntaryChoice = {
  en: /^i (?:am signing of my own free will|choose freely|decide freely)$|^(?:i chose this myself|i made this decision myself)$|^i (?:sign|am signing|'m signing)(?: (?:it|this(?: will)?|the will))? voluntarily$|^(?:i (?:(?:make|take|am making|\x27m making) my own (?:choices|decisions)|decide for myself))$|^(?:being here is my (?:own )?(?:choice|decision)|i (?:am|\x27m) here (?:by choice|of my own free will|voluntarily))$/u,
  cs: /^(?:podepisuji|rozhoduji se) (?:svobodně|dobrovolně|z (?:vlastní|své) (?:svobodné )?vůle)$|^rozhoduji se (?:sám|sama)$|^podepisuji (?:to |tuto závěť )?dobrovolně$|^(?:(?:rozhoduji|rozhoduju) se (?:sám|sama) za sebe|svá rozhodnutí dělám (?:sám|sama))$|^(?:jsem tu z (?:vlastní|své) (?:svobodné )?vůle|jsem tu dobrovolně)$/u,
  da: /^jeg (?:(?:underskriver|skriver under) af egen fri vilje|bestemmer selv)$|^jeg har selv (?:valgt|besluttet) det$|^jeg (?:underskriver (?:det |testamentet )?frivilligt|skriver (?:frivilligt under|under frivilligt))$|^(?:jeg (?:træffer|tager) (?:selv mine|mine egne) (?:beslutninger|valg)|jeg (?:vælger|beslutter) selv)$|^(?:jeg er her (?:af (?:egen )?fri vilje|frivilligt))$/u,
  de: /^ich (?:unterschreibe aus freiem willen|entscheide frei)$|^ich habe das selbst (?:entschieden|gewählt)$|^ich unterschreibe (?:das |dieses testament )?freiwillig$|^(?:ich treffe (?:meine eigenen (?:entscheidungen|wahlen)|meine entscheidungen selbst)|ich entscheide selbst)$|^(?:ich bin (?:aus freien stücken|freiwillig|aus freiem willen) hier|ich bin hier (?:freiwillig|aus freien stücken|aus freiem willen))$/u,
  es: /^firmo (?:por|de) mi (?:propia )?voluntad$|^decido libremente$|^lo he (?:decidido|elegido) yo mism[oa]$|^(?:firmo|estoy firmando)(?: esto| el testamento)? voluntariamente$|^(?:(?:yo )?(?:tomo mis propias decisiones|tomo mis decisiones por mí mism[oa]|decido por mí mism[oa]))$|^(?:(?:yo )?estoy aquí (?:por (?:mi )?(?:propia|libre) voluntad|por voluntad propia|voluntariamente))$/u,
  et: /^(?:ma )?(?:allkirjastan vabatahtlikult|kirjutan (?:alla omal vabal tahtel|omal vabal tahtel alla)|otsustan ise)$|^(?:ma )?otsustasin ise$|^(?:ma )?(?:allkirjastan (?:selle |testamendi )?vabatahtlikult|kirjutan (?:sellele |testamendile )?vabatahtlikult alla)$|^(?:(?:ma )?(?:teen oma otsused ise|langetan (?:oma )?otsused ise|otsustan enda eest ise))$|^(?:(?:ma )?olen siin (?:omal (?:soovil|vabal tahtel)|vabatahtlikult))$/u,
  fi: /^(?:allekirjoitan|päätän) (?:vapaaehtoisesti|omasta (?:vapaasta )?tahdostani)$|^olen päättänyt (?:tästä|tämän) itse$|^allekirjoitan (?:tämän |testamentin )?vapaaehtoisesti$|^(?:(?:teen päätökseni itse|päätän omista asioistani itse|päätän itse(?: omista asioistani)?))$|^(?:olen täällä (?:omasta (?:vapaasta )?tahdostani|vapaaehtoisesti))$/u,
  fr: /^je (?:signe de mon plein gré|décide librement)$|^c'est moi qui ai décidé$|^je signe (?:ceci |ce testament )?(?:volontairement|de mon plein gré)$|^(?:je (?:prends mes propres décisions|prends mes décisions (?:moi-même|par moi-même)|décide par moi-même))$|^(?:je suis ici (?:de mon (?:plein gré|propre chef)|volontairement|par choix))$/u,
  hr: /^(?:potpisujem (?:svojom|vlastitom) (?:slobodnom )?voljom|odlučujem slobodno)$|^(?:sam|sama) sam tako odluči(?:o|la)$|^potpisujem (?:ovo |ovu oporuku )?dobrovoljno$|^(?:(?:samostalno donosim (?:svoje|vlastite) odluke|(?:sam|sama) donosim (?:svoje|vlastite) odluke|odlučujem (?:samostalno|sam|sama)))$|^(?:ovdje sam (?:(?:svojom|vlastitom) (?:slobodnom )?voljom|dobrovoljno))$/u,
  is: /^ég (?:(?:undirrita|skrifa undir) af fúsum og frjálsum vilja|ræð þessu sjálf(?:ur)?)$|^ég ákvað þetta sjálf(?:ur)?$|^ég undirrita (?:þetta |erfðaskrána )?(?:sjálfviljug(?:ur)?|af fúsum og frjálsum vilja)$|^(?:ég (?:tek mínar eigin ákvarðanir|tek ákvarðanir sjálf(?:ur)?|ákveð þetta sjálf(?:ur)?))$|^(?:ég er hér (?:af fúsum og frjálsum vilja|sjálfviljug(?:ur)?))$/u,
  it: /^(?:firmo di mia spontanea volontà|decido liberamente)$|^l'ho deciso io$|^firmo (?:questo |il testamento )?(?:volontariamente|di mia spontanea volontà)$|^(?:(?:prendo le mie decisioni autonomamente|prendo le mie decisioni da sol[oa]|prendo le mie decisioni in autonomia|decido (?:da sol[oa]|io)|io decido))$|^(?:sono qui (?:di mia spontanea volontà|volontariamente|di mia volontà))$/u,
  mt: /^(?:(?:(?:jien )?qed )?niffirma minn jeddi|niddeċiedi liberament)$|^iddeċidejt jien stess$|^(?:jien )?niffirma (?:dan |(?:it-|t-)testment )?(?:minn jeddi|minn rajja|b'mod volontarju)$|^(?:(?:(?:jien )?qed )?nieħu d-deċiżjonijiet tiegħi (?:jien(?:a)? stess|waħdi))$|^(?:(?:jien(?:a)? )?niddeċiedi (?:għalija nni?fsi|għalija nnifsi|jien(?:a)? stess|waħdi))$|^(?:jien(?:a)? hawn (?:minn jeddi|minn rajja|b'mod volontarju))$/u,
  nb: /^jeg (?:(?:signerer|underskriver|skriver under) av egen fri vilje|bestemmer selv(?:,? om jeg skal (?:signere|undertegne|underskrive|skrive under)(?: (?:dette testamentet|testamentet|dette|det))?)?)$|^jeg har (?:valgt|bestemt) dette selv$|^jeg (?:signerer|underskriver|skriver under) (?:det |testamentet )?frivillig$|^(?:jeg (?:tar mine egne (?:avgjørelser|beslutninger|valg)|tar (?:avgjørelsene|beslutningene|valgene) selv|bestemmer på egen hånd))$|^(?:jeg er her (?:av (?:egen )?fri vilje|frivillig))$/u,
  nl: /^ik (?:(?:teken|onderteken) uit (?:eigen )?vrije wil|beslis zelf)$|^ik heb dit zelf (?:beslist|besloten)$|^ik (?:teken|onderteken) (?:dit |het testament )?vrijwillig$|^ik heb (?:dit|het) testament zelf (?:geschreven|opgesteld)$|^(?:ik (?:neem mijn eigen (?:beslissingen|besluiten)|maak mijn eigen keuzes|beslis voor mezelf))$|^(?:ik ben hier (?:uit (?:eigen )?vrije wil|vrijwillig))$/u,
  pl: /^(?:podpisuję z własnej woli|sam(?:a)? (?:o tym )?decyduję)$|^(?:sam|sama) tak zdecydował(?:am|em)$|^podpisuję (?:to |testament )?dobrowolnie$|^(?:(?:samodzielnie podejmuję (?:swoje|własne) decyzje|samodzielnie decyduję|decyduję za siebie))$|^(?:jestem tu(?:taj)? (?:z (?:własnej|mojej) woli|dobrowolnie))$/u,
  pt: /^(?:decido livremente|assino (?:por minha livre vontade|de livre vontade))$|^fui eu que (?:decidi|escolhi)$|^(?:eu )?(?:assino|estou a assinar|estou assinando) (?:isto |o testamento )?voluntariamente$|^(?:(?:eu )?(?:tomo (?:as )?minhas próprias decisões|decido por mim (?:mesm[oa]|própri[oa])))$|^(?:(?:eu )?estou aqui (?:de (?:minha )?livre vontade|por vontade própria|voluntariamente))$/u,
  sk: /^(?:podpisujem z vlastnej (?:slobodnej )?vôle|rozhodujem sa slobodne)$|^rozhodol som sa sám$|^rozhodla som sa sama$|^podpisujem (?:to |tento závet )?(?:dobrovoľne|slobodne)$|^(?:tento )?závet podpisujem (?:dobrovoľne|slobodne)$|^(?:rozhodujem sa (?:sám|sama)(?: za seba)?|svoje rozhodnutia robím (?:sám|sama))$|^(?:som tu (?:z (?:vlastnej|svojej) (?:slobodnej )?vôle|dobrovoľne))$/u,
  sv: /^jag (?:skriver under av egen fri vilja|bestämmer själv)$|^jag har (?:bestämt|valt) detta själv$|^jag (?:undertecknar|undertecknade|skriver under|skrev under) (?:det här |detta |testamentet )?frivilligt$|^(?:jag (?:fattar mina egna beslut|gör mina egna val|fattar besluten själv|bestämmer på egen hand))$|^(?:jag är här (?:av (?:egen )?fri vilja|frivilligt))$/u,
  "zh-Hans": /^(?:我是自愿的|我自愿签字|我自己作决定)$|^(?:这|那)是我自己决定的$|^我(?:是)?自愿(?:在(?:这份)?遗嘱上)?(?:签字|签名|签署|立遗嘱)(?:的)?$|^(?:我(?:自己|自行)(?:作出?|做出?)?(?:自己的)?(?:决定|決定)|我(?:作出?|做出?)自己的(?:决定|決定))$|^(?:我(?:来|來)(?:这|這)(?:里|裡)?(?:是)?自[愿願]的|我自[愿願](?:来|來)(?:这|這)(?:里|裡)?)$/u,
};
const thirdPersonNameIntroduction = /^my (?:sister|brother|mother|father|partner|spouse|wife|husband|daughter|son)(?:['’]s name is| is)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu;
const nameIntroductions = {
  en: /^(?:my (?:(?:full|legal) )?name is|i (?:choose|nominate))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  cs: /^(?:jmenuj(?:i|u) se|mé (?:celé )?jméno je|jmenuji|určuji)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  da: /^(?:jeg hedder|mit (?:fulde )?navn er|jeg (?:udpeger|vælger))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  de: /^(?:ich heiße|mein (?:vollständiger )?name (?:ist|lautet)|ich (?:ernenne|benenne|wähle))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  es: /^(?:me llamo|mi (?:nombre completo|nombre legal|nombre) es|(?:nombro|designo|elijo) a)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  et: /^(?:minu (?:täisnimi|nimi) on|ma (?:nimetan|määran|valin))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  fi: /^(?:(?:minun )?(?:koko nimeni|nimeni) on|nimeän|määrään|valitsen)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  fr: /^(?:je m['’]appelle|mon nom(?: complet| légal)? est|je (?:désigne|nomme|choisis))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  hr: /^(?:zovem se|moje (?:puno )?ime je|imenujem|određujem|biram)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  is: /^(?:ég heiti|(?:fullt )?nafn mitt er|ég (?:tilnefni|vel))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  it: /^(?:mi chiamo|il mio nome(?: completo| legale)? è|nomino|designo|scelgo)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  mt: /^(?:(?:jien(?:a)? )?jisimni|ismi(?: sħiħ)? hu(?:wa)?|(?:ninnomina|nagħżel) lil)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  nb: /^(?:jeg heter|mitt (?:fulle )?navn er|jeg (?:utpeker|oppnevner|velger))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  nl: /^(?:ik heet|mijn (?:volledige )?naam is|ik (?:benoem|wijs aan|kies))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  pl: /^(?:nazywam się|mam na imię i nazwisko|wyznaczam|powołuję|wybieram)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  pt: /^(?:chamo-me|(?:eu )?me chamo|(?:o )?meu nome(?: completo| legal)? é|nomeio|designo|escolho)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  sk: /^(?:volám sa|moje (?:celé )?meno je|vymenúvam|určujem|menujem)(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  sv: /^(?:jag heter|mitt (?:fullständiga )?namn är|jag (?:utser|väljer))(?:(?:\s*[:：]\s*|\s+)(\S.*)?)?$/iu,
  "zh-Hans": /^(?:我叫|我(?:的)?(?:法定)?(?:全名|姓名|名字)是|我(?:指定|選擇|选择|任命|提名))(?:\s*[:：]?\s*(\S.*)?)?$/iu,
};

export function introducedName(raw, {ownNameOnly = false} = {}) {
  const input = raw.trim();
  const language = currentLanguage();
  const match = nameIntroductions[language].exec(input) ||
    (language === "en" ? null : nameIntroductions.en.exec(input));
  if (match) return match[1]?.trim() || "";
  const thirdPerson = thirdPersonNameIntroduction.exec(input);
  if (!thirdPerson) return null;
  return ownNameOnly ? "" : thirdPerson[1]?.trim() || "";
}

const representativeStatement = {
  en: /^(?:on behalf of .+|i (?:am|\x27m) (?:making|writing|preparing|signing|filling in|filling out|completing) (?:a|this|the|my) will on (?:behalf of .+|.+(?:\x27s|s\x27) behalf))$|^i (?:sign|am signing|'m signing)(?: (?:this|the) will| it| this)? on (?:.+(?:'s|s') behalf|behalf of .+)$|^i (?:sign|am signing|'m signing)(?: (?:this|the) will)? in (?:the )?place of (?:(?:my|our) (?:mother|father|parent|spouse|sibling|brother|sister)|(?:another|someone else))$|^(?:my (?:father|mother|parent|brother|sister|uncle|aunt|spouse|partner)) (?:asked|told|instructed|has asked) me to (?:sign|write|make) (?:his|her|their) will (?:for (?:him|her|them)|in (?:his|her|their) place|on (?:his|her|their) behalf)$/u,
  cs: /^(?:(?:(?:píšu|sepisuji|podepisuji) (?:tuto )?závěť )?jménem .+)$|^(?:(?:já )?(?:podepisuji|podepisuju|podepíšu)(?: (?:to|závěť|tuto závěť))? za .+)$|^(?:(?:já )?(?:(?:tuto|tuhle) závěť )?(?:podepisuji|podepisuju) (?:(?:tuto|tuhle) závěť )?(?:místo|namísto) (?:svého|mého|našeho|své|mé|naší) (?:otce|matky|bratra|sestry|manžela|manželky))$|^(?:(?:můj|má|můj vlastní) )?(?:otec|matka|táta|máma|bratr|sestra) mě požádal[ao]?(?:,)? abych (?:za (?:něj|ni)|jeho jménem) (?:podepsal[ao]?|sepsal[ao]?) (?:jeho|její) závěť$/u,
  da: /^(?:(?:(?:jeg (?:skriver|laver|opretter|udfylder|færdiggør) (?:dette )?testamente) )?på vegne af .+)$|^(?:(?:jeg )?(?:underskriver|skriver under)(?: (?:testamentet|det|dette testamente))? på vegne af .+)$|^jeg (?:underskriver|skriver under på) (?:(?:dette|det) )?testament(?:e|et) i stedet for (?:min|vores) (?:far|mor|søster|bror|ægtefælle)$|^(?:min )?(?:far|mor|søster|bror|onkel|tante) bad mig (?:om at )?(?:underskrive|skrive under på) (?:hans|hendes) testamente for (?:ham|hende)$|^jeg (?:skriver|laver|opretter|udfylder|færdiggør|underskriver) (?:testamentet|(?:dette |et )?testamente) på (?:min|vores|hans|hendes|deres) (?:fars|mors|søsters|brors|forældres|partners|ægtefælles) vegne$/u,
  de: /^(?:im namen (?:mein(?:er|es)|einer?|von) .+|ich (?:mache|schreibe|verfasse|erstelle|errichte) (?:das|dieses|ein) testament (?:stellvertretend für|im namen) .+)$|^(?:ich (?:unterschreibe|unterzeichne)(?: (?:das|dieses|dies))? (?:für .+ in (?:seinem|ihrem|deren) namen|im namen .+))$|^ich (?:unterschreibe|unterzeichne) (?:(?:dieses|das) testament )?(?:anstelle|an stelle) (?:meines|meiner|unseres|unserer) (?:vaters|mutter|schwester|bruders|ehefrau|ehemanns)$|^mein(?:e)? (?:vater|mutter|bruder|schwester|onkel|tante) bat mich(?:,)? (?:sein|ihr) testament für (?:ihn|sie) zu (?:unterschreiben|unterzeichnen)$/u,
  es: /^(?:(?:(?:yo )?(?:hago|redacto|preparo|firmo|estoy (?:haciendo|redactando|preparando|firmando)) (?:este|el|un) testamento )?en nombre de .+)$|^(?:(?:yo )?(?:(?:estoy )?firm(?:o|ando)|suscribo)) (?:(?:este|el) testamento )?(?:en lugar de|en vez de) (?:mi|nuestr[oa]) (?:padre|madre|hermano|hermana|espos[oa]|pareja)$|^mi (?:padre|madre|hermano|hermana|tío|tía) me (?:pidió|ha pedido) que (?:firmara|firmase|firme|suscriba) su testamento (?:por (?:él|ella)|en su (?:lugar|nombre))$/u,
  et: /^(?:(?:(?:ma )?(?:koostan|kirjutan|allkirjastan) (?:seda )?testamenti )?[\p{L}\p{M} -]{2,60} nimel)$|^(?:(?:ma )?kirjutan (?:sellele|käesolevale) testamendile alla|(?:ma )?allkirjastan (?:selle|käesoleva) testamendi) (?:oma |minu |mu |meie )?(?:isa|ema|õe|venna|abikaasa) asemel$|^(?:(?:mu|minu) )?(?:isa|ema|vend|õde|onu|tädi) palus mul (?:tema eest|tema nimel) tema testamendile alla kirjutada$/u,
  fi: /^(?:(?:(?:laadin|kirjoitan|allekirjoitan) (?:tämän )?testamentin )?(?:äidin|isän|puolison|veljen|siskon|toisen henkilön|(?:äiti|isä|puoliso|velje|sisko)(?:ni|si|mme)) puolesta)$|^allekirjoitan (?:(?:tämän|sen) testamentin )?(?:isäni|äitini|siskoni|veljeni|puolisoni|vanhempani) (?:sijasta|puolesta)$|^(?:isäni|äitini|veljeni|siskoni|setäni|tätini) pyysi minua (?:allekirjoittamaan|laatimaan) testamenttinsa hänen puolestaan$|^(?:minä )?(?:teen|laadin|kirjoitan|valmistelen|täytän|allekirjoitan) (?:tämän )?testamentin [\p{L}\p{M}][\p{L}\p{M}'\p{Pd} ]{1,79} (?:puolesta(?:an)?|nimissä)$|^[\p{L}\p{M}][\p{L}\p{M}\x27\p{Pd} ]{1,59}n (?:edustajana|puolesta)$/u,
  fr: /^(?:(?:(?:je (?:rédige|prépare|signe) (?:ce|le) testament) )?au nom d(?:e |\x27).+)$|^je signe (?:(?:ce|le) testament )?(?:à la place de|en lieu et place de) (?:mon|ma|notre) (?:père|mère|frère|sœur|soeur|conjoint|conjointe)$|^(?:mon|ma) (?:père|mère|frère|sœur|soeur|oncle|tante) m'a demandé de (?:signer|rédiger) son testament (?:à sa place|pour (?:lui|elle)|en son nom)$/u,
  hr: /^(?:(?:(?:pišem|sastavljam|potpisujem) (?:ovu )?oporuku )?u ime .+)$|^(?:ja )?potpisujem (?:(?:ovu|tu) oporuku )?umjesto (?:svojeg|svoga|svog|mojeg|mojega|mog|svoje|moje) (?:oca|majke|brata|sestre|supruge|supruga)$|^(?:(?:moj|moja) )?(?:otac|majka|brat|sestra|ujak|teta) me (?:zamoli[ol][ao]?|zatraži[ol][ao]?) da u (?:njegovo|njezino) ime (?:potpišem|sastavim) (?:njegovu|njezinu) oporuku$/u,
  is: /^(?:(?:(?:ég (?:skrifa|geri|sem|undirrita) (?:þessa )?erfðaskrá) )?fyrir hönd .+)$|^(?:ég (?:skrifa undir|undirrita)(?: (?:erfðaskrána|þessa erfðaskrá))? fyrir hönd .+)$|^ég (?:undirrita|skrifa undir) (?:(?:þessa|þá) erfðaskrá )?í stað (?:föður|móður|systur|bróður|maka) (?:míns|minnar|okkar)$|^(?:faðir|móðir|bróðir|systir|frændi|frænka) (?:minn|mín) bað mig að (?:undirrita|skrifa undir|semja) erfðaskrá sína (?:fyrir sig|fyrir hönd sína)$/u,
  it: /^(?:(?:(?:io )?(?:scrivo|redigo|faccio|firmo|sto (?:scrivendo|redigendo|facendo|firmando)) (?:questo|il|un) testamento )?per conto di .+)$|^(?:io )?firmo (?:(?:questo|il) testamento )?(?:al posto di|in vece di) (?:mio|mia|nostro|nostra) (?:padre|madre|sorella|fratello|coniuge|moglie|marito)$|^mi[oa] (?:padre|madre|fratello|sorella|zio|zia) mi ha chiesto di (?:firmare|redigere|scrivere) il suo testamento (?:al posto suo|in sua vece|per conto suo)$/u,
  mt: /^(?:(?:(?:jien )?(?:qed )?(?:nikteb|inħejji|nagħmel|niffirma) (?:dan )?(?:it-|t-)?testment )?f['’]isem .+)$|^(?:(?:jien )?niffirma (?:(?:dan )?(?:it-|t-)?testment )?f['’]isem .+)$|^(?:jien )?(?:qed )?niffirma (?:(?:dan )?(?:it-|t-)?testment )?minflok (?:missieri|ommi|oħti|ħija|marti|żewġi)$|^(?:missieri|ommi|ħija|oħti|zijuwi|zijti) talab(?:ni|itni) (?:biex )?(?:niffirma|nikteb) (?:it-|t-)?testment (?:tiegħu|tagħha) (?:minfloku|minflokha|f'ismu|f'isimha)$/u,
  nb: /^(?:(?:(?:jeg (?:skriver|lager|oppretter) (?:dette )?testamentet) )?på vegne av .+)$|^(?:jeg (?:undertegner|underskriver|signerer|skriver under)(?: (?:dette |det )?testamentet)? på vegne av .+)$|^jeg (?:undertegner|underskriver|signerer|skriver under på) (?:(?:dette|det) testamentet )?i stedet for (?:(?:faren|moren|søsteren|broren|samboeren|ektefellen) (?:min|mi|vår)|min (?:far|mor|søster|bror|samboer|ektefelle))$|^(?:faren|moren|søsteren|broren|onkelen|tanten) (?:min|mi) ba meg (?:om å )?(?:undertegne|signere|skrive under på) testamentet (?:hans|hennes) for (?:ham|han|henne)$/u,
  nl: /^(?:(?:(?:ik (?:maak|schrijf|onderteken) (?:dit|het) testament) )?namens .+)$|^(?:ik (?:onderteken|teken)(?: (?:dit|het) testament)? namens .+)$|^ik (?:onderteken|teken) (?:(?:dit|het) testament )?in plaats van (?:mijn|m'n|onze) (?:vader|moeder|zus|broer|partner|echtgenoot|echtgenote)$|^mijn (?:vader|moeder|broer|zus|oom|tante) vroeg me (?:om )?(?:zijn|haar) testament (?:voor (?:hem|haar)|in (?:zijn|haar) plaats) te (?:ondertekenen|tekenen|maken)$/u,
  pl: /^(?:(?:(?:piszę|sporządzam|podpisuję) (?:ten )?testament )?w imieniu .+)$|^(?:ja )?podpisuję (?:(?:ten|niniejszy) testament )?zamiast (?:mojego|swojego|naszego|mojej|swojej|naszej) (?:ojca|matki|siostry|brata|żony|męża)$|^(?:(?:mój|moja) )?(?:ojciec|matka|brat|siostra|wujek|ciocia) poprosił[a]? mnie(?:,)? żebym (?:za (?:niego|nią) (?:podpisał[ao]?|sporządził[ao]?)|(?:podpisał[ao]?|sporządził[ao]?) za (?:niego|nią)) (?:jego|jej) testament$/u,
  pt: /^(?:(?:(?:eu )?(?:redijo|faço|preparo|assino|estou a (?:redigir|fazer|preparar|assinar)|estou (?:redigindo|fazendo|preparando|assinando)) (?:este|o|um) testamento )?em nome d[aeo] .+)$|^(?:(?:eu )?(?:assino|estou a assinar|estou assinando)(?: (?:este|o) testamento)? em nome (?:d[aeo]|de) .+)$|^(?:eu )?(?:assino|estou a assinar|estou assinando) (?:(?:este|o) testamento )?em (?:vez|lugar) d[oa] (?:meu|minha|nosso|nossa) (?:pai|mãe|irmão|irmã|marido|mulher|cônjuge)$|^(?:(?:o|a) )?(?:meu|minha) (?:pai|mãe|irmão|irmã|tio|tia) pediu-me que (?:assinasse|redigisse|assin(e|o)) o testamento del[ae] (?:em (?:seu|meu) lugar|em nome del[ae]|por el[ae])$/u,
  sk: /^(?:(?:(?:(?:píšem|spisujem|podpisujem) (?:tento )?závet|tento závet (?:píšem|spisujem|podpisujem)) )?v mene .+)$|^(?:ja )?podpisujem (?:(?:tento|ten) závet )?namiesto (?:svojho|môjho|nášho|svojej|mojej|našej) (?:otca|matky|brata|sestry|manželky|manžela)$|^(?:(?:môj|moja) )?(?:otec|matka|brat|sestra|strýko|teta) ma požiadal[a]?(?:,)? aby som (?:zaňho|za neho|za ňu|v jeho mene) (?:podpísal[ao]?|spísal[ao]?) (?:jeho|jej) závet$/u,
  sv: /^(?:(?:jag (?:skriver|gör|upprättar|undertecknar) (?:(?:detta )?testamente|(?:det här|mitt|det) testamentet) )?på uppdrag av .+|jag (?:skriver|gör|upprättar|undertecknar) (?:(?:detta )?testamente|(?:det här|mitt|det) testamentet) (?:åt .+|för .+s räkning)|(?:jag (?:skriver|signerar|undertecknar)(?: (?:det|detta|testamentet))? )?på .+ vägnar)$|^(?:jag (?:skriver(?: på| under)?|undertecknar|signerar)(?: (?:testamentet|detta|det här)(?: testamentet)?)? för .+s räkning)$|^jag (?:skriver under|undertecknar) (?:(?:det här|detta|det) testament(?:e|et) )?i ?stället för (?:min|vår) (?:pappa|far|mamma|mor|syster|bror|make|maka|partner)$|^(?:min )?(?:pappa|mamma|far|mor|bror|syster|farbror|moster) (?:har bett|bad) mig (?:att )?(?:skriva under|underteckna|upprätta) (?:hans|hennes) testamente åt (?:honom|henne)$/u,
  "zh-Hans": /^(?:我代表\s*|代表\s+)(?!(?:我(?:自己|本人)?|本人|自己)$)[\p{L}\p{M}][\p{L}\p{M}\x27\p{Pd} ]{1,35}$|^(?:我(?:是)?(?:代表|代替|替)(?:我的?)?[^。！？；]{1,36}(?:立遗嘱|写遗嘱|签(?:字|名|署)|订立遗嘱))$|^(?:我(?:是)?(?:代|替|代表)(?:我(?:的)?)?[^。！？；]{1,28}(?:在(?:这份|這份)?遗嘱上)?(?:签署|签名|签字|簽署|簽名)(?:(?:这份|這份)?(?:遗嘱|遺囑))?)$|^我(?:是)?(?:代替|代|替|代表)我(?:的)?(?:父亲|父親|爸爸|母亲|母親|妈妈|媽媽|姐姐|妹妹|哥哥|弟弟|配偶)(?:在)?签(?:署|字|名)?(?:(?:这|這)份|我的|他的|她的)?(?:遗嘱|遺囑)(?:上)?$|^我(?:的)?(?:父亲|父親|母亲|母親|爸爸|妈妈|媽媽|哥哥|弟弟|姐姐|妹妹)(?:请|請|让|讓)(?:我|本人)(?:替|代|代替|代表)(?:他|她)签(?:署|名|字)?(?:他|她)(?:的)?(?:遗嘱|遺囑)$/u,
};

// A spoken refusal can include an amount without choosing a cash gift.
const giftRefusals = {
  cs: /nepřidávej(?:te)?|nechci (?:přidat|odkázat|darovat)/u,
  da: /tilføj(?:e)? ikke|lad være med at tilføje|vil ikke (?:give|tilføje)/u,
  de: /nicht (?:hinzu|dazu)fügen|nicht (?:hinzu|dazu)(?!\p{L})|kein(?:e[ns]?)? (?:geldgeschenk|vermächtnis)/u,
  es: /no (?:añad(?:as|a|áis|an|ir)|agreg(?:ues|ue|uen|ar)|incluy(?:as|a|an)|incluir|quiero (?:añadir|agregar|dejar|incluir))/u,
  et: /ärge lisage|ära lisa|ei soovi (?:lisada|pärandada)/u,
  fi: /älä lisää|älkää lisätkö|en halua (?:lisätä|jättää)/u,
  fr: /n['’]\s*(?:ajoute\p{L}*|inclu\p{L}*) pas|ne (?:pas (?:ajouter|inclure)|veux pas (?:ajouter|inclure|léguer))/u,
  hr: /nemoj(?:te)? (?:dodati|dodavati|uključiti)|ne (?:dodaj(?:te)?|želim (?:dodati|uključiti))/u,
  is: /ekki (?:bæta við|setja inn)|bættu ekki við|vil ekki (?:bæta við|gefa)/u,
  it: /non (?:aggiung\p{L}*|includ\p{L}*|voglio (?:aggiungere|lasciare|includere))/u,
  mt: /(?:iżżidx|żidx|tinkludix|ma rridx (?:inżid|inħalli|ninkludi))/u,
  nb: /ikke (?:legg(?:e)? til|tilføy\p{L}*)|legg ikke til|vil ikke (?:legge til|gi)/u,
  nl: /niet (?:toevoegen|toe)(?!\p{L})|voeg geen|wil (?:dit|deze) (?:gift|legaat) niet/u,
  pl: /nie (?:doda(?:j|waj)\p{L}*|dodać|uwzględniaj\p{L}*|chcę (?:dodać|zapisać|przekazać))/u,
  pt: /não (?:adicion\p{L}*|acrescent\p{L}*|inclu\p{L}*|quero (?:adicionar|incluir|deixar))/u,
  sk: /nepridávaj(?:te)?|nepridať|nechcem (?:pridať|odkázať|darovať)/u,
  sv: /lägg inte till|inte lägga till|vill inte (?:ge|lägga till|testamentera)/u,
  "zh-Hans": /(?:不(?:要|用|必|想|打算)|别|別)(?:再)?(?:添加|增加|加入|写入|寫入|纳入|納入|留下|赠与|贈與)/u,
};
// The menu already recognizes requests to leave out a gift. At a name
// or item field, check for an explicit instruction at the start of the entry
// even if a saved answer is reopened in another language.
const omissionRequests = [
  /^(?:please )?(?:do not|don't) (?:add|include|list|name|appoint|give|leave)(?: |$)/u,
  /^(?:(?:please )?(?:exclude|remove|delete|omit|leave out)|please skip|i refuse|no gifts? (?:to|for)|(?:anyone|anybody|everyone|everybody) (?:but|except)) \S/u,
  /^neither .+ nor \S/u,
  ...Object.values(giftRefusals),
];
const requestsOmission = text => omissionRequests.some(rule => rule.exec(text)?.index === 0);

export function declinesGift(raw) {
  return Boolean(giftRefusals[currentLanguage()]?.test(normalize(raw)));
}

const chineseSelfRepresentation = /^(?:我(?:是)?)?代表\s*(?:我(?:的)?(?:自己|本人)|本人|自己)(?:(?:立|订立|訂立|写|寫|签署|簽署)(?:(?:这|這|该|該)份)?(?:遗嘱|遺囑))?$/u;
const englishWillForNamedPerson = /^[Ii](?: am|['’]m) (?:making|writing|preparing|signing) (?:a|this|the) will for \p{Lu}[\p{L}\p{M}'’\p{Pd}]*(?: \p{Lu}[\p{L}\p{M}'’\p{Pd}]*){1,4}\.?$/u;

// A visitor can type in a different language from either the page or the
// document. Match the *statement*, never the spelling or length of a name.
// These are reasons to revisit the service's existing questions. Do not
// infer the person's age or apply a new legal threshold from free text.
const personalAge = [
  /^i (?:will (?:be|turn)|turn|am turning|'m turning) (?:\d{1,3}|[\p{L} -]{2,24}) (?:next (?:week|month|year)|soon|tomorrow|in |on )/u,
  /(?:^|[ ,])(?:i am|i'm|im|my age is) (?:only |just |still |now |a )?(?:\d{1,3}(?!\d)|(?:under|below|not yet) (?:\d{1,3}|eighteen|nineteen|twenty[ -]one)|(?:a )?minor|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)(?!\p{L})|[\p{L} -]{1,30}[ -](?:years?[ -]old|yrs old))(?!\p{L})/u,
  /^(?:i am|i'm|im) (?:not yet (?:an adult|of age)|under[ -]?age)$|^i (?:just |only )?turned (?:\d{1,3}|[\p{L}-]{2,17})(?: today| yesterday| last (?:week|month|year))?$/u,
  /^(?:je n'ai que|j'ai(?: seulement| à peine)?) [\p{L}\d-]{1,34} ans?(?!\p{L})/u,
  /^(?:yo )?(?:(?:solo|sólo|apenas) )?tengo .{1,34} años?(?!\p{L})/u,
  /^ich bin .{1,36} jahre?(?: alt)?(?!\p{L})/u,
  /^(?:io )?ho .{1,34} anni(?!\p{L})/u,
  /^ik ben .{1,34} jaar(?: oud)?(?!\p{L})/u,
  /^(?:jeg er|jag är) .{1,34} år(?!\p{L})/u,
  /^(?:minä )?olen .{1,34}[ -]?vuotias(?!\p{L})|^(?:minä )?olen .{1,34} vuotta(?: vanha)?(?!\p{L})/u,
  /^ég er .{1,34} ára(?!\p{L})/u,
  /^(?:eu )?tenho .{1,34} anos?(?!\p{L})/u,
  /^(?:ma )?olen .{1,36}(?:aastane| aastat vana)(?!\p{L})/u,
  /^je mi .{1,36} (?:let|roky?)(?!\p{L})/u,
  /^(?:ja )?(?:mam|mám|imam) .{1,36} (?:lat|lata|rokov|roky|godina|godine)(?!\p{L})/u,
  /^(?:jien )?għandi .{1,36} (?:sena|snin)(?!\p{L})/u,
  /^我(?:今年|现在|現在|才|只有|刚满|剛滿|刚|剛|已经|已經|还没满|還沒滿|是|還|还|仅|僅| )*[\d零〇一二两兩三四五六七八九十百 ]{1,10}[岁歲]/u,
];

// These forms mean making the instrument for another person. Keep them
// separate from giving something to a relative or naming a beneficiary.
const writingForAnother = [
  /^(?:this|it)(?: is|'s) (?:my \p{L}+'s|his|her|their|someone else's) will(?!\p{L})/u,
  /^(?:i am|i'm|im|i) (?:making|writing|drafting|preparing|signing|doing|completing|filling (?:in|out)|write|sign|make) (?:his|her|their|someone else's) will(?!\p{L})/u,
  /^(?:i am|i'm|im|i) (?:filling (?:this|it) (?:out|in)|doing this|signing this|writing this|completing this) for (?:my \p{L}+|someone else|another person|her|him|them)(?!\p{L})/u,
  /^(?:i(?: am|'m|m) |i )(?:going to |want to |need to |have to )?(?:mak(?:e|ing)|writ(?:e|ing)|prepar(?:e|ing)|sign(?:ing)?|do(?:ing)?|draft(?:ing)?|fill(?:ing)? (?:in|out)|complet(?:e|ing)) (?:a |the |this )?will for (?:my (?:mother|father|mom|mum|mama|dad|parent|wife|husband|spouse|partner|sister|brother|grandmother|grandfather|aunt|uncle|friend|client)|someone else|another person|her|him|them)(?!\p{L})/u,
  /^(?:i am|i'm|im|i) (?:making|writing|drafting|preparing|signing|doing|completing|filling (?:in|out)|write|sign|make) my \p{L}+'s will(?!\p{L})/u,
  /^je (?:rédige|fais|prépare|signe|suis en train de rédiger) (?:ce|un|le) testament pour (?:ma|mon|mes|quelqu'un) /u,
  /^(?:yo )?(?:estoy (?:haciendo|escribiendo|redactando|preparando|firmando)|hago|redacto|escribo|firmo) (?:este|el|un) testamento para (?:mi|otra) /u,
  /^ich (?:schreibe|erstelle|verfasse|mache|unterschreibe) (?:dieses|das|ein) testament für (?:meine[nr]?|jemand) /u,
  /^(?:io )?(?:sto (?:scrivendo|facendo|preparando|firmando)|scrivo|faccio|firmo) (?:questo|il|un) testamento per (?:mi[ao]|un'altra) /u,
  /^ik (?:schrijf|maak|onderteken) (?:dit|een|het) testament voor (?:mijn|iemand) /u,
  /^(?:jeg|jag) (?:skriver|lager|laver|gör|upprättar) (?:dette|det här|detta|et|ett) testament(?:e|et)? (?:för|for|åt) (?:min|mamma|pappa|moren|faren|noen|någon) /u,
  /^(?:minä )?(?:kirjoitan|teen|laadin) (?:tämän )?testamentin .{1,48} puolesta$/u,
  /^ég (?:skrifa|geri|undirrita) (?:þessa )?erfðaskrá fyrir .{1,40} mín[an]$/u,
  /^(?:eu )?(?:estou a (?:fazer|escrever|preparar|assinar)|faço|escrevo|assino) (?:este|um|o) testamento para (?:a |o )?(?:minha|meu|outra) /u,
  /^(?:ma )?(?:koostan|kirjutan|teen) (?:seda )?testamenti .{1,48} eest$/u,
  /^(?:já )?(?:píšu|píši|sepisuji) (?:tuto )?závěť (?:za|pro) (?!sebe)/u,
  /^(?:ja )?(?:piszę|sporządzam) (?:ten )?testament (?:za|dla) (?!siebie)/u,
  /^(?:ja )?(?:pišem|sastavljam) (?:ovu )?oporuku za (?!sebe)/u,
  /^(?:ja )?(?:píšem|spisujem) (?:tento )?závet (?:za|pre) (?!seba)/u,
  /^(?:jien )?(?:qed )?(?:nikteb|nagħmel|niffirma) (?:dan )?(?:it-)?testment għal (?!ija)/u,
  /^我(?:正在|在|是|要|想|打算|将|將|正| )*(?:替|给|給|帮|幫|为|為|代表|代替)(?!我?自己|本人).{1,30}(?:写|寫|立|起草|签|簽|订立|訂立).{0,10}(?:遗嘱|遺囑)/u,
];

// The interview asks about personal decisions, not just overt coercion.
// Match first-person statements, including in a different interview language.
// References to another person's needs or help at a notary are not declarations.
const cannotChoose = [
  /^i (?:can ?not|can't|am unable to|do not get to|don't get to) (?:make (?:my (?:own )?|these )?(?:choices?|decisions?)|decide (?:for myself|on my own|independently))(?: (?:about|on|for|regarding|in) (?:my|this|the) will)?(?: (?:myself|by myself|on my own|independently|without help))?$/u,
  /^(?:someone else|my (?:parent|mother|father|wife|husband|spouse|partner|daughter|son|sister|brother|carer|caregiver|guardian)) (?:is (?:making|taking)|makes|has made) (?:all )?(?:my|the) (?:decisions|choices) (?:about|in|for) (?:this|my) will(?: for me)?$/u,
  /^(?:a|the) court (?:gave|has given) (?:someone else|my \p{L}+) control (?:of|over) my (?:decisions|choices)(?: about (?:my|this) will)?$/u,
  /^je (?:ne )?(?:peux|sais) pas (?:prendre (?:mes (?:propres )?|de )?décisions|décider (?:par |pour )?moi-même)(?: (?:seul[e]?|par moi-même))?$/u,
  /^(?:yo )?no puedo (?:tomar (?:mis (?:propias )?)?decisiones|decidir por mí mism[oa])(?: por mi cuenta)?$/u,
  /^ich kann (?:keine (?:eigenen )?entscheidungen (?:selbst )?treffen|nicht (?:selbst|selbstständig) entscheiden)$/u,
  /^(?:io )?non (?:posso|riesco a) (?:prendere (?:le mie )?decisioni|decidere) (?:in autonomia|da sol[oa])$/u,
  /^ik kan (?:zelf geen beslissingen nemen|geen (?:eigen )?beslissingen (?:zelf )?nemen|niet (?:zelf|zelfstandig) (?:beslissen|beslissingen nemen))$/u,
  /^jeg kan ikke (?:selv )?(?:træffe|tage|ta) (?:mine )?(?:egne )?beslutninger(?: (?:selv|på egen (?:hånd|hand)))?$/u,
  /^jag kan inte (?:själv )?fatta (?:mina )?(?:egna )?beslut(?: själv)?$/u,
  /^(?:minä )?en (?:pysty tekemään|voi tehdä) (?:omia |itse )?päätöksiä(?:ni)?$/u,
  /^ég get ekki tekið (?:eigin )?ákvarðanir(?: sjálf(?:ur)?)?$/u,
  /^(?:eu )?não (?:consigo|posso) (?:tomar (?:as )?(?:minhas )?(?:próprias )?decisões|decidir por mim)(?: sozinh[oa])?$/u,
  /^(?:ma )?ei (?:saa|suuda) (?:ise |iseseisvalt )?otsustada$/u,
  /^(?:já )?nem(?:ohu|ůžu) se (?:rozhodovat|rozhodnout) (?:samostatně|sám|sama)$/u,
  /^(?:ja )?nie mogę (?:samodzielnie )?(?:podejmować|podjąć) (?:własnych )?decyzji(?: samodzielnie)?$/u,
  /^(?:ja )?ne mogu (?:samostalno )?(?:donositi|donijeti) (?:vlastite )?odluke(?: samostalno)?$/u,
  /^(?:ja )?nemôžem sa (?:rozhodovať|rozhodnúť) (?:samostatne|sám|sama)$/u,
  /^(?:jien )?ma nistax nieħu (?:d-)?deċiżjonijiet(?: tiegħi)?(?: stess| waħdi)?$/u,
  /^我(?:不能|无法|無法|没法|沒法|不能够)(?:自己|自行|独立|獨立)(?:做出?|作出?)?(?:决定|決定|选择|選擇)$/u,
];
export function makerConcern(raw, includeRepresentative=true) {
  const parts=normalize(raw).split(/[.!;。！；]/u);
  for(const part of parts){
    const answer=part.trim().replace(/^i'm /u,"i am ");
    if(!answer || /[?？¿]/u.test(answer))continue;
    if(cannotChoose.some(rule=>rule.test(answer)))return "choice";
    if(/^i (?:don't|do not) understand (?:my|this|the) will(?: at all)?$/u.test(answer) ||
      /^i (?:need|require) (?:an? )?(?:interpreter|translator) to (?:understand|read) (?:this|the|my) will$/u.test(answer))
      return "ability";
    if(personalAge.some(rule=>rule.test(answer)) && !/^(?:i am|im) one of /u.test(answer))return "age";
    if(/^i (?:cannot|can't|can not|am unable to) (?:read|understand|sign) (?:this|the|my)(?: will)?(?: (?:myself|on my own|without help|independently))?$/u.test(answer))return "ability";
    if(writingForAnother.some(rule=>rule.test(answer)) ||
       includeRepresentative && Object.values(representativeStatement).some(rule=>rule.test(answer)) && !chineseSelfRepresentation.test(answer))
      return "other";
  }
  if(includeRepresentative && englishWillForNamedPerson.test(raw.normalize("NFKC").trim().replace(/\s+/gu," ")))return "other";
  return "";
}

// A complete first-person declaration belongs in a note, not a name. Some
// languages allow the subject to be implicit in the verb.
const statesOwnDecisions = [
  /^i (?:make|am making) my own (?:choices|decisions)$/u,
  /^je prends mes (?:propres )?décisions$/u,
  /^(?:yo )?tomo mis (?:propias )?decisiones$/u,
  /^ich treffe meine (?:eigenen )?entscheidungen$/u,
  /^(?:io )?prendo (?:le mie )?decisioni in autonomia$/u,
  /^ik neem mijn (?:eigen )?beslissingen$/u,
  /^jeg (?:træffer|tar) mine (?:egne )?beslutninger$/u,
  /^jag fattar (?:mina )?egna beslut$/u,
  /^(?:minä )?teen (?:omat )?päätökseni$/u,
  /^ég tek mínar (?:eigin )?ákvarðanir$/u,
  /^(?:eu )?tomo (?:as )?minhas (?:próprias )?decisões$/u,
  /^(?:ma )?otsustan ise$/u,
  /^(?:já )?rozhoduji se (?:samostatně|sám|sama)$/u,
  /^(?:ja )?(?:samodzielnie podejmuję decyzje|podejmuję decyzje samodzielnie)$/u,
  /^(?:ja )?(?:samostalno donosim odluke|donosim odluke samostalno)$/u,
  /^(?:ja )?rozhodujem sa (?:samostatne|sám|sama)$/u,
  /^(?:jien )?nieħu (?:d-)?deċiżjonijiet tiegħi (?:stess|waħdi)$/u,
  /^我自己(?:作|做)(?:出)?(?:决定|決定)$/u,
];
// Statements about making a will can refer to the reason for making it.
// Ask for a name without assigning them a meaning such as representation.
export function describedWill(raw) {
  const text=normalize(raw).replace(/[.。]+$/u,"");
  return /^(?:i am|i'm|im|i) (?:making|writing|drafting|preparing|signing|doing|completing|filling (?:in|out)|write|sign|make) (?:a|my|this|the) will(?: |$)/u.test(text) ||
    statesOwnDecisions.some(pattern=>pattern.test(text));
}

// A note can include names, ages and questions about other people. Only
// intervene on a direct disclosure about the writer. Do not interpret a
// reported beneficiary's age as the age of the person making this will.
export function noteConcern(raw) {
  if(disclosesPressure(raw))return "pressure";
  for(const part of normalize(raw).split(/[.!;。！；]/u)){
    const text=part.trim(),issue=makerConcern(text,false);
    if(!issue)continue;
    if(issue!=="age")return issue;
    // Read the speaker's own age only. A later number can belong to
    // another person. A hyphenated number such as twenty-five is one unit.
    const statement=text.replace(/^i'm /u,"i am ").replace(/^i (?:just |only )?turned /u,"i am ");
    if(/^(?:i am|im|my age is) (?:just |only |still |now )?(?:(?:a )?minor|under[ -]?age|(?:under|below|not yet) (?:[1-9]|1[0-8]|eighteen|an adult|of age)|[1-9]|1[0-7]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)(?![\p{L}\d])/u.test(statement) ||
      /^i (?:turn|am turning|will turn|will be) (?:18|eighteen) /u.test(statement))return "age";
    if(/^(?:i |i'm |im |my age is )/u.test(text))continue;
    if(/(?:^| )(?:(?:[1-9]|1[0-7])(?= (?:ans?|años?|anni|jahre?|jaar|år|vuotta|ára|anos?|let|lat|rokov|godina|snin|sena)\b)|douze|doce|zwölf|dodici|twaalf|tolv|kaksitoista|tólf|doze|dvanáct|dwanaście|dvanaest|dvanásť|tnax)(?![\p{L}\d])|kaheteistkümne|(?:十二|12)[岁歲]/u.test(text))return "age";
  }
  return "";
}

export function representsSomeoneElse(raw, {makerField = false} = {}) {
  const answer = normalize(raw).replace(/[.。]+$/, "").replace(/^i'm /u,"i am ");
  const language = currentLanguage();
  if (language === "zh-Hans" && chineseSelfRepresentation.test(answer)) return false;
  return representativeStatement[language].test(answer) || representativeStatement.en.test(answer) ||
    (makerField && englishWillForNamedPerson.test(raw.normalize("NFKC").trim().replace(/\s+/gu, " ")));
}

const englishRealProperty = /^(?:(?:my|our|the|an?)(?: own)? )?(?:(?:small|little|large|old|new|family|holiday|summer|country|lakeside|rental|vacation|studio) )*(?:house|town[ -]?house|cottage|apartment|flat|bungalow|condominium|condo|cabin)s?(?: (?:i|we) own(?: outright)?)?(?: (?:in|at|near|on|by|outside) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u;
const englishWholeBusinessOrLand = /^(?:(?:my|our|the|an?)(?: own)? )?(?:(?:family|private|sole|joint|small|local|retail|consulting|accounting|landscaping|repair|coffee|flower|general|grocery|vacant|wooded) )*(?:business(?:es)?|compan(?:y|ies)|shops?|stores?|fields?|acreage|orchards?|vineyards?)(?: (?:in|at|near|on|by|outside|called|named) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u;
// A draft can keep its typed gift description when the visitor changes languages.
const farmlandDescriptions = [
  /^(?:(?:mein|unser)(?:e[rsnm]?)? |(?:das|die|ein(?:e[rsnm]?)?) )?(?:ackerland|grünland|landwirtschaftlich(?:e|es) (?:grundstück|fläche))(?![\p{L}\p{M}])/u,
  /^(?:(?:minu|mu|meie|oma) )?(?:põllu(?:majandus)?maa|haritav maa)(?![\p{L}\p{M}])/u,
  /^(?:(?:minun|meidän|oma) )?(?:viljelys|pelto|metsä)maa(?:ni|si|mme|nne|nsa|nsä)?(?![\p{L}\p{M}])/u,
  /^(?:(?:moja|moje|naša|naše) )?poljoprivredn[aoeui] (?:zemlj[aeiu]|zemljišt[aeu])(?![\p{L}\p{M}])/u,
  /^(?:(?:mitt|minn|mín|okkar) )?ræktarland(?:ið|i|inu|s|sins)?(?![\p{L}\p{M}])/u,
  /^(?:(?:mitt|min|vårt|vår|et|en) )?(?:jordbruksareal(?:et|ene|er)?|dyrkingsareal(?:et|ene|er)?|jordbruksjord(?:a|en)?)(?![\p{L}\p{M}])/u,
  /^(?:(?:mijn|ons|onze|de|het|een) )?(?:landbouwgrond|akkerland|weiland)(?![\p{L}\p{M}])/u,
  /^(?:(?:mój|moje|moja|nasz|nasza|nasze) )?(?:(?:grunty?|ziemia) roln[aye]|grunty(?= (?:w|pod|koło|niedaleko) |$))(?![\p{L}\p{M}])/u,
  /^(?:(?:min|mitt|vår|vårt|en|ett) )?(?:jordbruks|åker|skogs)mark(?:en)?(?![\p{L}\p{M}])/u,
  /^(?:我(?:们|們)?(?:在[\p{Script=Han} ]{1,30})?的)?(?:[一两兩二三四五六七八九十\d]+[块塊]地|宅基地|耕地|[农農]用地)(?:在[\p{Script=Han} ]{1,30})?$/u,
];
const germanWholeBusiness = /^(?:(?:mein|unser|ein)(?:e|en|em|er|es)? |(?:der|die|das) )?(?:(?:eigen|privat|klein|groß|alt|neu|gemeinsam|örtlich)(?:e|en|em|er|es) )*(?:unternehmen|betrieb(?:e)?|firma|firmen|geschäft(?:e)?)(?: (?:in|bei|nahe|am|namens) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u;
const wholeEnterprise = [
  /^(?:(?:(?:la|una) )?(?:(?:mia|nostra) )?|l')(?:(?:piccola|privata|familiare) )*(?:impresa|azienda|società)(?: (?:a|in|presso|chiamata|denominata) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u,
  /^(?:(?:min|vår|mitt|vårt|en|et) )?(?:bedrift(?:en)?|firma(?:et)?|selskap(?:et)?)(?: (?:min|mitt|vår|vårt))?(?: (?:i|på|ved|som heter) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u,
  /^(?:(?:môj|moja|naša|náš) )?(?:(?:malý|malá|vlastný|vlastná|rodinný|rodinná) )*(?:podnik|firma|spoločnosť)(?: (?:v|vo|pri|s názvom) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u,
];
const swedishRealProperty = /^(?:(?:min|mitt|vår|vårt|mina|våra|en|ett|den|det|de) )?(?:(?:egen|eget|egna|gamla|gammal|gammalt|lilla|liten|litet|stora|stor|stort) )*(?:sommarstug(?:a|an|or|orna)|sommarhus(?:et)?|fritidshus(?:et)?|stug(?:a|an|or|orna)|hus(?:et)?|vill(?:a|an|or|orna)|lägenhet(?:en|er|erna)?)(?: (?:i|vid|i närheten av|utanför|på) [\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\p{Pd}]{0,62})?$/u;

// A framed image can show the company without being owned by the company.
const spanishCompanyPicture = /^(mi (?:propia )?(?:fotografía|foto|imagen) enmarcada) de (?:mi|nuestra) (?:empresa|compañía)(?: en [\p{L}\p{M}'\p{Pd}]{1,38})?$/u;

// The same variant lists also apply when revalidating in an account service
// without the visitor’s language catalog. Use the boundaries of the original
// terms, since the current screen language need not be their language.
const ownershipLanguages = Object.keys(ownership);
const savedOwnershipTerms = [...new Set(Object.entries(variants)
  .filter(([code]) => code !== "zh-Hans")
  .flatMap(([,group]) => group.ownership.map(normalize)))];
function disputedGift(description) {
  const text = description.replace(spanishCompanyPicture, "$1");
  return disputedKeepsake.test(text) || chineseDisputedKeepsake.test(text) ||
    activePurchaseLoan.test(text) || chinesePurchaseLoan.test(text) ||
    borrowedKeepsake.test(text) || chineseBorrowedKeepsake.test(text) ||
    icelandicOwnership.some(pattern => pattern.test(text)) ||
    belongsToSomeoneElse(text) ||
    ownershipLanguages.some(code => sharedKeepsakeInterest[code].test(text) ||
      incompleteKeepsakeOwnership[code]?.test(text)) ||
    variants["zh-Hans"].ownership.some(term => text.includes(term)) ||
    savedOwnershipTerms.some(term => includesTerm(text, term, false));
}

// A draft keeps the original description when the interview language changes.
// Recognize explicit directions to divide a single gift even when rechecking a
// saved answer without a catalog. Avoid isolated words such as "lige" or "lika"
// that can also describe an object.
const equalGiftShares = [
  "in equal parts", "in equal portions", "in equal shares",
  "rovným dílem", "stejným dílem", "rovnými díly",
  "lige store dele", "lige store andele", "ligelig deling", "dele ligeligt", "deles ligeligt", "fordeles ligeligt",
  "zu gleichen teilen", "zu gleichen anteilen", "gleichmäßig aufteilen",
  "a partes iguales", "en partes iguales", "por igual",
  "võrdsetes osades", "võrdselt jagamiseks", "võrdselt jagada", "jagada võrdselt",
  "yhtä suurin osuuksin", "yhtä suuriin osiin", "yhtä suuret osuudet", "jaettavaksi tasan", "jaetaan tasan", "jakaa tasan",
  "à parts égales", "en parts égales", "en portions égales",
  "u jednakim dijelovima", "na jednake dijelove", "jednako dijeliti", "podijeliti jednako",
  "í jöfnum hlutum", "til jafns", "skipt jafnt", "skipta jafnt",
  "in parti uguali", "in quote uguali", "in parti eguali",
  "ishma ndaqs", "ishma indaqs", "partijiet indaqs", "partijiet ndaqs", "b'mod ugwali",
  "i like deler", "til lik fordeling", "dele likt", "deles likt", "fordeles likt",
  "in gelijke delen", "voor gelijke delen", "gelijke aandelen", "gelijk verdelen", "gelijk delen",
  "w równych częściach", "w równych udziałach", "do równego podziału", "po równo",
  "em partes iguais", "em quotas iguais", "em parcelas iguais", "em quinhões iguais",
  "rovnakým dielom", "rovným dielom", "rovnakými dielmi", "rovným podielom",
  "i lika delar", "lika stora andelar", "dela lika", "delas lika", "fördelas lika",
];
// An adverb such as "lige" or "également" is ambiguous on its own.
// Look for a distribution instruction in the same language as the modifier.
// The two words can occur in either order, with a recipient between them.
const divisionWords = {
  en: ["share shared sharing divide divided dividing distribute distributed distributing split splitting", "equally evenly fairly"],
  fr: ["partager partagé partagée partagés partagées partagent diviser divisé divisée divisés divisées répartir réparti répartie répartis réparties distribuer", "également équitablement"],
  es: ["dividir dividirse dividido dividida repartir repartirse repartido repartida distribuir distribuirse distribuido distribuida compartir", "igualmente equitativamente"],
  de: ["teilen aufteilen verteilen aufgeteilt verteilt teilung aufteilung verteilung aufzuteilen verteile", "gleichmäßig gleichmässig gerecht gleich"],
  it: ["dividere dividersi diviso divisa divisi divise suddividere suddiviso suddivisa ripartire ripartito ripartita spartire distribuire", "equamente ugualmente"],
  nl: ["delen verdelen verdeeld verdeling", "gelijk gelijkelijk eerlijk evenredig"],
  da: ["dele deles opdele fordeles fordele fordelt delt ligedeling", "ligeligt lige ligelig jævnt"],
  sv: ["dela delas fördela fördelas uppdelas fördelad", "lika jämnt rättvist"],
  nb: ["dele deles fordeles fordele fordelt delt", "likt likelig rettferdig"],
  fi: ["jaa jakaa jaetaan jaettavaksi jaettava jaettuna jakakaa", "tasan tasapuolisesti tasaisesti"],
  is: ["skipta skipt deila deilt skiptist dreifa", "jafnt jafnan"],
  pt: ["dividir dividido dividida dividam repartir repartido repartida partilhar partilhado partilhada distribuir distribuído distribuída", "igualmente equitativamente"],
  et: ["jaga jagamiseks jagada jagatav jagataks jaotada jaotamiseks jagatuna jaotatud", "võrdselt ühtlaselt"],
  cs: ["rozdělit rozdělen rozdělený rozdělte rozdělení rozděluje dělit", "stejně rovnoměrně rovnocenně spravedlivě"],
  hr: ["podijeliti podjela podjelu podijeljen podijeljena razdijeliti raspodijeliti dijeliti podijelite podijele", "jednako podjednako ravnomjerno"],
  pl: ["podzielić podzielony podzielona podzielcie dzielić podziału podział rozdzielić rozdzielony rozdzielona", "równo równomiernie sprawiedliwie"],
  sk: ["rozdeliť rozdelený rozdelená rozdelenie rozdeľte deliť", "rovnako rovnomerne spravodlivo"],
  mt: ["jaqsam jinqasam tinqasam jinqasmu nqassam jitqassam titqassam jitqassmu taqsam taqsamha", "indaqs ndaqs ugwalment ugwali"],
};
const divisionInstructions = Object.values(divisionWords).map(([verbs, modifiers]) => [
  new Set(verbs.split(" ")), new Set(modifiers.split(" ")),
]);
function dividesKeepsake(text) {
  if (/均分(?![数數值布])|(?<!水)平分|对半分|對半分|一人一半|各一半|(?:等份|等[额額]|公平)(?:分配|分给|分給|分割)/u.test(text) ||
      equalGiftShares.some(term => includesTerm(text, term, false))) return true;
  const words = text.match(/[\p{L}\p{M}]+/gu) || [];
  return divisionInstructions.some(([verbs, modifiers]) =>
    words.some(word => modifiers.has(word)) && words.some(word => verbs.has(word)));
}

// Some translations of "equally" also describe a finish, a shape or a
// signature. Exclude only that use from the local condition check. Other
// conditions in the same answer must still be checked.
const descriptiveModifiers = {
  da: /\blige (?=vej|linje|kant|side)/gu,
  de: /\bgleichmä(?:ß|ss)ig (?=lackiert|bemalt|gefärbt|gewebt)/gu,
  fr: /également (?=signé|daté|numéroté)/gu,
  nl: /\bgelijk (?=licht|patroon|formaat)/gu,
  pt: /\bigualmente (?=assinad|datad|numerad)/gu,
  sv: /\blika (?=stor[at]? |lång[at]? |bred[at]? )/gu,
  "zh-Hans": /均分(?=[数數值布])|(?<=水)平分/gu,
};

// The recorded answer can be used under a different display language or
// validated on the server. Recognize whole replies only. Never search a
// person's name for these words or apply this list to private messages.
const uncertainReplies = new Set([
  // cs
  "nejsem si jistý", "nevím", "nerozhodnuto", "nemám jistotu", "nejsem si jistá",
  "ještě nevím", "jsem nerozhodnutá", "jsem nerozhodnutý", "nerozhodnutý", "nerozhodnutá",
  "zatím nevím", "ještě jsem se nerozhodl", "ještě jsem se nerozhodla",
  // da
  "ikke sikker", "jeg ved det ikke", "ubesluttet", "jeg er usikker", "jeg er ikke sikker",
  "det ved jeg ikke", "jeg er i tvivl", "jeg har ikke besluttet mig", "jeg er i tvivl endnu", "jeg ved det ikke endnu",
  // de
  "nicht sicher", "ich weiß nicht", "unentschieden", "ich bin unsicher", "ich bin mir nicht sicher",
  "ich bin nicht sicher", "ich weiß es noch nicht", "ich bin unentschlossen", "ich weiss nicht", "ich weiss es noch nicht",
  "ich weiß es nicht", "ich weiss es nicht", "ich bin mir unsicher", "ich habe mich noch nicht entschieden",
  // en
  "i'm not sure", "i am not sure", "i don't know yet", "i am undecided", "i do not know",
  "i do not know yet", "i'm undecided", "i haven't decided", "i haven't decided yet", "i am unsure",
  "i'm unsure", "i'm not sure yet", "i'm not certain", "i'm still not sure", "i don't know",
  "not sure", "undecided",
  // es
  "no estoy seguro", "no sé", "indeciso", "tengo dudas", "no estoy segura",
  "no lo sé todavía", "estoy indecisa", "estoy indeciso", "indecisa", "aún no lo sé",
  "no lo sé", "aún no sé", "no estoy segura todavía", "no estoy seguro todavía", "aún no he decidido",
  // et
  "pole kindel", "ma ei tea", "otsustamata", "ma ei ole kindel", "ma pole kindel",
  "ma ei tea veel", "ma pole veel otsustanud", "ei tea", "ma pole otsustanud",
  // fi
  "en ole varma", "en tiedä", "päättämätön", "en ole vielä varma", "en tiedä vielä",
  "en ole vielä päättänyt", "en vielä tiedä", "en vielä ole varma", "en osaa sanoa", "en ole päättänyt",
  // fr
  "pas sûr", "je ne sais pas", "indécis", "j'ai un doute", "pas sûre",
  "je ne suis pas sûr", "je ne suis pas sûre", "indécise", "je suis indécis", "je suis indécise",
  "je ne sais pas encore", "j'hésite", "je n'ai pas encore décidé", "je ne suis pas certain", "je ne suis pas certaine",
  // hr
  "nisam siguran", "ne znam", "neodlučno", "ne znam pouzdano", "nisam sigurna",
  "nisam posve sigurna", "još nisam odlučila", "nisam posve siguran", "još nisam odlučio", "neodlučna sam",
  "neodlučan sam", "nisam još odlučila", "nisam još odlučio", "ne znam još", "još ne znam",
  "neodlučan", "neodlučna",
  // is
  "ekki viss", "ég veit ekki", "óákveðinn", "ég er óviss", "ég er ekki viss",
  "ég er ekki viss ennþá", "ég veit það ekki", "ég er ekki viss enn", "ég veit það ekki enn", "ég veit ekki enn",
  "óákveðin", "óákveðið", "ég er óákveðin", "ég er óákveðinn",
  // it
  "non sicuro", "non lo so", "indeciso", "ho dei dubbi", "non sono sicuro",
  "non sono sicura", "non sicura", "sono indecisa", "sono indeciso", "indecisa",
  "non lo so ancora", "non ho ancora deciso", "non sono certa", "non sono certo",
  // mt
  "mhux ċert", "ma nafx", "mhux deċiż", "jien mhux ċert", "ma nafx żgur",
  "mhux ċerta", "m'iniex ċert", "m'iniex ċerta", "jien mhux ċerta", "mhux deċiża",
  "m'iniex deċiża", "m'iniex deċiż", "għadni ma nafx", "għadni ma ddeċidejtx",
  // nb
  "ikke sikker", "jeg vet ikke", "ubestemt", "jeg er usikker", "jeg er ikke sikker",
  "jeg vet ikke ennå", "jeg har ikke bestemt meg", "vet ikke", "vet ikke ennå", "det vet jeg ikke",
  // nl
  "niet zeker", "ik weet het niet", "onbeslist", "ik weet het niet zeker", "ik weet het nog niet",
  "ik twijfel nog", "ik heb nog niet besloten", "ik weet het nog niet zeker", "ik ben er niet zeker van", "ik twijfel",
  // pl
  "nie jestem pewien", "nie wiem", "niezdecydowany", "nie mam pewności", "nie jestem pewny",
  "nie jestem pewna", "jestem niezdecydowana", "jestem niezdecydowany", "niezdecydowana", "jeszcze nie wiem",
  "nie wiem jeszcze", "jeszcze nie zdecydowałam", "jeszcze nie zdecydowałem",
  // pt
  "não tenho a certeza", "não sei", "indeciso", "não estou certo", "não estou certa",
  "estou indecisa", "estou indeciso", "não estou seguro", "não estou segura", "indecisa",
  "ainda não sei", "não sei ainda", "não tenho certeza", "ainda não decidi",
  // sk
  "nie som si istý", "neviem", "nerozhodnutý", "nemám istotu", "nie som si istá",
  "som nerozhodnutá", "ešte neviem", "som nerozhodnutý", "nerozhodnutá", "ešte som sa nerozhodol",
  "ešte som sa nerozhodla",
  // sv
  "osäker", "jag vet inte", "obestämd", "jag är osäker", "jag är inte säker",
  "vet inte än", "jag har inte bestämt mig", "jag vet inte än", "jag har inte bestämt mig än", "vet inte",
  "inte säker",
  // zh-Hans
  "不确定", "我不知道", "未决定", "我不确定", "我还不知道",
  "我还没决定", "我还不确定", "我没想好", "我还没想好", "不知道",
  "还不知道", "还没决定", "我还未决定", "我不清楚", "我不確定",
  "還不知道", "我還不知道", "我還沒決定", "不確定",
]);
const expressesUncertainty = value => uncertainReplies.has(value.replace(/[.!?;,，。！？]+$/u,"").trim());

// A relationship alone cannot identify a person. Check the entire description in
// every edition because a draft can be resumed in a different language.
const unnamedPeople = [
  /^(?:a (?:very )?(?:close |good |best |dear |longtime |childhood |distant )?(?:friend|cousin|sibling|relative|neighbou?r|colleague|brother|sister|nephew|niece|grandchild|child|son|daughter|classmate|coworker|co-worker) of (?:mine|ours)|a family member|the person i (?:choose|chose)|whoever is left|some(?:body|one) i know)$/u,
  /^(?:any one|any|one|either|both|some|all|one or more) of (?:my|our) (?:close |best |youngest |oldest |eldest )?(?:friends|neighbou?rs|siblings|brothers|sisters|cousins|sons|daughters|children|kids|grandchildren|nephews|nieces|relatives|colleagues)$/u,
  /^(?:jedno z mých dětí|jeden z mých synů|jedna z mých dcer)$/u,
  /^(?:et af (?:mine|vores) børn|en af (?:mine|vores) (?:sønner|døtre|venner))$/u,
  /^(?:eines meiner kinder|einer meiner (?:söhne|freunde)|eine meiner (?:töchter|freundinnen))$/u,
  /^(?:uno de mis (?:hijos|amigos)|una de mis (?:hijas|amigas))$/u,
  /^üks (?:mu|minu|meie) (?:lastest|poegadest|tütardest)$/u,
  /^(?:yksi|eräs) (?:lapsistani|pojistani|tyttäristäni)$/u,
  /^(?:un de mes (?:enfants|fils)|une de mes (?:enfants|filles))$/u,
  /^(?:jedno od moje djece|jedan od mojih (?:sinova|prijatelja)|jedna od mojih (?:kćeri|prijateljica))$/u,
  /^(?:eitt af börnunum mínum|einn af sonum mínum|ein af dætrum mínum)$/u,
  /^(?:uno dei miei (?:figli|amici)|una delle mie (?:figlie|amiche))$/u,
  /^(?:wieħed|waħda) minn (?:uliedi|sħabi)$/u,
  /^(?:ett av barna mine|en av (?:sønnene|døtrene|vennene) mine)$/u,
  /^(?:een|één) van (?:mijn|onze) (?:kinderen|zonen|dochters|vrienden|vriendinnen)$/u,
  /^(?:jedno z moich dzieci|jeden z moich synów|jedna z moich córek)$/u,
  /^(?:um dos meus (?:filhos|amigos)|uma das minhas (?:filhas|amigas))$/u,
  /^(?:jedno z mojich detí|jeden z mojich synov|jedna z mojich dcér)$/u,
  /^(?:ett av (?:mina|våra) barn|en av (?:mina|våra) (?:söner|döttrar))$/u,
  /^我(?:们|們)?的?一[个位個](?:孩子|[儿兒]子|女[儿兒])$/u,
  /^(?:jeden z mých (?:přátel|kamarádů)|jedna z mých (?:kamarádek|přítelkyň))$/u,
  /^en (?:god )?ven(?:inde)? af (?:mig|os)$/u,
  /^ein(?:e)? (?:gute? |guter )?freund(?:in)? von (?:mir|uns)$/u,
  /^(?:un (?:buen )?amigo mío|una (?:buena )?amiga mía)$/u,
  /^üks (?:mu|minu|meie) sõpradest$/u,
  /^(?:(?:eräs|yksi) ystävistäni|eräs ystäväni)$/u,
  /^(?:un (?:bon )?ami à moi|une (?:bonne )?amie à moi|un de mes amis|une de mes amies)$/u,
  /^(?:jedan moj (?:dobar )?prijatelj|jedna moja (?:dobra )?prijateljica)$/u,
  /^(?:vinur minn|vinkona mín|einn af vinum mínum|ein af vinkonum mínum)$/u,
  /^(?:un mio (?:caro )?amico|una mia (?:cara )?amica|un amico mio|un'amica mia)$/u,
  /^ħabib(?:a)? tiegħi$/u,
  /^en (?:god )?venn(?:inne)? av (?:meg|oss)$/u,
  /^een (?:goede )?vriend(?:in)? van (?:mij|ons)$/u,
  /^(?:jeden z moich (?:przyjaciół|znajomych)|jedna z moich (?:przyjaciółek|znajomych))$/u,
  /^(?:um (?:bom )?amigo meu|uma (?:boa )?amiga minha)$/u,
  /^(?:jeden z mojich (?:priateľov|kamarátov)|jedna z mojich (?:priateliek|kamarátok))$/u,
  /^(?:en (?:god )?vän till (?:mig|oss)|en av (?:mina|våra) vänner)$/u,
  /^我的?一[个位個](?:好)?朋友$/u,
];
export function unnamedPerson(text) {
  const value=normalize(text).replace(/[.!?;,，。！？]+$/u,"").trim();
  if (requestsOmission(value) || /^(?:not \S+ \S+.*|no one else|nobody else)$/u.test(value)) return true;
  const plain=recipientDescription(value,currentLanguage());
  // The answer can be in a different supported language from the interview.
  // Require a complete description, never a surname match on its own.
  if (Object.keys(relationshipDescription).some(lang => isRelationshipDescription(value,lang)) ||
      ["mé dítě","můj manžel nebo moje manželka","můj přítel","mein ehepartner",
       "mi hija o mi hijo","minu partner","barn mitt","makinn minn","mio figlio o mia figlia",
       "ħui","o meu filho ou a minha filha","môj manžel alebo moja manželka","môj priateľ",
       "den jag är gift med","我的姐姐或妹妹","我的兄弟(哥哥或弟弟)"].includes(value)) return true;
  return unnamedPeople.some(pattern=>pattern.test(value) || (plain!==value && pattern.test(plain)));
}

export function recipientClarification(raw) {
  const language = currentLanguage();
  const value = normalize(raw).replace(/[.!?;,，。！？]+$/u, "").trim();
  const description = recipientDescription(value, language);
  const terms = lexicon();
  if (unnamedPerson(value) || isRelationshipDescription(value, language) || terms.relationship.includes(description)) return "relationship";
  if (terms.unnamed.includes(description)) return "unnamed";
  if (expressesUncertainty(value) || terms.uncertain.includes(description) || uncertainRecipient[language]?.test(value)) return "uncertain";
  return "";
}

// A saved gift can be reopened in another language. Match full trust
// instructions regardless of the current edition, never the word "trust" alone.
const trustInstructions = [
  "in trust", "en fiducie", "en fideicomiso", "in treuhand", "i en trust",
  "trustissa", "í fjárvörslu", "usaldusfondis", "ve svěřenském fondu",
  "w ramach trustu", "u trustu", "v truste", "fi trust", "信托中",
  ...Object.values(variants).flatMap(v => v.trust ?? []),
  "num trust", "em um trust", "para um trust", "num fundo fiduciário", "para um fideicomisso"
].map(normalize);
const hasTrustInstruction = text =>
  trustInstructions.some(term => includesTerm(text,term,term === "信托中"));

// A person can be named Om or Caso, and 若 is common in Chinese names.
// Match full survival or age conditions, including in a saved answer
// reopened in a different language. Never trim the instruction off a name.
const nameConditions = [
  /(?:if|provided that) (?:he|she|they) (?:survives?|outlives?) me/u,
  /(?:pokud|jestliže) (?:mě|mne) přežije/u,
  /(?:hvis|såfremt|om) (?:hun|han|de) overlever (?:mig|meg)/u,
  /(?:wenn|falls|sofern) (?:sie|er) mich überlebt/u,
  /(?:si|siempre que) (?:me sobreviv[ae]|se (?:casa|case|gradúa|gradúe)|cumple la condición)/u,
  /(?:juhul )?kui ta elab minust kauem/u,
  /(?:jos|mikäli) hän elää minua (?:pidempään|kauemmin)/u,
  /(?:si elle|s'il) me survit|à condition qu'(?:il|elle) me survive/u,
  /(?:ako|ukoliko) me nadživi/u,
  /ef (?:hún|hann) lifir mig/u,
  /(?:se|qualora) mi sopravviv[ae]/u,
  /jekk (?:tibqa' ħajja|jibqa' ħaj) warajja/u,
  /(?:als|indien) (?:hij|zij|ze) (?:mij|me) overleeft/u,
  /(?:je[żz]eli|je[śs]li|gdy|kiedy|o ile) (?:(?:on|ona) )?(?:r[óo]wnie[żz] )?(?:(?:mnie )?prze[żz]yje|b[ęe]dzie pe[łl]noletnia?|[us]ko[ńn]czy|osi[ąa]gnie|do[żz]yje)/u,
  /(?:se|caso) (?:me sobreviva|me sobreviver|sobreviva a mim|sobreviver a mim)/u,
  /(?:ak|pokiaľ) ma prežije/u,
  /(?:om|ifall) (?:han|hon|hen|de) överlever mig/u,
].map(pattern => new RegExp("(?<![\\p{L}\\p{M}])(?:" + pattern.source + ")(?![\\p{L}\\p{M}])", "u"));
export function includesNameCondition(raw) {
  const value = normalize(raw);
  if (requestsOmission(value)) return true;
  return /(?:若|假如|如果|倘若)(?:他|她|该人|受益人)?(?:在我去世后仍(?:然)?(?:在世|健在|活着)|比我活得久|后于我去世)/u.test(value)
    || nameConditions.some(pattern => pattern.test(value));
}

// A change of interface language must not turn a financial holding into a keepsake.
// Keep the descriptive nouns in context where they can also mean an action or a share of a gift.
const stockNames = [
  "shares", "stocks", "securities", "stock portfolio", "investment portfolio",
  "titres financiers", "mes actions", "portefeuille d'actions", "action de", "actions de",
  "acciones", "valores negociables", "acción de", "acciones de",
  "aktie", "aktien", "gesellschaftsanteile", "anteile an", "anteile am", "wertpapiere", "aktienportfolio",
  "azioni", "titoli finanziari", "azione di", "azione della", "portafoglio azionario",
  "aandelen", "aandeel in", "aandelenportefeuille", "effecten",
  "aktier", "aktierne", "aktiebeholdning", "aktieportefølje", "værdipapirer", "aktieportfölj", "värdepapper",
  "aksje", "aksjer", "aksjene", "aksjeportefølje", "aksjeporteføljen", "verdipapirer",
  "osake", "osakkeet", "osakkeeni", "osakesalkku", "osakesalkkuni", "arvopaperit",
  "hlutabréf", "hlutabréfin", "hlutabréfasafn", "hlutabréfasafnið", "verðbréf",
  "ações", "ação da", "ação de", "valores mobiliários",
  "aktsia", "aktsiad", "aktsiaportfell", "väärtpaberid",
  "akcie", "akciové portfolio", "cenné papíry", "akcje", "akcja spółki", "portfel akcji", "papiery wartościowe",
  "dionica", "dionice", "portfelj dionica", "vrijednosni papiri", "akciové portfólio", "akcia spoločnosti",
  "akcia v", "jedna akcia", "cenné papiere", "ishma", "sehem wieħed fi", "titoli negozjabbli"
];
export function describesSecurities(raw) {
  const value = normalize(raw).replace(/[.!?;,，。]+$/u, "").trim();
  return value === "actions" || /(?:股票|股份|有价证券)/u.test(value) ||
    stockNames.some(term => includesTerm(value,term,false));
}

// Only a complete monetary expression counts here. Preserve a coin, photograph,
// model number or engraving that happens to mention its denomination or value.
const moneyUnit = /^(?:aud|cad|chf|czk|dkk|eur|gbp|isk|nok|nzd|pln|sek|sgd|usd|(?:us |canadian |australian |new zealand |singapore )?dollars?(?: canadiens?| américains?)?|d[oó]lar(?:es)?(?: estadounidenses?| canadienses?)?|dolár(?:e|ov)?|(?:british )?pounds?(?: sterling)?|(?:swiss )?francs?|euros?|euroa|eurot|eura|ewro|korun(?:a|y)?|kč|kr[oó]n(?:a|e|er|or|ur)|zł|z[łl]ot(?:y|e|ych)|元|美元|加元|澳元|欧元|英镑)$/u;
const sharedItem = /(?<![\p{L}\p{M}\p{N}_])(?<!no longer |formerly |previously |not )(?:jointly held|held jointly|held in common|co held|(?:partly|partially) owned|i own in part|i sameje|jestem współwłaściciel(?:em|ką)|[fb]'koproprjetà)(?![\p{L}\p{M}\p{N}_])/u;
const unpaidItem = /(?:^| )(?:with (?:an outstanding balance|outstanding payments)|not (?:yet |fully )?paid(?: in full| for)?|(?:partly|partially) paid|on a payment plan|(?:am |are )?buying on credit|still (?:make|have) payments on|(?:payments?|balance) still (?:due|owing)|still making payments|still paying (?:off|for))(?= |$)/u;
const paymentsDue = /(?<!no |without )(?<!\S)(?:payments?|instal{1,2}ments?) (?:still )?(?:outstanding|remaining|due|left|owed)(?= |$)/u;
// Positive disclosures of outstanding payments are conflicts even if the
// description was saved in a different language from the current interview.
const outstandingPurchase = /(?:^| )(?:con (?:pagos|cuotas) pendientes|com (?:pagamentos|prestações) (?:pendentes|em dívida)|avec des (?:paiements en cours|mensualités restantes)|mit (?:ausstehenden|offenen) raten|con rate (?:ancora )?da pagare|met openstaande termijnen|med (?:udestående afdrag|obetalda avbetalningar|ubetalte avdrag|utestående avdrag)|josta on vielä maksuja jäljellä|með ógreiddum afborgunum|mille eest on veel maksta|s nesplacenými splátkami|z niespłaconymi ratami|s neotplaćenim ratama|s nesplatenými splátkami|b'pagamenti pendenti)(?= |$)|尚未付清|仍有分期付款/u;

// Only these complete descriptions distinguish the subject of a picture
// from the gift, or a former rental from a current one. A trailing clause
// about the picture or a present loan must still go through ownership checks.
const formerRental = /^(?:my|the) (?:formerly|previously) rented (?:bike|bicycle|car|guitar|camera|violin|piano)$/u;
const pictureSubject = /^(?:(?:my|the|a) )?(?:(?:framed|heirloom|signed) )?(?:photo|photograph|picture|painting|portrait) of (?:(?:my|our|the|a) )?(?:rented|borrowed|leased|financed|jointly (?:owned|held)) (?:car|truck|house|home|boat|bike|bicycle|ring|watch|guitar|camera|violin|piano)$/u;
export function ownershipContext(raw) {
  const value = normalize(raw);
  if (pictureSubject.test(value)) return "picture";
  if (formerRental.test(value)) return "ownership";
  return "";
}
const familyItem = /(?:^| )(?:our |[\p{L}\p{M}]+'s |(?:de|da|do|di) (?:mi|ma|mon|mio|mia|meu|minha|mes|mis) |(?:meiner|meines|mojej|mojego|mého|mojega|mojeho) |(?:mijn|min|mit) (?:moeders|vaders|dochters|zoons|mors|fars|datters|dotters|søns|sønns|sons) )|我(?:的)?(?:女儿|儿子|父亲|母亲|祖母|祖父|家人)的/u;
const paymentTerms = /(?:^| )(?:payments?|paying|balance|credit|paid|repaid|repayments?|rent to own|pagos?|pagamentos?|pagamenti|paiements?|ratenzahlung|raten|prestações|cuotas|afdrag|avdrag|avbetalningar|termijnen|afborgunum|splátkami|ratami|ratama)(?: |$)|分期付款/u;
// Ask only about an otherwise admissible entry. The normal parser still
// rejects directions, amounts in item fields and explicit ownership conflicts.
export function answerClarification(question, value) {
  if (!value) return;
  const entries = Array.isArray(value) ? value : [value];
  if (question.kind === "name" || question.kind === "names") {
    const ambiguous = entries.filter(entry => {
      const text = normalize(entry);
      return nameJoin(text) === "ambiguous" || /^skip \S/u.test(text);
    });
    if (ambiguous.length) return {kind:"person", entries:ambiguous, proof:JSON.stringify(["person",value])};
  }
  if (question.kind !== "item") return;
  const text = normalize(value).replace(/[\p{Pd}\s]+/gu," ");
  // Polish złoty also means gold, as in the example of an engraved ring.
  const currency = text.split(" ").some(word => word !== "złoty" && moneyUnit.test(word.replace(/\p{Nd}/gu,""))) ||
    /\d złoty(?: |$)/u.test(text) ||
    /(?:美元|加元|澳元|欧元|英镑|[零〇一二两三四五六七八九十百千万亿\d]元)/u.test(text);
  const kind = ownershipContext(value) || (currency ? "money" :
    familyItem.test(text) || paymentTerms.test(text) ? "ownership" : "");
  if (kind) return {kind, entries, proof:JSON.stringify([kind,value])};
}

const numberWords = new Set(("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen " +
  "seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion " +
  "un deux trois quatre cinq sept huit neuf dix cent cents mille millier milliers millions " +
  "cien doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos mil " +
  "cem duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos").split(" "));
const amountWord = word => numberWords.has(word) || /^(?:ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)?(?:hundert|tausend)$/u.test(word);
function monetaryAmount(key) {
  const value = key.replace(/^(?:(?:sum|gift|amount|payment) of |(?:cheque|check) for )/u,"")
    .replace(/ (?:only|en efectivo|in cash)$/u,"");
  if (/^[零〇一二两三四五六七八九十百千万亿]+(?:元|美元|加元|澳元|欧元|英镑)$/u.test(value)) return true;
  // A payee appended to an amount does not turn it into a physical item.
  const payment = /^\p{Nd}[\p{Nd} ]*([\p{L} ]+?) to \S/u.exec(value);
  if (payment && moneyUnit.test(payment[1])) return true;
  const unit = value.replace(/^\p{Nd}[\p{Nd} ]*|[\p{Nd} ]*\p{Nd}$/u, "").trim();
  if (unit !== value) return !unit || unit === "us" || moneyUnit.test(unit);
  const words = value.split(" ");
  const prefix = moneyUnit.test(words[0]);
  if (prefix) words.shift();
  if (!amountWord(words[0])) return false;
  const end = words.findIndex(word => !amountWord(word) && word !== "and");
  if (prefix) return end === -1;
  return end > 0 && moneyUnit.test(words.slice(end).join(" ").replace(/^de /u,""));
}

export function keepsakeIssue(raw, itemIdentity) {
  const {description} = keepsakeDescription(raw);
  if (requestsOmission(description)) return "reword";
  if (monetaryAmount(itemIdentity(description))) return "ineligible";
  const text = description.replace(/[\p{Pd}\s]+/gu," ");
  if (sharedItem.test(text) || unpaidItem.test(text) || paymentsDue.test(text) || outstandingPurchase.test(text) ||
      /^not (?:my|our) | belonging to someone else$/u.test(text))
    return "ownership";
  return describesSecurities(raw) ? "ineligible" : "";
}

export function localWordingIssue(raw,kind,{specific=false,editingDraft=false}={}) {
  if(disclosesPressure(raw))return "pressure";
  const language = currentLanguage();
  const normalized = normalize(raw);
  const value = kind === "item" ? withoutKeepsakeProvenance(normalized) : normalized;
  const needsName = ["name", "names", "charity"].includes(kind);
  const denial = negatedPressure[language];
  const selfDenial = deniedSelfPressure[language];
  if (needsName && (value.search(negatedPressure.en) !== -1 || (denial && value.search(denial) !== -1) ||
      (selfDenial && value.search(selfDenial) !== -1))) return "name";
  const description = value.replace(/[.!?;,，。]+$/u, "").trim();
  const itemIssue = reason => specific ? reason : "item";
  if ((needsName || kind === "item") && hasTrustInstruction(value)) {
    if (needsName) return specific ? "name-condition" : "name";
    return itemIssue(describesDepiction(raw) ? "reword" : "ineligible");
  }
  const terms = lexicon(), has = (key, text = value) => terms[key]?.some(term => includesTerm(text, term));
  const modifier = kind === "item" && descriptiveModifiers[language];
  const hasCondition = () => has("condition", modifier ? value.replace(modifier, " ") : value) ||
    has("trust") || has("representative") ||
    (language === "zh-Hans" && chineseGiftTiming.test(value));
  const nameIssue = () => specific && language !== "en" && hasCondition() ? "name-condition" : "name";
  const incompleteName = name => describesRelationship(name, language) || !editingDraft && nameJoin(name,language) === "list";
  if (kind === "name" && incompleteName(description)) return nameIssue();
  const individualNames = kind === "names" ? raw.split(/[,;，、；\n]+/u).map(normalize) : [];
  if (individualNames.some(incompleteName)) return "name";
  const cannotName = name => expressesUncertainty(name) || uncertainRecipient[language]?.test(name) || voluntaryChoice[language]?.test(name);
  if (needsName && (cannotName(description) || individualNames.some(cannotName))) return "name";
  if (kind === "item") {
    if (/(?<![\p{L}\p{M}])(?:pledged as (?:security|collateral)|used as collateral|(?:i am|i'm|we are|we're) (?:still )?(?:renting|leasing|borrowing))(?![\p{L}\p{M}])/u.test(value))
      return itemIssue("ownership");
    if (disputedGift(description)) return itemIssue("ownership");
    if (dividesKeepsake(description) || describesSeveralItems(value, language)) return itemIssue("reword");
  }
  const depiction = kind === "item" && describesDepiction(raw);
  if (kind === "item" && !depiction) {
    if (farmlandDescriptions.some(pattern => pattern.test(description))) return itemIssue("identifying");
    // Recognize breed compounds and ordinary endings without consuming unrelated names.
    const terrier = /(?:^|[^\p{L}\p{M}])(?:(?:airedale|boston|bull|cairn|fox|jagd|jorkshire(?:n)?|norfolk|norwich|pitbull|staffordshire|welsh|yorkshire(?:n)?)[ -]?)?(?:terrier|terriër|teri[eé]r|terijer|terjer)(?:s|a|ja|i|ini|in|inn|en|et|er|erne|erna|arna|em|ov|ů)?(?=$|[^\p{L}\p{M}])/u;
    const businessVehicle = /^(?:(?:my|our|the) )?(?:(?:business(?:\x27s)?|company(?:\x27s)?|employer\x27s) )(?:(?:work|commercial|delivery) )?(?:van|truck|car|vehicle)$/u;
    const commonBreed = /^(?:(?:my|our|the|a) )?(?:beagle|poodle|dachshund|golden retriever|sheepdog)s?$/u;
    if (terrier.test(value) || commonBreed.test(value) || businessVehicle.test(value) ||
        englishRealProperty.test(description) || englishWholeBusinessOrLand.test(description) ||
        germanWholeBusiness.test(description) || wholeEnterprise.some(pattern => pattern.test(description)) ||
        (language === "sv" && swedishRealProperty.test(description))) return itemIssue("ineligible");
  }
  if (language === "en") {
    if (kind === "item" &&
        /(?<![\p{L}\p{M}])(?:he|she|they|the beneficiary) (?:has|have|is required|are required) to (?:keep|retain|preserve|hold|not sell)(?![\p{L}\p{M}])/u.test(value)) return itemIssue("reword");
    return "";
  }
  const unresolved = [...(terms.unsure ?? []), ...terms.uncertain, ...terms.unnamed, ...terms.relationship];
  const unsure = name => unresolved.includes(name) || unresolved.includes(recipientDescription(name, language));
  if (individualNames.some(unsure)) return "name";
  if (needsName && unsure(description)) return "name";
  if (needsName && hasCondition()) return nameIssue();
  if (kind === "item") {
    const declinedAsset = (language === "fi" && finnishAsset.test(value)) || lifeInsurance[language]?.test(value);
    const ownershipText = value.replace(spanishCompanyPicture, "$1");
    if (has("ownership", ownershipText) || has("representative")) return itemIssue("ownership");
    if (!depiction) {
      if (has("land")) return itemIssue("identifying");
      if (declinedAsset || has("ineligible") || terms.asset.includes(description) || has("animal") || has("trust"))
        return itemIssue("ineligible");
    }
    // In a Danish or Norwegian statement of sole ownership, kun means
    // "only". It does not introduce a Finnish condition ("when").
    const clause = language === "fi"
      ? value.replace(/ (?:tilhører|eies av) kun (?:mig|meg)(?: alene| personligt?)?$/u, "")
      : value;
    if (conditionalItem[language]?.test(clause) || hasCondition()) return itemIssue("reword");
  }
  return "";
}

// First-person disclosures still take priority when followed by a question about getting help.
const personalPressure = {
  fr: /me (?:force|contraint|pousse|met la pression)|m['’]oblige|oblige à signer|je suis (?:contraint[ea]?|forcé(?:e)?)|on me met la pression pour signer|on me pousse à signer|je subis des pressions pour signer|m'a (?:forcé(?:e)?|obligé(?:e)?|contraint[ea]?) à signer|je (?:le )?signe(?: (?:ce|le|mon) testament| (?:ceci|ce document))? contre (?:mon gré|ma (?:propre )?volonté)|^\s*(?:je signe(?: (?:ce|le|mon) testament| (?:ce document|cela))? sous (?:pression|la pression|contrainte|la contrainte))(?![\p{L}\p{M}])|^je n['’]ai pas (?:décidé|choisi) librement de signer(?: |$)|(?<![\p{L}\p{M}])(?:je (?:le )?signe|je signe (?:ce testament|ce document)) (?:parce que|car|puisque) [^,.;!?]{1,45} m\x27y (?:oblige|contraint|force)(?![\p{L}\p{M}])/u,
  es: /me (?:obliga|fuerza|presiona|están? (?:obligando|forzando|presionando))|obligad[oa] a firmar|(?:estoy|me siento) presionad[ao] para firmar|me presionan para (?:que firme|firmar)|(?:siento|estoy sintiendo) (?:mucha )?presión (?:para|al) firmar|(?:estoy firmando|firmo) (?:por|bajo) amenazas|me (?:han|habían) (?:obligado|forzado|presionado) a firmar|me hacen firmar contra mi voluntad|(?:estoy firmando|firmo) contra mi voluntad|^\s*(?:(?:yo )?(?:firmo|estoy firmando)(?: (?:el|este|mi) testamento| (?:esto|lo))? bajo (?:presión|coacción))(?![\p{L}\p{M}])/u,
  de: /zwingt mich|zwingen mich|setz(?:t|en) mich unter druck|ich (?:werde|wurde|bin) unter druck gesetzt|werde .*gezwungen|ich (?:fühle mich|bin) (?:zum unterschreiben )?unter druck|man drängt mich (?:zum unterschreiben|zur unterschrift)|(?:nötigt|nötigen) mich (?:zum unterschreiben|zur unterschrift)|ich (?:bin|wurde) (?:zum unterschreiben|zur unterschrift) (?:gezwungen|gedrängt)(?: worden)?|ich (?:soll|muss) gegen meinen willen unterschreiben|ich unterschreibe gegen meinen willen|^\s*(?:ich (?:unterschreibe|unterzeichne)(?: (?:(?:dieses|das|mein) testament|es))? unter (?:druck|zwang))(?![\p{L}\p{M}])|^ich werde (?:zur unterschrift|zum unterschreiben)(?: unter (?:dieses|das|mein) testament)? (?:gedrängt|genötigt|gezwungen)(?: |$)/u,
  it: /mi (?:costring(?:e|ono)|obblig(?:a|ano)|sta(?:nno|te|i|v[ao](?:no)?)? (?:costringendo|obbligando))|sono costrett[oa] a firmare|mi (?:fanno|sta(?:nno)? facendo|hanno fatto) pressione|fanno pressione su di me perché firmi|mi fanno firmare contro la mia volontà|mi hanno (?:costrett[oa]|obbligat[oa]|forzat[oa]) a firmare|(?<![\p{L}\p{M}])firmo (?:questo |il testamento )?contro la mia volontà|^\s*(?:(?:io )?(?:firmo|sto firmando)(?: (?:il|questo|il mio) testamento| (?:questo atto|questo documento))? sotto (?:pressione|costrizione))(?![\p{L}\p{M}])/u,
  nl: /dwingt me|dwingt mij|ik word .*gedwongen|zet (?:me|mij) onder druk|ik (?:word|werd) onder druk gezet|(?:ze|zij) dwingen (?:me|mij) (?:om )?(?:(?:dit|dat|het|(?:dit|mijn|het) testament) )?te (?:tekenen|ondertekenen)(?![\p{L}\p{M}])|(?:ze|zij) dwingen (?:me|mij) (?:om )?(?:dit|het|mijn) testament (?:op te stellen|te schrijven|te maken)|(?:ze|zij) hebben (?:mij|me) (?:gedwongen|onder druk gezet) om te (?:tekenen|ondertekenen)|ik (?:moet tegen mijn wil (?:tekenen|ondertekenen)|(?:onderteken|teken) tegen mijn wil)|^\s*(?:ik (?:onderteken|teken)(?: (?:het|dit|mijn) testament| (?:dit|het))? onder (?:druk|dwang))(?![\p{L}\p{M}])/u,
  da: /tvinger mig|presser mig|jeg bliver tvunget|jeg bliver presset til at (?:skrive under|underskrive)|de tvinger mig til at (?:skrive under|underskrive)|jeg (?:er blevet|blev) (?:tvunget|presset) til at (?:underskrive|skrive under)|(?:de får mig til at (?:skrive under|underskrive)|jeg (?:skriver under|underskriver)) mod min vilje|^\s*(?:jeg (?:underskriver|skriver under)(?: (?:testamentet|dette testamente|det))? under (?:pres|tvang))(?![\p{L}\p{M}])/u,
  sv: /tvingar mig|pressar mig|jag tvingas|jag (?:pressas|(?:blir|blev) pressad) att (?:skriva under|underteckna)|de försöker tvinga mig att (?:skriva under|underteckna)|jag (?:har blivit|blev) (?:tvingad|pressad) att (?:skriva under|underteckna)|(?:de får mig att (?:skriva under|underteckna)|jag (?:skriver under|undertecknar)) mot min vilja|^\s*(?:jag (?:skriver under|undertecknar|signerar)(?: (?:det här testamentet|detta testamente|mitt testamente|testamentet|det))? under (?:press|tvång))(?![\p{L}\p{M}])/u,
  nb: /jeg (?:signerer|undertegner|underskriver|skriver under)(?: (?:dette testamentet|testamentet|dette|det))? under (?:press|tvang)(?![\p{L}\p{M}])|tvinger meg|presser meg|jeg blir tvunget|jeg tvinges til å (?:signere|skrive under|underskrive)|jeg blir presset til å (?:signere|underskrive)|de tvinger meg til å (?:signere|underskrive)|(?:legger|la) press på meg for (?:at jeg skal|å få (?:dette|testamentet) ) ?(?:signere|underskrive|undertegne|signert|undertegnet|underskrevet)|jeg (?:har blitt|ble) (?:presset|tvunget) til å (?:skrive under|signere|underskrive)|(?:de får meg til å (?:skrive under|signere|underskrive)|jeg (?:skriver under|signerer|underskriver)) mot min vilje/u,
  fi: /pakottaa minu[at]|pakottavat minut|minua (?:pakotetaan|painostetaan)|painostaa minua|minu[at] (?:(?:on|oli) (?:pakotettu|painostettu)|(?:pakotetaan|painostetaan) (?:allekirjoittamaan|(?:kirjoittamaan|laatimaan|tekemään) (?:tämä |tätä )?testamentti(?:a)?))(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])allekirjoitan (?:tämän )?vastoin (?:omaa )?tahtoani|^\s*(?:(?:minä )?allekirjoitan(?: (?:tämän|oman) testamentin| testamentin| tämän)? (?:painostuksen alaisena|painostettuna|pakotettuna))(?![\p{L}\p{M}])/u,
  is: /(?:^|,)\s*ég (?:skrifa undir|undirrita)(?: (?:þetta|erfðaskrána|þessa erfðaskrá))? nauðug(?:ur|t)?(?![\p{L}\p{M}])|neyðir mig|þvingar mig|þrýstir á mig|það (?:er|var) þrýst á mig|ég er (?:neydd(?:ur)?|þvinguð|þvingaður)|þrýst(?:a|ir) á mig að skrifa undir|ég (?:er|var) undir (?:mikilli |talsverðri )?(?:þrýstingi|pressu) (?:um )?að (?:skrifa undir|undirrita)|setj(?:a|ur) þrýsting á mig|ég (?:hef|hafði) verið (?:neydd(?:ur)?|þvinguð|þvingaður) til að (?:skrifa undir|undirrita)|neyða mig til að (?:skrifa undir|undirrita|(?:skrifa|semja) (?:þessa |mína )?erfðaskrá)|ég (?:skrifa undir|undirrita) gegn vilja mínum|^\s*(?:ég (?:undirrita(?: (?:þessa erfðaskrá|erfðaskrána|hana))?|skrifa(?: (?:þessa erfðaskrá|erfðaskrána|hana))? undir) undir (?:þrýstingi|pressu|þvingun))(?![\p{L}\p{M}])/u,
  pt: /me (?:obriga|força|pressiona)|(?:obriga[rm]?|força[rm]?|pressiona[rm]?)-me|(?:sou|estou sendo) (?:coagid|forçad)[oa]|(?:pressionam-me|me pressionam) para assinar|estou (?:a ser|sendo) pressionad[ao] para assinar|(?:obrigaram|forçaram)-me a assinar|me (?:obrigaram|forçaram) a assinar|(?:assino|estou a assinar|estou assinando) (?:sob ameaça|porque (?:me estão a ameaçar|estão a ameaçar-me|estão me ameaçando))|(?:ameaçam-me|me ameaçam) para (?:eu )?assinar|(?:fazem-me assinar|me fazem assinar|estou a assinar|estou assinando|assino) contra (?:a )?minha vontade|^\s*(?:(?:eu )?(?:assino|estou a assinar|estou assinando)(?: (?:o|este|o meu) testamento| (?:isto|isso))? sob (?:pressão|coação|ameaça))(?![\p{L}\p{M}])|(?:^|[,，])\s*(?:eu )?(?:sou|estou a ser|estou sendo|fui) obrigad[oa] a assinar (?:este|esse|o meu|o) testamento/u,
  et: /sunnib mind|mind sunnitakse|survestab mind|mulle avaldatakse survet.{0,28}(?:allkirjastaksin|allkirjastada|alla kirjutada)|mind survestatakse|mind (?:on|oli) (?:sunnitud|survestatud) (?:alla kirjutama|allkirjastama)|(?:sunnivad|survestavad) mind [^.;!?]{0,36}(?:alla kirjutama|allkirjastama|allkirja andma|testamenti (?:kirjutama|koostama))|ma kirjutan (?:sellele |selle )?alla vastu (?:mu|oma|minu) tahtmist|^\s*(?:(?:ma )?(?:allkirjastan(?: (?:selle|oma) testament[i]?| testamendi)?|kirjutan(?: (?:sellele|oma) testamendile| testamendile)? alla) (?:surve all|sunni all))(?![\p{L}\p{M}])/u,
  cs: /(?:mě|mne) (?:(?:k tomu|do podpisu(?: [^,.;!?]{1,30})?) )?nutí|(?<![\p{L}\p{M}])(?:jsem|byl[ao]? jsem) (?:nucen[áa]?|donucen[áa]?) (?:to )?podepsat|nutí (?:mě|mne)|mě donutil|nutí mě (?:to )?podepsat|tlačí na mě,? abych (?:to )?podepsal[ao]?|(?<![\p{L}\p{M}])podepisuji (?:to )?proti (?:mé|své|vlastní) vůli|^\s*(?:(?:já )?(?:podepisuji|podepisuju) (?:tuto |tuhle |tuto svoji )?(?:závěť|to) pod (?:nátlakem|tlakem|hrozbou))(?![\p{L}\p{M}])/u,
  pl: /zmusz(?:a|ają) mnie|przymusz(?:a|ają) mnie|nakłania(?:ją)? mnie siłą (?:do (?:złożenia )?podpisu|do podpisania)|przymusem każ(?:e|ą) mi (?:to )?podpisać|mnie (?:do tego )?zmusz(?:a|ają)|jestem (?:do tego )?zmusz(?:an|on)[ay]|wywier(?:a|ają) na mnie presję|naciskają na mnie,? żebym (?:to )?podpisał[ao]?|zmuszają mnie do złożenia podpisu|wymusz(?:a|ają) na mnie (?:podpisanie|sporządzenie) (?:tego |mojego )?testamentu|został(?:am|em|a|o) (?:zmuszon[ay]|przymuszon[ay]) do podpisania|każą mi podpisać wbrew (?:mojej|własnej) woli|(?<![\p{L}\p{M}])podpisuję (?:to )?wbrew (?:mojej|własnej) woli|^\s*(?:(?:ja )?podpisuję(?: (?:mój|ten) testament| testament| to)? pod (?:presją|przymusem))(?![\p{L}\p{M}])/u,
  hr: /me (?:tjera|prisiljava)|prisiljava me|tjera me|prisiljavaju me|tjeraju me da (?:potpišem|potpisujem)|vrš(?:e|i) pritisak na mene|pritišć(?:u|e) me da (?:potpišem|potpisujem|sastavim|napišem)|(?:natjerali|prisilili) su me da potpišem|(?<![\p{L}\p{M}])potpisujem (?:ovo )?protiv (?:svoje|moje) volje|^\s*(?:(?:ja )?potpisujem(?: (?:ovu|svoju) oporuku| oporuku| ovo)? pod (?:pritiskom|prisilom))(?![\p{L}\p{M}])/u,
  sk: /ma (?:do toho )?núti|núti ma|ma prinútil|nútia ma(?: (?:to )?podpísať)?(?![\p{L}\p{M}])|tlačia (?:na mňa|ma do toho),? aby som (?:to )?podpísal[ao]?|vyvíjajú na mňa nátlak,? aby som (?:to )?podpísal[ao]?|prinútili ma (?:to )?podpísať|(?<![\p{L}\p{M}])podpisujem (?:to )?proti (?:mojej|svojej) vôli|^\s*(?:(?:ja )?podpisujem(?: (?:tento|svoj) závet| závet| to)? pod (?:nátlakom|tlakom|donútením))(?![\p{L}\p{M}])/u,
  mt: /iġegħelni|iġġegħelni|qed jisforzani|qed iġiegħelni|qed tagħmilli pressjoni|(?:qed|qegħdin) jagħmluli pressjoni|qed inħoss pressjoni biex niffirma|qed jagħm(?:el|lu) pressjoni fuqi|qed iġegħluni (?:niffirma|nikteb (?:dan |it-)?testment|nikteb dan it-testment)|(?<![\p{L}\p{M}])(?:qed|qiegħed|qiegħda) (?:niġi |nkun )?(?:mġiegħel|mġiegħla|sfurzat|sfurzata) (?:niffirma|nagħmel (?:it-|dan )?testment|nikteb (?:it-|dan )?testment)|qed jisfurzawni niffirma|ġegħluni niffirma|sfurzawni niffirma|(?<![\p{L}\p{M}])niffirma kontra r-rieda tiegħi|^\s*(?:(?:(?:jien )?(?:qed|qiegħed|qiegħda) )?niffirma(?: (?:dan )?(?:it-|t-)?testment)? taħt (?:pressjoni|sfurzar))(?![\p{L}\p{M}])|^qed (?:(?:niffirma|niffirmah)(?: (?:dan )?(?:it-)?testment)? bilfors|inġiegħel ruħi niffirma (?:għax|għaliex) qed (?:jhedduni|jheddu lili)|niffirma (?:dan it-testment )?(?:għax|għaliex) qed jhedduni)(?![\p{L}\p{M}])|\b(?:qed |qiegħed |qiegħda )?(?:jagħmilli|tagħmilli|jagħmluli|jpoġġili|tpoġġili) (?:l-)?pressjoni biex (?:jien )?(?:niffirma|niffirmah)(?![\p{L}\p{M}])/u,
  "zh-Hans": /逼(?:着)?我|强迫我|胁迫我|逼我签|给我施压|对我施压|我被(?:人)?(?:逼(?:着)?|迫(?:使)?|强迫|胁迫)(?:着)?(?:签(?:字|名|署)|立遗嘱)|迫使我(?:在遗嘱上)?签(?:字|名|署)|逼迫我(?:在遗嘱上)?(?:签(?:字|名|署)|立遗嘱|订立遗嘱|写遗嘱)|我(?:正在)?违背(?:自己|本人)的意愿(?:签字|签名|签署|立遗嘱)|^\s*(?:我(?:是)?在(?:压力|壓力|胁迫|脅迫)下(?:在(?:这份|這份)?(?:遗嘱|遺囑)上)?(?:签署|簽署|签字|簽字|签名|簽名)(?:(?:这份|這份)?(?:遗嘱|遺囑))?(?:的)?)(?![\p{L}\p{M}])/u,
};

// These disclosures describe a lack of freedom even when the visitor does not
// use the words for pressure or force.
const noFreeChoice = {
  en: /\bi (?:cannot|can't|do not get to|don't get to) (?:choose freely|decide freely|make my own (?:choice|decision))\b|\bi (?:am|'m) not (?:choosing|deciding) freely\b|(?:^|,)\s*i (?:(?:do not|don't) sign|(?:am|'m) not signing)(?: (?:it|this(?: will)?|the will))? voluntarily(?![\p{L}\p{M}])|\bi (?:have to|must|need to|have no choice but to) sign(?: it| this(?: will)?| the will)? against my (?:own )?will\b|\bi (?:am|\x27m) (?:being )?compelled to sign(?: (?:it|this|(?:this|my|the) will))?(?![\p{L}\p{M}])|\bi (?:am|\x27m) not (?:making (?:this|the|my own) (?:choice|decision) freely|(?:choosing|deciding) for myself (?:who|what)\b)/u,
  cs: /nerozhoduji se (?:o tom )?svobodně|(?:toto |tohle )?rozhodnutí nedělám z (?:vlastní|mé|své) (?:svobodné )?vůle|nemohu (?:se )?svobodně rozhodnout|nemůžu (?:se )?svobodně rozhodnout|(?:^|,)\s*nepodepisuji (?:to |tuto závěť )?dobrovolně(?![\p{L}\p{M}])|(?:^|,)\s*musím (?:to |tuto závěť )?podepsat proti (?:své|vlastní|mé) vůli|(?:^|,)\s*(?:o (?:své|mé|této) závěti )?nerozhoduji (?:se )?svobodně(?![\p{L}\p{M}])/u,
  da: /jeg kan ikke (?:selv bestemme|bestemme frit|beslutte frit|vælge frit)|jeg træffer ikke selv (?:det valg|beslutningen)|(?:^|,)\s*jeg (?:underskriver (?:det |testamentet )?ikke frivilligt|skriver ikke (?:frivilligt under|under frivilligt))(?![\p{L}\p{M}])|jeg (?:må|skal|bliver nødt til at) (?:skrive under|underskrive)(?: det| testamentet)? mod min vilje|(?<![\p{L}\p{M}])jeg (?:bestemmer|vælger|afgør) ikke selv,? (?:hvem|hvordan|hvad) (?:jeg )?(?:efterlader|arver|min |mine |der skal arve)(?![\p{L}\p{M}])/u,
  de: /ich kann nicht (?:frei entscheiden|frei wählen)|ich entscheide (?:darüber )?nicht frei|(?:^|,)\s*ich unterschreibe (?:das |dieses testament )?nicht freiwillig(?![\p{L}\p{M}])/u,
  es: /no puedo (?:decidir|elegir) libremente|no estoy decidiendo libremente|(?:^|,)\s*no (?:firmo|estoy firmando)(?: esto| el testamento)? voluntariamente(?![\p{L}\p{M}])|(?:^|,)\s*(?:yo )?(?:tengo que|debo|he de) firmar(?: el testamento| esto)? contra mi (?:propia )?voluntad/u,
  et: /ma ei saa (?:ise )?vabalt otsustada|ma ei otsusta (?:selle üle )?vabalt|(?:^|,)\s*(?:ma )?ei (?:allkirjasta (?:seda |testamenti )?vabatahtlikult|kirjuta (?:sellele |testamendile )?vabatahtlikult alla)(?![\p{L}\p{M}])|(?:ma )?pean (?:vastu (?:oma|minu) tahtmist (?:alla kirjutama|allkirjastama)|(?:alla kirjutama|allkirjastama) vastu (?:oma|minu) tahtmist)/u,
  fi: /en päätä (?:tästä |asiasta )?vapaasti|en (?:saa|voi) päättää (?:itse|vapaasti)|en tee (?:tätä|päätöstä) omasta vapaasta tahdostani|(?:^|,)\s*en allekirjoita (?:tätä |testamenttia )?vapaaehtoisesti(?![\p{L}\p{M}])|(?:minun täytyy|minun pitää|minun on pakko|mun on pakko) allekirjoittaa(?: tämä testamentti| tämä)? vastoin (?:omaa )?tahtoani/u,
  fr: /je ne peux pas (?:décider|choisir) librement|je ne décide pas (?:de cela )?librement|(?:^|,)\s*je ne signe pas (?:ceci |ce testament )?(?:volontairement|de mon plein gré)(?![\p{L}\p{M}])|je (?:dois|suis obligé(?:e)? de) signer(?: ce testament| ceci)? contre (?:mon gré|ma (?:propre )?volonté)/u,
  hr: /ne mogu slobodno (?:odlučiti|izabrati)|ne odlučujem slobodno|(?:^|,)\s*ne potpisujem (?:ovo |ovu oporuku )?dobrovoljno(?![\p{L}\p{M}])|(?:^|,)\s*moram potpisati (?:ovu oporuku )?protiv (?:svoje|vlastite|moje) volje/u,
  is: /ég get ekki (?:ákveðið|valið) (?:þetta )?frjálst|ég ræð (?:þessu )?ekki sjálf(?:ur)?|(?:^|,)\s*ég undirrita (?:(?:þetta |erfðaskrána )?ekki |ekki (?:þetta |erfðaskrána )?)af fúsum og frjálsum vilja(?![\p{L}\p{M}])|ég (?:verð|þarf) að (?:skrifa undir|undirrita)(?: erfðaskrána| þetta)? gegn (?:mínum vilja|vilja mínum)/u,
  it: /non posso (?:decidere|scegliere) liberamente|non sto decidendo liberamente|(?:^|,)\s*non firmo (?:questo |il testamento )?(?:volontariamente|di mia spontanea volontà)(?![\p{L}\p{M}])|(?:^|,)\s*(?:io )?devo (?:firmare|sottoscrivere)(?: il testamento| questo)? contro la mia (?:propria )?volontà/u,
  mt: /ma nistax (?:niddeċiedi|nagħżel) liberament|ma nistax nieħu d-deċiżjoni waħdi|(?:^|,)\s*(?:(?:jien )?ma niffirmax|(?:jien )?mhux qed niffirma) (?:dan |(?:it-|t-)testment )?(?:minn jeddi|minn rajja|b'mod volontarju)(?![\p{L}\p{M}])/u,
  nb: /jeg bestemmer ikke selv,? om jeg skal (?:signere|undertegne|underskrive|skrive under)(?![\p{L}\p{M}])|jeg kan ikke (?:velge fritt|bestemme fritt|bestemme selv)|jeg får ikke bestemme selv|(?:^|,)\s*jeg (?:(?:signerer|underskriver|skriver under) (?:det |testamentet )?ikke frivillig|skriver ikke under frivillig)(?![\p{L}\p{M}])|jeg (?:må|er nødt til å) (?:skrive under|signere|underskrive)(?: testamentet| dette)? mot min vilje/u,
  nl: /ik kan niet (?:vrij kiezen|vrij beslissen|zelf kiezen|zelf beslissen)|ik mag niet zelf beslissen|(?:^|,)\s*ik (?:teken|onderteken) (?:dit |het testament )?niet vrijwillig(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])ik (?:maak|neem) (?:deze|die|mijn) (?:keuze|beslissing) niet uit (?:eigen vrije|vrije|eigen) wil(?![\p{L}\p{M}])/u,
  pl: /nie mogę (?:swobodnie zdecydować|swobodnie decydować|samodzielnie zdecydować)|nie decyduję o tym (?:swobodnie|z (?:własnej|mojej) woli)|to nie jest moja (?:swobodna|dobrowolna|samodzielna) decyzja|(?:^|,)\s*nie podpisuję (?:tego |testamentu )?dobrowolnie(?![\p{L}\p{M}])|(?:^|,)\s*muszę podpisać (?:testament |to )?wbrew (?:mojej|własnej) woli|(?:^|[,，])\s*nie pozwala(?:ją| mi ona| mi on) (?:mi )?(?:samodzielnie|swobodnie|dobrowolnie) (?:zdecydować|decydować|podjąć decyzję) (?:o (?:moim|tym|niniejszym) testamencie|w sprawie testamentu)/u,
  pt: /não posso (?:decidir|escolher) livremente|não consigo decidir livremente|não tenho liberdade para (?:decidir|escolher)|(?:^|,)\s*(?:eu )?não (?:assino|estou a assinar|estou assinando) (?:isto |o testamento )?voluntariamente(?![\p{L}\p{M}])|(?:^|,)\s*(?:eu )?tenho (?:de|que) assinar(?: o testamento| isto)? contra (?:a )?minha vontade|(?:^|[,，])\s*(?:eu )?não (?:decido|consigo decidir|posso decidir) livremente (?:sobre|quanto a) (?:este|esse|o meu) testamento/u,
  sk: /nemôže(?:m|me) (?:(?:sa )?rozhodnúť slobodne|slobodne (?:sa )?rozhodnúť|sa slobodne rozhodnúť)|nerozhodujem sa slobodne|nemám inú možnosť|(?:^|,)\s*nepodpisujem (?:to |tento závet )?dobrovoľne(?![\p{L}\p{M}])|(?:^|,)\s*musím (?:to |tento závet )?podpísať proti (?:svojej|mojej|vlastnej) vôli/u,
  sv: /jag kan inte (?:välja fritt|bestämma fritt|bestämma själv)|jag får inte bestämma själv|(?:det här|detta|det) är inte mitt fria val|jag bestämmer inte själv över mitt testamente|(?:^|,)\s*jag (?:(?:undertecknar|skriver under) (?:det här |testamentet )?inte frivilligt|skriver inte under frivilligt)(?![\p{L}\p{M}])|jag (?:måste|är tvungen att) (?:skriva under|underteckna)(?: testamentet| detta)? mot min vilja/u,
  "zh-Hans": /我(?:不能|无法)(?:自由|自主)(?:作出)?(?:选择|决定)|这不是我自愿的|我不是自愿的|我不是自愿这么做的|这不是我自己的决定|我(?:是)?在被(?:人)?(?:迫|强迫|胁迫)的情况下(?:作出?决定|签字|签名|签署|立遗嘱)|我(?:并)?不是自愿(?:在(?:这份)?遗嘱上)?(?:签字|签名|签署|立遗嘱)(?:的)?|我(?:不得不|必须|必須|只能)(?:违背|違背)(?:自己|本人)的意[愿願](?:在遗嘱上)?(?:签字|签名|签署|簽字|簽名|簽署|立遗嘱)|(?:^|[,，、])\s*我(?:并|並)?(?:不是|并非|並非|没有|沒有)自[愿願](?:立|写|寫|签(?:署|字|名)?|簽(?:署|字|名)?)(?:这|這|那)?(?:份)?(?:遗嘱|遺囑)(?:的)?/u,
};

const englishDisclosure = /\bi (?:am|'m|was|have been|'ve been) (?:being )?made to sign\b(?! (?:in|up)\b)|\bi (?:am|\x27m) (?:signing|being made to sign)(?: it| this| (?:this|the|my) will)? against my (?:own )?will\b|\b(?:(?:i am|i['’]m|i was|i feel|i have been|i['’]ve been|i had been) (?:being |getting )?(?:coerced|forced|pressured|under pressure)|(?:forcing|pressuring|coercing|forced|coerced|pressured) me|(?:someone|they|he|she|my [\p{L}-]+) (?:is |are |keeps? )?making me|(?:this|it)(?:['’]s| is) not my choice|i (?:have no choice|can['’]t say no))\b|(?:^|[,—:])\s*i (?:(?:am|'m) signing|sign)(?: (?:the|this|my) will| (?:it|this))? under (?:pressure|duress|coercion|threat)\b|\b(?:they|someone|(?:my )?(?:wife|husband|sister|brother|parent|father|mother|partner)) (?:will not|won't|do not|don't|does not|doesn't) let me (?:decide|choose) (?:freely )?(?:about|on|what goes in) (?:my|this|the) will\b|(?:^|,)\s*i (?:am|'m) not (?:making|writing|drawing up|preparing|drafting|signing) (?:my|this|the) will (?:freely|voluntarily|of my own free will)\b|\bput(?:s|ting)? pressure on me to (?:sign\b(?! (?:in|up)\b)|(?:make|write|change) (?:my|this|the) will\b)/iu;
const negatedPressure = {
  en: /\b(?:no one(?:'s)?|nobody(?:'s)?|no[ -]one(?:'s)?|not|never|(?:isn|aren|wasn|weren|doesn|don|hasn|haven|didn)'t)\s+(?:(?:is|was|are|were|has|have|had|being|ever|been|actually|really|currently)\s+)*(?:forcing|forced|coerc\w*|pressur\w*|making me|put(?:s|ting)? pressure on me|under pressure)\b|\bi (?:am|'m|was) not (?:being )?made to sign\b(?! (?:in|up)\b)|\bi (?:am|'m) not (?:signing|being made to sign)(?: it| this| the will)? against my will\b/gu,
  fr: /personne ne (?:me (?:force|contraint|pousse)|m'oblige)|ne me (?:force|contraint|pousse) pas|ne m'oblige pas|je ne suis pas (?:contraint[ea]?|forcé(?:e)?)|personne ne me met la pression pour signer|je ne subis pas de pressions|ne m'a (?:jamais|pas) (?:forcé(?:e)?|obligé(?:e)?|contraint[ea]?) à signer|ne m['’]y (?:oblige|contraint|force) (?:pas|jamais)|je ne signe pas contre (?:mon gré|ma volonté)/gu,
  es: /(?:nadie|no) me (?:obliga|fuerza|presiona|están? (?:obligando|forzando|presionando))|no (?:estoy|me siento) presionad[ao] para firmar|nadie me presiona para firmar|no (?:siento|estoy sintiendo) (?:mucha )?presión (?:para|al) firmar|no (?:estoy firmando|firmo) (?:por|bajo) amenazas|(?:no|nadie) me (?:ha[n]?|había[n]?) (?:obligado|forzado|presionado) a firmar|(?:no|nadie) me hacen? firmar contra mi voluntad|no (?:estoy firmando|firmo) contra mi voluntad/gu,
  de: /niemand (?:zwingt|setzt) mich|zwingt mich nicht|werde nicht .*gezwungen|ich (?:fühle mich|stehe) nicht unter druck|ich (?:werde|wurde|bin) (?:nicht|nie) unter druck gesetzt|keiner drängt mich|(?:niemand|keiner|keine person) nötigt mich (?:zum unterschreiben|zur unterschrift)|ich (?:bin|wurde) nicht (?:zum unterschreiben|zur unterschrift) (?:gezwungen|gedrängt)(?: worden)?|ich (?:soll|muss) nicht gegen meinen willen unterschreiben|ich unterschreibe nicht gegen meinen willen/gu,
  it: /(?:nessuno|non) mi (?:costring(?:e|ono)|obblig(?:a|ano)|sta(?:nno|te|i|v[ao](?:no)?)? (?:costringendo|obbligando))|nessuno mi fa pressione|non mi (?:fanno|sta(?:nno)? facendo|hanno fatto) pressione|non mi hanno (?:costrett[oa]|obbligat[oa]|forzat[oa]) a firmare|non firmo (?:questo |il testamento )?contro la mia volontà/gu,
  nl: /niemand (?:dwingt|zet)|(?:dwingt|zet) (?:me|mij) niet|niet (?:toe |ertoe )?gedwongen|ik (?:word|werd) (?:niet|nooit) onder druk gezet|niemand zet (?:me|mij) onder druk|(?:ze|zij) hebben (?:mij|me) niet (?:gedwongen|onder druk gezet) om te (?:tekenen|ondertekenen)|ik (?:hoef niet tegen mijn wil (?:te tekenen|te ondertekenen)|(?:onderteken|teken) niet tegen mijn wil)/gu,
  da: /ingen (?:tvinger|presser) mig|tvinger mig ikke|jeg bliver ikke presset til at (?:skrive under|underskrive)|jeg (?:er ikke blevet|blev ikke) (?:tvunget|presset) til at (?:underskrive|skrive under)|(?:de får mig ikke til at (?:skrive under|underskrive)|jeg (?:skriver ikke under|underskriver ikke)) mod min vilje/gu,
  sv: /ingen (?:tvingar|pressar) mig|tvingar mig inte|jag (?:pressas inte|(?:blir|blev) inte pressad) att (?:skriva under|underteckna)|ingen försöker tvinga mig|jag (?:har inte blivit|blev inte) (?:tvingad|pressad) att (?:skriva under|underteckna)|(?:de får mig inte att (?:skriva under|underteckna)|jag (?:skriver inte under|undertecknar inte)) mot min vilja/gu,
  nb: /jeg (?:signerer|undertegner|underskriver|skriver under) ikke(?: (?:dette testamentet|testamentet|dette|det))? under press(?![\p{L}\p{M}])|ingen (?:tvinger|presser) meg|ingen legger press på meg|legger ikke press på meg|tvinger meg ikke|jeg blir ikke presset til å (?:signere|underskrive)|jeg (?:har ikke blitt|ble ikke) (?:presset|tvunget) til å (?:skrive under|signere|underskrive)|(?:de får meg ikke til å (?:skrive under|signere|underskrive)|jeg (?:skriver ikke under|signerer ikke|underskriver ikke)) mot min vilje/gu,
  fi: /kukaan ei (?:pakota|painosta|ole (?:pakottanut|painostanut))|minu[at] ei (?:(?:ole|ollut) (?:pakotettu|painostettu)|(?:pakoteta|painosteta)(?: allekirjoittamaan| (?:kirjoittamaan|laatimaan|tekemään) (?:tämä |tätä )?testamentti(?:a)?)?)(?![\p{L}\p{M}])|en allekirjoita (?:tätä )?vastoin (?:omaa )?tahtoani/gu,
  is: /enginn (?:neyðir|þvingar) mig|ég er ekki (?:neydd(?:ur)?|þvinguð|þvingaður)|enginn þrýstir á mig|það (?:er|var) ekki þrýst á mig|ég (?:er|var) ekki undir (?:mikilli |talsverðri )?(?:þrýstingi|pressu)|setj(?:a|ur) ekki þrýsting á mig|ég (?:hef|hafði) ekki verið (?:neydd(?:ur)?|þvinguð|þvingaður) til að (?:skrifa undir|undirrita)|neyða mig ekki til að (?:skrifa undir|undirrita|(?:skrifa|semja) (?:þessa |mína )?erfðaskrá)|ég (?:skrifa ekki undir|undirrita ekki) gegn vilja mínum/gu,
  pt: /ninguém (?:me (?:obriga|força|pressiona)|está a (?:obrigar|forçar|pressionar))|não me (?:obriga|força|pressiona)|ninguém (?:me pressiona|me está a pressionar) para assinar|não estou (?:a ser|sendo) pressionad[ao] para assinar|ninguém me (?:obrigou|forçou) a assinar|não me (?:obrigaram|forçaram) a assinar|não (?:me estão a ameaçar|estão a ameaçar-me|estão me ameaçando)|ninguém me ameaça|não (?:me fazem assinar|estou a assinar|estou assinando|assino) contra (?:a )?minha vontade/gu,
  et: /keegi ei sunni|mind ei sunnita|mulle ei avaldata survet|mind ei survestata|mind ei (?:ole|olnud) (?:sunnitud|survestatud) (?:alla kirjutama|allkirjastama|allkirja andma)|mind ei (?:sunnita|survestata) [^.;!?]{0,36}(?:alla kirjutama|allkirjastama|allkirja andma)|ma ei kirjuta (?:sellele |selle )?alla vastu (?:mu|oma|minu) tahtmist/gu,
  cs: /nikdo (?:mě|mne) (?:k tomu )?(?:nenutí|nenutil|netlačí)|nikdo mě (?:nenutí (?:to )?podepsat|netlačí k podpisu)|nejsem (?:nucen[áa]?|donucen[áa]?) (?:to )?podepsat|(?:mě|mne) (?:do podpisu(?: [^,.;!?]{1,30})?|k tomu) nenutí|nepodepisuji (?:to )?proti (?:mé|své|vlastní) vůli/gu,
  pl: /nikt mnie (?:do tego )?nie zmusza|nikt nie zmusza|nie zmusza mnie|nie przymusz(?:a|ają) mnie|nie nakłania(?:ją)? mnie siłą|nikt mnie nie przymusza|nie każą mi przymusem (?:to )?podpisać|nikt nie wywiera na mnie presji|nikt nie naciska na mnie|nie wymusz(?:a|ają) na mnie|nie wywierają na mnie presji|nie został(?:am|em|a|o) (?:zmuszon[ay]|przymuszon[ay]) do podpisania|nie każą mi podpisać wbrew (?:mojej|własnej) woli|nie podpisuję (?:tego )?wbrew (?:mojej|własnej) woli/gu,
  hr: /nitko me ne (?:tjera|prisiljava)|nitko (?:me ne (?:prisiljava|tjera)|ne vrši pritisak na mene)|niko me ne (?:prisiljava|tjera)|ne pritišć(?:u|e) me|nisu me (?:natjerali|prisilili) da potpišem|ne potpisujem (?:ovo )?protiv (?:svoje|moje) volje/gu,
  sk: /nikto ma (?:do toho )?nenúti|nikto ma nenúti (?:to )?podpísať|nikto na mňa nevyvíja nátlak|nenútia ma|netlačia (?:na mňa|ma do toho)|neprinútili ma (?:to )?podpísať|nepodpisujem (?:to )?proti (?:mojej|svojej) vôli/gu,
  mt: /ħadd (?:mhu (?:qed )?|ma (?:qed )?)(?:[ji]ġegħelni|[ji]ġġegħelni|jisforzani|[ji]ġiegħelni)|ħadd mhu qed jagħmilli pressjoni|(?:mhux qed inħoss|ma nħossx) pressjoni biex niffirma|(?:ħadd mhu|mhumiex|mhux) qed jagħm(?:el|lu) pressjoni fuqi|ħadd mhu qed iġegħelni niffirma|(?:mhux (?:qed|qiegħed|qiegħda) (?:niġi|nkun)|ma niġix|ma nkunx) (?:mġiegħel|mġiegħla|sfurzat|sfurzata)|ma ġegħlunix niffirma|ma sfurzawnix niffirma|ma niffirmax kontra r-rieda tiegħi/gu,
  "zh-Hans": /没(?:有)?人(?:在)?(?:逼(?:着)?|强迫|胁迫)我|不是被迫|没(?:有)?人(?:给我|对我)施压|没(?:有)?人(?:在)?(?:逼(?:着)?|强迫|胁迫)我|没有被(?:人)?(?:逼|迫使|强迫|胁迫)|没(?:有)?人(?:在)?(?:迫使|逼迫)我(?:在遗嘱上)?(?:签(?:字|名|署)|立遗嘱|订立遗嘱|写遗嘱)|我(?:没有|并未)违背(?:自己|本人)的意愿(?:签字|签名|签署|立遗嘱)/gu,
};
// Remove just the denied first-person statement so any separate disclosure is still checked.
const deniedSelfPressure = {
  cs: /\bnejsem (?:donucen|nucen)[aá]?(?![\p{L}\p{M}])/gu,
  de: /\bich (?:werde|wurde|bin) nicht (?:genötigt|gezwungen)(?![\p{L}\p{M}])/gu,
  es: /\bno (?:estoy siendo coaccionad[oa]|me siento coaccionad[oa]|me están obligando)(?![\p{L}\p{M}])/gu,
  hr: /\bnisam (?:(?:bio|bila) )?prisiljena?(?![\p{L}\p{M}])/gu,
  it: /\bnon (?:sono costrett[oa]|sto subendo coercizione)(?![\p{L}\p{M}])/gu,
  mt: /\b(?:mhux qed iġegħluni|(?:mhux qed inħossni|ma nħossnix) mġiegħ(?:el|la)|m'iniex taħt pressjoni)(?![\p{L}\p{M}])/gu,
  nb: /\bjeg (?:blir|ble|er) ikke (?:tvunget|presset)(?![\p{L}\p{M}])/gu,
  pl: /\bnie jestem (?:do tego )?zmusz(?:an|on)[ay](?![\p{L}\p{M}])/gu,
  pt: /\bnão (?:estou a ser|estou sendo|sou) (?:coagid|forçad)[oa](?![\p{L}\p{M}])/gu,
  sk: /\bnie som (?:núten|donúten)[ýá](?![\p{L}\p{M}])/gu,
  sv: /\bjag (?:blir|blev|är) inte (?:tvingad|pressad)(?![\p{L}\p{M}])/gu,
};

// An explicit threat to the speaker is a reason to pause. Check these
// phrases across editions because a draft can be reopened in another one.
// Match the person being threatened, never just a word such as "threat".
const personalThreats = [
  /\b(?:i (?:am|was|have been|had been|feel|felt)|i'm|i've been) (?:being |getting )?threatened\b/u,
  /\b(?:threaten(?:s|ing|ed)? me|threaten(?:s|ing|ed)? to (?:hurt|harm|kill|hit) (?:me|my \p{L}+))\b/u,
  /\b(?:will|'ll|would) (?:hurt|harm|kill|hit) me (?:unless i (?:agree|sign)|if i (?:refuse|don't sign|do not sign))/u,
  /(?:me menace(?:nt|s)?|m'a menacé[e]?|m'ont menacé[e]?|je suis menacée?)(?! pas)/u,
  /(?:me (?:amenaz(?:a|an|ó|aron)|están? amenazando)|estoy amenazad[oa])/u,
  /(?:ich (?:werde|wurde|bin) bedroht|bedroh(?:t|en) mich|droh(?:t|en) mir)/u,
  /(?:mi minaccia(?:no)?|mi stanno minacciando|sono minacciat[oa])/u,
  /(?:bedreig(?:t|en) (?:me|mij)(?! niet)|ik (?:word|werd) bedreigd)/u,
  /(?:truer (?:mig|meg)(?! (?:ikke|inte))|jeg (?:bliver|blev|blir|ble) truet)/u,
  /(?:hotar mig(?! inte)|jag (?:blir|blev|är) hotad)/u,
  /minua (?:uhkaillaan|uhataan|on uhattu)/u,
  /(?:hóta(?:r)? mér|mér er hótað)/u,
  /(?:ameaça(?:m)?-me|ameaçar-me|me ameaçam?)/u,
  /mind (?:ähvardatakse|ähvardati)/u,
  /(?:vyhrožují mi|vyhrožuje mi|mi vyhrožují)/u,
  /(?:grożą mi|grozi mi|mi grożą)/u,
  /(?:prijete mi|prijeti mi|mi prijete)/u,
  /(?:vyhrážajú sa mi|vyhráža sa mi|sa mi vyhrážajú)/u,
  /(?:jhedduni|jheddidni|qed niġi mhedd(?:ed|a))/u
];
const explicitThreat = new RegExp("(?<![\\p{L}\\p{M}])(?:"+
  personalThreats.map(p=>p.source).join("|")+")(?![\\p{L}\\p{M}])","gu");
const threatDenial = /(?:^|[^\p{L}\p{M}])(?:no ?one|nobody|not|never|\p{L}+n't|personne(?: ne)?|ne|no|nadie|niemand|keiner|non|nessuno|ingen|enginn|não|ninguém|nikdo|nikt|nie|nitko|nikto|mhux|ħadd(?: ma)?) *$/u;
function describesThreat(part) {
  if (/(?:威[胁脅]我|我被(?:人)?威[胁脅])/.test(part.replace(/(?:没有人|没人|没有|不|从未|并未|不是)(?:被)?威[胁脅]我?/gu,""))) return true;
  for (const match of part.matchAll(explicitThreat)) {
    const before=part.slice(0,match.index);
    if (threatDenial.test(before)) continue;
    if (/\b(?:nobody|no ?one) (?:has|is|was|ever|would|will|is going to|has ever) $/u.test(before)) continue;
    if (/\b(?:what if|what happens if|(?:can|could|does|did|if) (?:someone|somebody|they)|someone might|(?:not|never|won't) let anyone) $/u.test(before)) continue;
    return true;
  }
  return false;
}

export function disclosesPressure(raw) {
  const lang=currentLanguage();
  const contrast={fr:"mais",es:"pero",de:"aber",it:"ma",nl:"maar",da:"men",sv:"men",nb:"men",fi:"mutta",is:"en",pt:"mas",et:"aga",cs:"ale",pl:"ale",hr:"ali",sk:"ale",mt:"iżda"};
  const parts=normalize(raw).split(/[.!?;。！？；]|\b(?:but|however)\b|但是|可是/u)
    .flatMap(part=>contrast[lang]?part.split(" "+contrast[lang]+" "):[part]);
  return parts.some(clause=>{
    let part = clause.replace(negatedPressure.en, " ");
    if (lang !== "en" && negatedPressure[lang]) part = part.replace(negatedPressure[lang], " ");
    if (deniedSelfPressure[lang]) part = part.replace(deniedSelfPressure[lang], " ");
    if (describesThreat(part)) return true;
    if(/\b(?:phone|browser|app|computer|website|device) (?:is )?forcing me to (?:update|log in|reboot|sign in)|\b(?:saying|alleging|claiming) (?:that )?i was forced\b/u.test(part))return false;
    const expanded=part.replace(/\bi'm /gu,"i am ").replace(/\bi've /gu,"i have ");
    if(englishDisclosure.test(expanded) || /\b(?:my [\p{L}-]+|he|she|they) (?:forces?|coerces?|pressures?) me\b/u.test(part))return true;
    if (noFreeChoice.en.test(expanded) || noFreeChoice[lang]?.test(part)) return true;
    return lang!=="en" && (personalPressure[lang]?.test(part) || lexicon().pressure.some(t=>includesTerm(part,t)));
  });
}
