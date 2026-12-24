/* ================= DATA (data-driven : resources, buildings, recipes, techs, quests, creatures) ================= */
const PAL = {K:'#19163D',k:'#0d0b22',W:'#ffffff',C:'#F7F2E8',Y:'#FFDA43',y:'#d9a520',P:'#FF80B3',p:'#d4588c',B:'#4D8FEB',b:'#2b5fb0',G:'#2ECC8A',g:'#1e8f5f',V:'#7C59D1',v:'#5a3ca8',R:'#FF5C6C',r:'#b8323f',N:'#8a5a2b',n:'#5e3a1a',S:'#a4adb8',s:'#6b7480',O:'#ff9a3c',o:'#c76a12',T:'#e8c48a',t:'#c19a5b',c:'#d07a4a',L:'#3a3a46',l:'#55556a',I:'#d6dde6',H:'#bfe8ff',M:'#8fd16a',m:'#4f9e3a',E:'#e06a3a'};

// Game balance — every tunable number lives here
const BAL = {
  storageBase: 40, storagePerChest: 40, storagePerHouseLvl: 20,
  treeRegrow: 22, rockRegrow: 35, bushRegrow: 18, grassRegrow: 14,
  cropGrow: 32, saplingGrow: 50, waterBoost: 0.5,
  offlineMaxHours: 8, autosaveSec: 20,
  dayLength: 360, // seconds for a full day/night
  firstTimeXP: 3, // multiplier for first unique actions
  expandCost: [ {wood:30, stone:20, coins:0}, {wood:60, stone:50, coins:60, plank:10}, {wood:90, stone:90, coins:150, plank:25, copper_ingot:5} ],
  xpFor: l => Math.round(18 * Math.pow(l, 1.55)),
  creatureXpFor: l => Math.round(6 * Math.pow(l, 1.35)),
};

const TITLES = [[1,'Aventurier'],[5,'Constructeur'],[10,'Fermier'],[15,'Explorateur'],[20,'Inventeur'],[30,'Ingénieur'],[40,'Scientifique'],[50,'Astronaute'],[60,'Colonisateur'],[75,'Architecte galactique'],[90,'Maître des mondes'],[100,"Créateur d'univers"]];

// 8x8 pixel icons (palette letters above, '.' = transparent)
const RES = {
  wood:{n:'Bois',cat:'Nature',r:1,sell:1,how:'Couper des arbres',d:'La base de toute construction.',i:['........','..nnnnn.','.nNNNNTT','nNNNNTyT','nNnNNTTT','.nNNNNT.','..nnnn..','........']},
  stone:{n:'Pierre',cat:'Nature',r:1,sell:1,how:'Miner des rochers',d:'Solide et fiable.',i:['........','...ss...','..sSSs..','.sSWSSs.','.sSSSSss','.ssSSss.','..ssss..','........']},
  fiber:{n:'Fibres',cat:'Biologique',r:1,sell:1,how:'Arracher les hautes herbes',d:'Pour cordes et tissus.',i:['...m....','..mM.m..','..M.mM..','.mM.M...','.M.mM.m.','.MmM.mM.','..MMmM..','...mm...']},
  seed:{n:'Graines',cat:'Nature',r:1,sell:2,how:'Herbes, arbres, récoltes',d:'Tout commence par une graine.',i:['........','...t....','..tTt...','..TTt.t.','...t.tTt','.t...TTt','tTt...t.','.t......']},
  dirt:{n:'Terre',cat:'Nature',r:1,sell:1,how:'Creuser avec la pelle',d:'Riche et fertile.',i:['........','........','..nnnn..','.nNnNNn.','nNNNnNNn','nNnNNNnn','.nnnnnn.','........']},
  berry:{n:'Baies',cat:'Nature',r:1,sell:3,how:'Buissons à baies',d:'Sucrées. Lumi en raffole.',i:['....m...','...mM...','..RR.RR.','.RWRRWRR','.RRrRRRr','..rr.rr.','........','........']},
  veggie:{n:'Légumes',cat:'Nature',r:1,sell:4,how:'Cultiver au potager',d:'Des carottes bien croquantes.',i:['...mM...','..M.Mm..','...OO...','...OOo..','...OOo..','....Oo..','....o...','........']},
  flower:{n:'Fleurs',cat:'Nature',r:2,sell:3,how:'Cueillir, ou planter des graines de fleur',d:'Attirent les insectes.',i:['..P.P...','.PPYPP..','..PPP...','...m..P.','...m.PYP','..mm..P.','...m.m..','...mm...']},
  clay:{n:'Argile',cat:'Nature',r:2,sell:3,how:'Creuser les monticules',d:'Malléable, parfaite pour les briques.',i:['........','..cccc..','.cEccEc.','cccEcccc','cEccccEc','.cccccc.','..cccc..','........']},
  coal:{n:'Charbon',cat:'Nature',r:2,sell:4,how:'Rochers sombres, mine',d:'Le carburant du four.',i:['........','...LL...','..LlLL..','.LLLLlL.','.LlLLLL.','..LLlL..','...LL...','........']},
  copper_ore:{n:'Minerai de cuivre',cat:'Industriel',r:2,sell:5,how:'Rochers cuivrés, mine',d:'À fondre au four.',i:['........','...ss...','..sOSs..','.sSSoSs.','.sOSSOs.','..sSos..','...ss...','........']},
  iron_ore:{n:'Minerai de fer',cat:'Industriel',r:3,sell:7,how:'Rochers ferreux, mine avancée',d:'Plus dur que le cuivre.',i:['........','...ss...','..sISs..','.sSSlSs.','.sISSIs.','..sSIs..','...ss...','........']},
  plank:{n:'Planches',cat:'Industriel',r:1,sell:4,how:'Scierie ou établi',d:'Du bois bien taillé.',i:['........','TTTTTTT.','tTTTTTt.','........','.TTTTTTT','.tTTTTTt','........','........']},
  brick:{n:'Briques',cat:'Industriel',r:2,sell:7,how:'Four (argile)',d:'Pour des maisons solides.',i:['........','EEE.EEE.','cEE.cEE.','........','.EEE.EEE','.cEE.cEE','........','........']},
  copper_ingot:{n:'Lingot de cuivre',cat:'Industriel',r:2,sell:14,how:'Four',d:'Brillant et conducteur.',i:['........','........','..OOOOO.','.OYOOOo.','OOOOOoo.','oooooo..','........','........']},
  iron_ingot:{n:'Lingot de fer',cat:'Industriel',r:3,sell:20,how:'Four',d:'La base de toute machine.',i:['........','........','..IIIII.','.IWIIIs.','IIIIIss.','ssssss..','........','........']},
  gear:{n:'Engrenage',cat:'Industriel',r:3,sell:30,how:'Établi (fer)',d:'Fait tourner les machines.',i:['...SS...','.S.SS.S.','..SSSS..','SSSssSSS','SSSssSSS','..SSSS..','.S.SS.S.','...SS...']},
  glass:{n:'Verre',cat:'Industriel',r:2,sell:8,how:'Four (sable)',d:'Transparent.',i:['........','.HHHHHH.','.HWHHHH.','.HHWHHH.','.HHHWHH.','.HHHHHH.','........','........']},
  sand:{n:'Sable',cat:'Nature',r:1,sell:1,how:'Pelle sur la plage',d:'Fond en verre.',i:['........','........','...TT...','..TtTT..','.TTTTtT.','TTtTTTTT','........','........']},
  honey:{n:'Miel',cat:'Biologique',r:2,sell:9,how:'Ruchers',d:'Produit par Buzzy et ses amies.',i:['...nn...','..nnnn..','.YYYYYY.','.YWYYYy.','.YYYYYy.','.YYYYyy.','..yyyy..','........']},
  pie:{n:'Tarte aux baies',cat:'Biologique',r:2,sell:22,how:'Cuisine de la maison',d:'Se vend très bien.',i:['........','........','..RrRr..','.TRRRRT.','TtTtTtTt','.TTTTTT.','........','........']},
  fragment:{n:'Fragment ancien',cat:'Avancé',r:4,sell:40,how:'Trésors enterrés',d:"Un éclat d'une civilisation disparue…",i:['...V....','..VPV...','.VPWPV..','VPPWPPV.','.VPPPV..','..VPV...','...V....','........']},
};
const MAIN_RES = ['wood','stone','plank','veggie'];

// Tools: level 0 = none. tiers = Bois, Pierre, Cuivre, Fer, ...
const TOOL_TIERS = ['—','Bois','Pierre','Cuivre','Fer','Acier','Titane','Cristal','Spatial'];
const TOOLS = {
  axe:{n:'Hache',d:'Coupe les arbres plus vite et récolte plus de bois.'},
  pickaxe:{n:'Pioche',d:'Mine la pierre et les minerais.'},
  shovel:{n:'Pelle',d:'Creuse terre, sable et trésors enterrés.'},
  can:{n:'Arrosoir',d:'Arrose les cultures : elles poussent 2× plus vite.'},
};

/* Buildings — cost, tech prerequisite, function. prod: per-minute production; needs: energy usage */
const BUILDINGS = {
  workbench:{n:'Établi',cat:'Production',cost:{wood:5,stone:2},d:'Débloque la fabrication des outils.',h:.55},
  chest:{n:'Coffre',cat:'Production',cost:{wood:8},d:'+40 de stockage pour chaque ressource.',h:.4},
  house:{n:'Maison de Lumi',cat:'Habitation',cost:{wood:20,stone:10},d:'Le cœur de ta planète. Entre pour la décorer.',h:1.6,unique:true,maxLvl:4,
    up:[null,{wood:40,stone:30,plank:10},{plank:30,brick:20,glass:6},{brick:40,glass:15,copper_ingot:8,gear:2}],lvlNames:['','Cabane','Maison','Maison agrandie','Villa écologique']},
  garden:{n:'Potager',cat:'Agriculture',cost:{wood:5,dirt:3},tech:'agri',d:'Plante une graine, arrose, récolte !',h:.25,walk:true},
  sapling:{n:'Jeune arbre',cat:'Agriculture',cost:{seed:1,dirt:1},tech:'agri',d:'Grandit en arbre en environ une minute.',h:.5,plant:true},
  flowerbed:{n:'Parterre de fleurs',cat:'Agriculture',cost:{seed:2,dirt:2},tech:'botany',d:'Des fleurs pour la biodiversité et les abeilles.',h:.3,walk:true},
  beehive:{n:'Rucher',cat:'Agriculture',cost:{wood:15,plank:6,flower:3},tech:'bees',d:'Produit du miel si 2 fleurs ou plus poussent sur la planète.',h:.8,prod:{honey:2},maxLvl:3},
  budhouse:{n:'Maison de Lumibud',cat:'Communauté',cost:{wood:20,fiber:10},tech:'agri',d:'Tes Lumibuds y dorment : +25% de vitesse de travail.',h:.9,unique:true},
  shop:{n:'Boutique',cat:'Communauté',cost:{wood:25,stone:15,plank:5},tech:'trade',d:'Vends tes ressources, achète graines et améliorations.',h:1.1,unique:true},
  library:{n:'Bibliothèque',cat:'Science',cost:{wood:30,stone:20,plank:10},tech:'habitat',d:'Produit des points de recherche 🔬.',h:1.1,prod:{rp:3},maxLvl:3},
  sawmill:{n:'Scierie',cat:'Production',cost:{wood:30,stone:15},tech:'carpentry',d:'Transforme 2 bois en 1 planche, automatiquement.',h:1,convert:{in:{wood:2},out:{plank:1},sec:8},energy:-1,maxLvl:3},
  mine:{n:'Mine',cat:'Production',cost:{wood:25,stone:30,plank:8},tech:'masonry',d:'Extrait pierre, charbon et minerais.',h:.9,prod:{stone:8,coal:2,copper_ore:1.5},energy:-2,maxLvl:3},
  windmill:{n:'Moulin à vent',cat:'Énergie',cost:{wood:30,plank:15,stone:10},tech:'mech_energy',d:'Produit ⚡4 d\'énergie.',h:1.7,energy:4,maxLvl:3},
  furnace:{n:'Four',cat:'Production',cost:{stone:20,coal:5},tech:'metal',d:'Débloque la fonte : lingots, verre, briques.',h:.8},
  ironmine:{n:'Mine profonde',cat:'Production',cost:{stone:60,plank:20,copper_ingot:6},tech:'mechanics',d:'Extrait du minerai de fer.',h:1,prod:{iron_ore:3,stone:4},energy:-3,maxLvl:3},
  smelter:{n:'Fonderie auto',cat:'Production',cost:{brick:20,copper_ingot:8,gear:2},tech:'mechanics',d:'Fond automatiquement le minerai de cuivre (+charbon).',h:1.2,convert:{in:{copper_ore:2,coal:1},out:{copper_ingot:1},sec:10},energy:-3,maxLvl:3},
  lamp:{n:'Lanterne',cat:'Décoration',cost:{wood:3,coal:1},tech:'habitat',d:'Illumine la nuit.',h:.9,walk:false},
  fence:{n:'Clôture',cat:'Décoration',cost:{wood:2},d:'Décorative.',h:.35},
  path:{n:'Chemin',cat:'Décoration',cost:{stone:1},d:'Joli chemin pavé.',h:0,walk:true},
  pond:{n:'Bassin',cat:'Agriculture',cost:{stone:15,dirt:5},tech:'botany',d:'Un point d\'eau : +biodiversité, attire des poissons.',h:0},
};
const BUILD_CATS = ['Habitation','Production','Agriculture','Énergie','Science','Communauté','Décoration'];

/* Recipes (crafting) — station: required building */
const RECIPES = [
  {id:'axe1',n:'Hache en bois',tool:'axe',lvl:1,in:{wood:3,stone:2},station:'workbench',cat:'Outils'},
  {id:'pick1',n:'Pioche en bois',tool:'pickaxe',lvl:1,in:{wood:3,stone:3},station:'workbench',cat:'Outils'},
  {id:'shovel1',n:'Pelle en bois',tool:'shovel',lvl:1,in:{wood:4,stone:1},station:'workbench',cat:'Outils'},
  {id:'can1',n:'Arrosoir',tool:'can',lvl:1,in:{wood:4,fiber:4},station:'workbench',tech:'botany',cat:'Outils'},
  {id:'axe2',n:'Hache en pierre',tool:'axe',lvl:2,in:{wood:6,stone:8,fiber:4},station:'workbench',cat:'Outils'},
  {id:'pick2',n:'Pioche en pierre',tool:'pickaxe',lvl:2,in:{wood:6,stone:10,fiber:4},station:'workbench',cat:'Outils'},
  {id:'shovel2',n:'Pelle en pierre',tool:'shovel',lvl:2,in:{wood:6,stone:6,fiber:3},station:'workbench',cat:'Outils'},
  {id:'axe3',n:'Hache en cuivre',tool:'axe',lvl:3,in:{plank:6,copper_ingot:4},station:'workbench',cat:'Outils'},
  {id:'pick3',n:'Pioche en cuivre',tool:'pickaxe',lvl:3,in:{plank:6,copper_ingot:5},station:'workbench',cat:'Outils'},
  {id:'can2',n:'Arrosoir en cuivre',tool:'can',lvl:2,in:{copper_ingot:3,plank:2},station:'workbench',cat:'Outils'},
  {id:'axe4',n:'Hache en fer',tool:'axe',lvl:4,in:{plank:10,iron_ingot:5},station:'workbench',cat:'Outils'},
  {id:'pick4',n:'Pioche en fer',tool:'pickaxe',lvl:4,in:{plank:10,iron_ingot:6},station:'workbench',cat:'Outils'},
  {id:'plank',n:'Planches',out:{plank:1},in:{wood:3},station:'workbench',cat:'Matériaux'},
  {id:'copper_ingot',n:'Lingot de cuivre',out:{copper_ingot:1},in:{copper_ore:2,coal:1},station:'furnace',cat:'Matériaux'},
  {id:'iron_ingot',n:'Lingot de fer',out:{iron_ingot:1},in:{iron_ore:2,coal:2},station:'furnace',cat:'Matériaux'},
  {id:'brick',n:'Briques',out:{brick:2},in:{clay:2,coal:1},station:'furnace',cat:'Matériaux'},
  {id:'glass',n:'Verre',out:{glass:1},in:{sand:3,coal:1},station:'furnace',cat:'Matériaux'},
  {id:'gear',n:'Engrenage',out:{gear:1},in:{iron_ingot:2},station:'workbench',tech:'mechanics',cat:'Matériaux'},
  {id:'seedbag',n:'Sachet de graines',out:{seed:3},in:{fiber:4,berry:1},station:'workbench',cat:'Objets'},
  {id:'pie',n:'Tarte aux baies',out:{pie:1},in:{berry:4,veggie:1,wood:1},station:'kitchen',cat:'Objets'},
];

/* Technology tree (research points 🔬). x,y = grid position in the visual tree */
const TECHS = [
  {id:'basics',n:'Outils de base',b:'Construction',cost:0,req:[],d:'Établi, hache, pioche, coffre, maison.',x:0,y:1},
  {id:'agri',n:'Agriculture',b:'Nature',cost:3,req:['basics'],d:'Potager, jeunes arbres, maison de Lumibud.',x:1,y:0},
  {id:'habitat',n:'Habitat',b:'Construction',cost:4,req:['basics'],d:'Bibliothèque, lanternes, maison niveau 2.',x:1,y:2},
  {id:'botany',n:'Botanique',b:'Nature',cost:6,req:['agri'],d:'Parterres de fleurs, bassin, arrosoir.',x:2,y:0},
  {id:'trade',n:'Commerce',b:'Communauté',cost:5,req:['agri'],d:'Boutique : vendre et acheter.',x:2,y:1},
  {id:'carpentry',n:'Menuiserie',b:'Industrie',cost:8,req:['habitat'],d:'Scierie automatique.',x:2,y:2},
  {id:'masonry',n:'Maçonnerie',b:'Industrie',cost:8,req:['habitat'],d:'Mine automatique, agrandissement niveau 2.',x:2,y:3},
  {id:'bees',n:'Apiculture',b:'Nature',cost:10,req:['botany'],d:'Ruchers et miel.',x:3,y:0},
  {id:'mech_energy',n:'Énergie mécanique',b:'Énergie',cost:12,req:['carpentry'],d:'Moulin à vent : ⚡ énergie.',x:3,y:2},
  {id:'metal',n:'Métallurgie',b:'Industrie',cost:14,req:['masonry'],d:'Four, lingots, briques, verre.',x:3,y:3},
  {id:'architecture',n:'Architecture',b:'Construction',cost:16,req:['metal','carpentry'],d:'Maison niveaux 3–4, agrandissement niveau 3.',x:4,y:2},
  {id:'mechanics',n:'Mécanique',b:'Industrie',cost:22,req:['metal','mech_energy'],d:'Engrenages, mine profonde, fonderie auto.',x:4,y:3},
  {id:'stars',n:'Vers les étoiles',b:'Espace',cost:60,req:['mechanics','architecture'],d:'Observatoire, rampe de lancement, fusée. Prochaine phase de développement.',x:5,y:2,soon:true},
];

/* Lumibuds — 20 species. impl:true = live in this build. Others show as silhouettes. */
const CREATURES = [
  {id:'woody',n:'Woody',spec:'Récolte du bois',col:'#2ECC8A',col2:'#8a5a2b',res:'wood',target:'tree',sec:9,impl:true,how:'Apparaît quand la biodiversité atteint 3.'},
  {id:'rocky',n:'Rocky',spec:'Collecte de pierres',col:'#a4adb8',col2:'#6b7480',res:'stone',target:'rock',sec:9,impl:true,how:'Apparaît quand tu construis une mine.'},
  {id:'buzzy',n:'Buzzy',spec:'Produit du miel',col:'#FFDA43',col2:'#19163D',res:'honey',target:'flower',sec:20,impl:true,how:'Apparaît quand un rucher est construit.'},
  {id:'sprouty',n:'Sprouty',spec:'Aide les cultures',col:'#8fd16a',col2:'#FF80B3',res:null,target:'garden',sec:6,impl:true,how:'Apparaît avec 3 potagers.'},
  {id:'sparky',n:'Sparky',spec:"Produit de l'énergie",col:'#ffe066',col2:'#4D8FEB',res:'energy',target:'windmill',sec:0,impl:true,how:'Apparaît avec un moulin à vent. +⚡2.'},
  {id:'droppy',n:'Droppy',spec:"Transporte l'eau",col:'#4D8FEB',how:'Bassins et irrigation — prochaine phase.'},
  {id:'diggy',n:'Diggy',spec:'Explore les mines',col:'#8a5a2b',how:'Mines avancées — prochaine phase.'},
  {id:'builder',n:'Builder',spec:'Construit',col:'#ff9a3c',how:'Prochaine phase.'},
  {id:'brainy',n:'Brainy',spec:'Recherche',col:'#FF80B3',how:'Laboratoire — prochaine phase.'},
  {id:'mechanix',n:'Mechanix',spec:'Fabrique des composants',col:'#d6dde6',how:'Prochaine phase.'},
  {id:'astro',n:'Astro',spec:'Exploration spatiale',col:'#7C59D1',how:'Âge spatial.'},
  {id:'cosmo',n:'Cosmo',spec:'Ressources cosmiques',col:'#19163D',how:'Âge spatial.'},
  {id:'bloomi',n:'Bloomi',spec:'Améliore la biodiversité',col:'#FF80B3',how:'Prochaine phase.'},
  {id:'glowy',n:'Glowy',spec:'Éclaire les zones',col:'#FFDA43',how:'Prochaine phase.'},
  {id:'frosty',n:'Frosty',spec:'Planètes glacées',col:'#bfe8ff',how:'Frostia.'},
  {id:'magmy',n:'Magmy',spec:'Planètes volcaniques',col:'#FF5C6C',how:'Vulcania.'},
  {id:'crystaly',n:'Crystaly',spec:'Récolte des cristaux',col:'#7C59D1',how:'Crystalis.'},
  {id:'porty',n:'Porty',spec:'Transporte des ressources',col:'#c76a12',how:'Prochaine phase.'},
  {id:'junky',n:'Junky',spec:'Recycle les matériaux',col:'#6b7480',how:'Prochaine phase.'},
  {id:'nova',n:'Nova',spec:'Missions avancées',col:'#F7F2E8',how:'Nova Prime.'},
];
const CREATURE_STAGES = [[1,'Bébé'],[5,'Compagnon'],[15,'Spécialiste'],[30,'Expert'],[50,'Forme avancée']];

/* Missions — goal types are evaluated against stats in the engine */
const QUESTS_MAIN = [
  {id:'m1',n:'Ramasser du bois',d:'Clique sur l\'arbre pour récolter du bois.',g:['harvest','wood',3],rw:{xp:10,coins:5}},
  {id:'m2',n:'Récupérer de la pierre',d:'Clique sur un rocher.',g:['harvest','stone',3],rw:{xp:10,coins:5}},
  {id:'m3',n:'Construire un établi',d:'Ouvre Construire (B) et place un établi.',g:['build','workbench',1],rw:{xp:20,coins:10}},
  {id:'m4',n:'Fabriquer une hache',d:'Ouvre Fabriquer (C).',g:['tool','axe',1],rw:{xp:20,coins:5}},
  {id:'m5',n:'Fabriquer une pioche',d:'La pierre n\'attend que ça.',g:['tool','pickaxe',1],rw:{xp:20,coins:5}},
  {id:'m6',n:'Construire une maison',d:'20 bois + 10 pierres. Un vrai chez-soi !',g:['build','house',1],rw:{xp:40,coins:20,rp:3}},
  {id:'m7',n:'Rechercher l\'agriculture',d:'Ouvre Recherche : tu as déjà des points 🔬.',g:['tech','agri',1],rw:{xp:20,coins:5}},
  {id:'m8',n:'Construire un potager',d:'Il faut de la terre : fabrique une pelle et creuse.',g:['build','garden',1],rw:{xp:20,coins:5}},
  {id:'m9',n:'Planter une graine',d:'Clique sur le potager.',g:['stat','planted',1],rw:{xp:20,coins:5,items:{seed:2}}},
  {id:'m10',n:'Construire un coffre',d:'Plus de place pour tes trésors.',g:['build','chest',1],rw:{xp:15,coins:10}},
  {id:'m11',n:'Première récolte',d:'Attends que la culture pousse… ou arrose-la.',g:['stat','crops',1],rw:{xp:25,coins:10,rp:2}},
  {id:'m12',n:'Biodiversité 3',d:'Fleurs, arbres plantés, cultures, bassin… la vie revient.',g:['bio',null,3],rw:{xp:30,coins:15,rp:3}},
  {id:'m13',n:'Rencontrer un Lumibud',d:'Un petit être apparaît quand le monde devient vivant.',g:['creatures',null,1],rw:{xp:40,coins:20}},
  {id:'m14',n:'Ouvrir la boutique',d:'Recherche Commerce, puis construis la boutique.',g:['build','shop',1],rw:{xp:30,coins:20}},
  {id:'m15',n:'Vendre des ressources',d:'Gagne 30 LumiCoins à la boutique.',g:['stat','soldCoins',30],rw:{xp:25,rp:3}},
  {id:'m16',n:'Agrandir le terrain',d:'Construire → Agrandir.',g:['stat','expand',1],rw:{xp:40,coins:20}},
  {id:'m17',n:'Construire une scierie',d:'Première machine automatique !',g:['build','sawmill',1],rw:{xp:40,coins:20,rp:4}},
  {id:'m18',n:'Construire une mine',d:'Pierre et minerais en continu.',g:['build','mine',1],rw:{xp:40,coins:25,rp:4}},
  {id:'m19',n:'Produire de l\'énergie',d:'Un moulin à vent alimente tes machines.',g:['build','windmill',1],rw:{xp:40,coins:25,rp:5}},
  {id:'m20',n:'Construire un four',d:'L\'âge des métaux commence.',g:['build','furnace',1],rw:{xp:40,coins:25,rp:5}},
  {id:'m21',n:'Premier lingot de cuivre',d:'Fabriquer → Lingot de cuivre.',g:['craft','copper_ingot',1],rw:{xp:40,coins:25,rp:5}},
  {id:'m22',n:'Premier engrenage',d:'Mécanique, fer, et beaucoup d\'huile de coude.',g:['craft','gear',1],rw:{xp:60,coins:40,rp:8}},
  {id:'m23',n:'Niveau 15',d:'Deviens un Explorateur.',g:['level',null,15],rw:{xp:0,coins:100,rp:10}},
  {id:'m24',n:'Vers les étoiles',d:'La recherche spatiale arrive dans la prochaine phase.',g:['tech','stars',1],rw:{xp:100,coins:100}},
];
const QUESTS_SIDE = [
  {id:'s1',n:'Planteur',d:'Planter 5 jeunes arbres.',g:['stat','saplings',5],rw:{xp:30,coins:20}},
  {id:'s2',n:'Bûcheron',d:'Récolter 100 bois au total.',g:['total','wood',100],rw:{xp:30,coins:25}},
  {id:'s3',n:'Carrier',d:'Récolter 100 pierres au total.',g:['total','stone',100],rw:{xp:30,coins:25}},
  {id:'s4',n:'Chasseur de trésors',d:'Déterrer 3 trésors.',g:['stat','dug',3],rw:{xp:30,coins:30}},
  {id:'s5',n:'Jardinier',d:'10 récoltes au potager.',g:['stat','crops',10],rw:{xp:40,coins:30,items:{seed:5}}},
  {id:'s6',n:'Petit village',d:'Avoir 12 bâtiments.',g:['buildings',null,12],rw:{xp:40,coins:40}},
  {id:'s7',n:'Ami des bêtes',d:'Découvrir 3 Lumibuds.',g:['creatures',null,3],rw:{xp:50,coins:40}},
  {id:'s8',n:'Forêt vivante',d:'Biodiversité 8.',g:['bio',null,8],rw:{xp:60,coins:50,rp:5}},
  {id:'s9',n:'Belle demeure',d:'Maison niveau 3.',g:['houseLvl',null,3],rw:{xp:60,coins:60}},
  {id:'s10',n:'Pâtissier',d:'Cuisiner 3 tartes.',g:['craft','pie',3],rw:{xp:30,coins:40}},
];

const FURNITURE = [
  {id:'bed',n:'Lit douillet',price:15,d:'Bonus : +5% de vitesse de récolte (Lumi est reposé).',col:'#FF5C6C'},
  {id:'rug',n:'Tapis rond',price:10,d:'Cosmétique.',col:'#7C59D1'},
  {id:'plant',n:'Plante en pot',price:12,d:'Bonus : +1 biodiversité.',col:'#2ECC8A'},
  {id:'shelf',n:'Bibliothèque',price:40,d:'Bonus : +15% de points de recherche.',col:'#8a5a2b'},
  {id:'kitchen',n:'Cuisine',price:45,d:'Débloque la recette Tarte aux baies.',col:'#F7F2E8'},
  {id:'table',n:'Table & tabouret',price:18,d:'Cosmétique.',col:'#c19a5b'},
  {id:'aquarium',n:'Aquarium',price:60,d:'Bonus : +1 biodiversité.',col:'#4D8FEB'},
  {id:'computer',n:'Ordinateur',price:80,d:'Bonus : recherches 10% moins chères.',col:'#19163D'},
  {id:'trophy',n:'Vitrine à trophées',price:35,d:'Affiche tes succès.',col:'#FFDA43'},
  {id:'lamp_in',n:'Lampe',price:8,d:'Cosmétique.',col:'#FFDA43'},
];
const OUTFITS = [
  {id:'red',n:'T-shirt rouge',shirt:'#FF5C6C',price:0},
  {id:'blue',n:'T-shirt bleu',shirt:'#4D8FEB',price:20},
  {id:'green',n:'Tenue fermier',shirt:'#2ECC8A',price:25},
  {id:'violet',n:'Tenue scientifique',shirt:'#7C59D1',price:40,lvl:5},
  {id:'pink',n:'T-shirt rose',shirt:'#FF80B3',price:20},
  {id:'cream',n:'Tenue d\'explorateur',shirt:'#e8c48a',price:35,lvl:8},
  {id:'night',n:'Tenue astronaute',shirt:'#F7F2E8',price:120,lvl:15},
];
const HATS = [
  {id:'none',n:'Aucun',price:0},{id:'cap',n:'Casquette',price:15},{id:'straw',n:'Chapeau de paille',price:25,lvl:3},{id:'crown',n:'Couronne',price:200,lvl:12},
];

const SHOP_BUY = [
  {id:'seed',n:'Graines ×3',give:{seed:3},price:5},
  {id:'dirt',n:'Terre ×5',give:{dirt:5},price:6},
  {id:'fiber',n:'Fibres ×5',give:{fiber:5},price:6},
  {id:'coal',n:'Charbon ×3',give:{coal:3},price:15,lvl:6},
  {id:'sand',n:'Sable ×5',give:{sand:5},price:8,lvl:6},
];
const UPGRADES = [
  {id:'bag',n:'Grand sac',d:'+30 de stockage pour chaque ressource.',price:[40,120,300],eff:30},
  {id:'speed',n:'Récolte rapide',d:'Lumi récolte 15% plus vite.',price:[30,100,250],eff:.15},
  {id:'luck',n:'Main verte',d:'+10% de chances de graines et bonus.',price:[35,110,260],eff:.1},
  {id:'boots',n:'Baskets légères',d:'Lumi se déplace 12% plus vite.',price:[25,80,200],eff:.12},
];

const ACHIEVEMENTS = [
  ['first_tree','Premier arbre','Récolter ton premier bois.'],['first_house','Première maison','Construire la maison de Lumi.'],
  ['first_bud','Premier Lumibud','Rencontrer un Lumibud.'],['coins100','Cent LumiCoins','Posséder 100 LumiCoins.'],['coins1000','Mille LumiCoins','Posséder 1000 LumiCoins.'],
  ['inventor','Inventeur','Fabriquer 10 objets.'],['forest','Forêt vivante','Atteindre biodiversité 8.'],['planter','Main verte','Planter 10 graines.'],
  ['automate','Automatisation','Construire ta première machine automatique.'],['energy','Électrique !','Produire de l\'énergie.'],['metal','Âge du métal','Fondre un lingot.'],
  ['lvl5','Constructeur','Atteindre le niveau 5.'],['lvl10','Fermier','Atteindre le niveau 10.'],['lvl20','Inventeur','Atteindre le niveau 20.'],
  ['treasure','Archéologue','Trouver un fragment ancien.'],['expand3','Grand domaine','Agrandir 3 fois le terrain.'],['decor','Décorateur','Posséder 5 meubles.'],
  ['fashion','Coquet','Changer de tenue.'],['night','Noctambule','Jouer pendant une nuit.'],['budlvl5','Grand copain','Un Lumibud atteint le niveau 5.'],
  ['research5','Curieux','Rechercher 5 technologies.'],['village','Village','Avoir 20 bâtiments.'],['honey','Miel doré','Récolter du miel.'],['pie','Gourmand','Cuisiner une tarte.'],
];
