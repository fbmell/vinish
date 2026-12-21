// Genereret af scrape/build.py – ret i scrape/common.js og scrape/vinoble.js
window.VIN_TERMS = ["Cabernet Sauvignon", "Cabernet", "Merlot", "Merlot Noir", "Cabernet Franc", "Bouchet", "Breton", "Petit Verdot", "Malbec", "Auxerrois", "Carmenère", "Grande Vidure", "Pinot Noir", "Spätburgunder", "Pinot Nero", "Blauburgunder", "Gamay", "Gamay Noir", "Syrah", "Shiraz", "Grenache", "Garnacha", "Cannonau", "Garnatxa", "Mourvèdre", "Monastrell", "Mataro", "Carignan", "Cariñena", "Mazuelo", "Carignano", "Cinsault", "Cinsaut", "Tempranillo", "Tinta Roriz", "Aragonez", "Tinto Fino", "Sangiovese", "Brunello", "Prugnolo Gentile", "Morellino", "Nebbiolo", "Spanna", "Chiavennasca", "Barbera", "Dolcetto", "Montepulciano", "Primitivo", "Zinfandel", "Crljenak Kaštelanski", "Tribidrag", "Nero d'Avola", "Calabrese", "Aglianico", "Corvina", "Corvina Veronese", "Lagrein", "Negroamaro", "Touriga Nacional", "Baga", "Pinotage", "Zweigelt", "Rotburger", "Blaufränkisch", "Lemberger", "Kékfrankos", "Saperavi", "Tannat", "Harriague", "Mencía", "Jaen", "Bobal", "Nerello Mascalese", "Grignolino", "Frappato", "Schiava", "Vernatsch", "Trollinger", "Xinomavro", "Agiorgitiko", "St. George", "Pinot Meunier", "Meunier", "Schwarzriesling", "Chardonnay", "Sauvignon Blanc", "Fumé Blanc", "Muskat-Silvaner", "Riesling", "Rheinriesling", "Weißer Riesling", "Chenin Blanc", "Steen", "Pineau de la Loire", "Sémillon", "Semillon", "Viognier", "Gewürztraminer", "Traminer Aromatico", "Roter Traminer", "Pinot Gris", "Pinot Grigio", "Grauburgunder", "Ruländer", "Pinot Blanc", "Weißburgunder", "Pinot Bianco", "Grüner Veltliner", "Grüner", "Weißgipfler", "Albariño", "Alvarinho", "Verdejo", "Godello", "Gouveio", "Viura", "Macabeo", "Macabeu", "Xarel·lo", "Xarello", "Pansa Blanca", "Parellada", "Muscat", "Moscato", "Moscatel", "Muskateller", "Furmint", "Trebbiano", "Ugni Blanc", "Trebbiano Toscano", "Vermentino", "Rolle", "Pigato", "Garganega", "Fiano", "Greco", "Greco Bianco", "Cortese", "Arneis", "Glera", "Prosecco", "Assyrtiko", "Torrontés", "Melon de Bourgogne", "Muscadet", "Melon", "Aligoté", "Marsanne", "Roussanne", "Müller-Thurgau", "Rivaner", "Silvaner", "Sylvaner", "Scheurebe", "Palomino", "Listán", "Palomino Fino", "Pedro Ximénez", "Picpoul", "Piquepoul Blanc", "Colombard", "Petit Manseng", "Savagnin", "Traminer", "Encruzado", "Loureiro", "Gros Manseng", "Moschofilero", "Rkatsiteli", "Tinta Negra", "Tinta Negra Mole", "Negramoll", "Molar", "Boal", "Bual", "Malvasia Fina", "Sercial", "Esgana Cão", "Verdelho", "Verdelho Branco", "Malvasia", "Malmsey", "Malvazija", "Malvasía", "Fetească Neagră", "Feteasca Neagra", "Fetească Albă", "Feteasca Alba", "Leányka", "Fetească Regală", "Feteasca Regala", "Királyleányka", "Friulano", "Tocai Friulano", "Sauvignonasse", "Sauvignon Vert", "Băbească Neagră", "Babeasca Neagra", "Rară Neagră", "Rara Neagra", "Solaris", "Rondo", "Regent", "Cabernet Cortis", "Cabernet Cortiz", "Cabernet Cantor", "Léon Millot", "Leon Millot", "Johanniter", "Johanitter", "Souvignier Gris", "Souvignier", "Muscaris", "Hibernal", "Merzling", "Phoenix", "Phönix", "Bordeaux", "Médoc", "Pauillac", "Margaux", "Saint-Julien", "Saint-Estèphe", "Pessac-Léognan", "Saint-Émilion", "Pomerol", "Sauternes", "Bourgogne", "Chablis", "Côte de Nuits", "Côte de Beaune", "Côte Chalonnaise", "Mâconnais", "Beaujolais", "Champagne", "Alsace", "Loire", "Sancerre & Pouilly-Fumé", "Vouvray & Montlouis", "Chinon & Bourgueil", "Nordrhône", "Sydrhône", "Languedoc-Roussillon", "Provence", "Sydvestfrankrig", "Jura", "Savoie", "Piemonte", "Barolo", "Barbaresco", "Toscana", "Chianti", "Montalcino", "Veneto", "Trentino-Alto Adige", "Friuli", "Abruzzo", "Puglia", "Campania", "Sicilien", "Etna", "Sardinien", "Lombardiet", "Marche", "Rioja", "Ribera del Duero", "Toro", "Rueda", "Rías Baixas", "Bierzo & Ribeira Sacra", "Priorat", "Penedès & Cava", "Andalusien", "Jerez (Sherry)", "La Mancha & Murcia", "Valencia", "Navarra & Aragón", "Douro", "Vinho Verde", "Dão", "Bairrada", "Alentejo", "Mosel", "Rheingau", "Pfalz", "Rheinhessen", "Nahe", "Baden & Franken", "Niederösterreich", "Wachau", "Kamptal & Kremstal", "Burgenland", "Tokaj", "Grækenland", "Georgien", "Napa Valley", "Sonoma", "Californien", "Oregon", "Washington", "Mendoza", "Salta", "Chiles centraldal", "Chiles kystdale", "South Australia", "Barossa", "McLaren Vale", "Coonawarra & Clare", "Margaret River", "Victoria & Tasmanien", "Hunter Valley", "Marlborough", "Central Otago", "Hawke's Bay", "Stellenbosch", "Swartland", "Sydafrikas sydkyst", "England", "Danmark", "Libanon", "Israel", "Schweiz", "Slovenien & Kroatien", "Uruguay", "Canada", "Rhône", "Catalonien", "Madeira", "Ahr", "Emilia-Romagna", "Umbrien", "Montilla-Moriles", "Aragonien", "Sierra de Gredos", "Mallorca", "De Kanariske Øer", "Patagonien", "Thermenregion", "Adelaide Hills", "Steiermark", "Beira Interior", "Nelson", "Canterbury og Waipara", "New York og Finger Lakes", "Robertson og Breede River", "Lazio", "Calabria", "Wien", "Saale-Unstrut", "Castilla y León", "Frankrig", "Italien", "Spanien", "Portugal", "Tyskland", "Østrig", "Ungarn", "USA", "Argentina", "Chile", "Australien", "New Zealand", "Sydafrika", "Storbritannien", "Slovenien", "Kroatien", "Moldova", "Rumænien", "Bulgarien", "Luxembourg", "Mexico", "Brasilien", "Kina", "Japan", "Tyrkiet", "Cypern", "Marokko", "rødvin", "hvidvin", "rosé", "cava", "crémant", "mousserende", "portvin", "sherry", "dessertvin", "orange", "naturvin", "økologisk", "magnum", "halvflaske", "bag in box", "château", "domaine", "bodega", "tenuta", "weingut", "quinta"];
window.VIN_KNOWN = ["27702", "27700", "27698", "25487", "27612", "27260", "27252", "27236", "27234", "27230", "27228", "27214", "27125", "27039", "27004", "26970", "26968", "26957", "26867", "26865", "26789", "26783", "26779", "26774", "26719", "26713", "26709", "26604", "26594", "26583", "26561", "26519", "26507", "26454", "26451", "26402", "26228", "26220", "26216", "26214", "26212", "26208", "26206", "26185", "26162", "26160", "26158", "26155", "26150", "26122", "26106", "26093", "26052", "25861", "25857", "25829", "25827", "25780", "25760", "25738", "25719", "25716", "25714", "25655", "25601", "25567", "25559", "25491", "25459", "25457", "25455", "25391", "25356", "25346", "25328", "25323", "24744", "24682", "24576", "24574", "24560", "24556", "24549", "24546", "24507", "24499", "24437", "24345", "24337", "24309", "24307", "24250", "24221", "24207", "24180", "24101", "24099", "24038", "23995", "23987", "23974", "23890", "23863", "23849", "23773", "23689", "23669", "23649", "23642", "23631", "23619", "23617", "23612", "23586", "23549", "23538", "23523", "23514", "23499", "23497", "23427", "23425", "23414", "23391", "23332", "23146", "22981", "22959", "22837", "22812", "22677", "22594", "22587", "22508", "22506", "22405", "22396", "22363", "22266", "22259", "22250", "21997", "21968", "21922", "21911", "21906", "21885", "21860", "21829", "21821", "21819", "21815", "21750", "21728", "21724", "21623", "21584", "21573", "21548", "21546", "21542", "21536", "21523", "21513", "21440", "21419", "21404", "21378", "21359", "21242", "21131", "21113", "21046", "20856", "20756", "20732", "20513", "20506", "20426", "20424", "20159", "20140", "19903", "19826", "19282", "19162", "19114", "19106", "19090", "19057", "16574", "16547", "16441", "16431", "16410", "16380", "16309", "16307", "16246", "16234", "16188", "16145", "16091", "15936", "15934", "15865", "15829", "15825", "15773", "15641", "15560", "15414", "14893", "14868", "13078", "11766", "11734", "11383", "11382", "11257", "11242", "11241", "11240", "11239", "11238", "6503", "6502", "6460", "6431", "6417", "6411", "6410", "6408", "6403", "6402", "6384", "6367", "6332", "6327", "6326", "6324", "6323", "6313", "6312", "6305", "6303", "6009", "5972", "5953", "5951", "5947", "5945", "5934", "5933", "5932", "5929", "5928", "5927", "5926", "5924", "5881", "5845", "5842", "5838", "5825", "5824", "5823", "5821", "5817", "5763", "5742", "5741", "5736", "5718", "5712", "5701", "5682", "5677", "5673", "5669", "5666", "5662", "5659", "5657", "5656", "5655", "5610", "5592", "5591", "5576", "5539", "5489", "5484", "5483", "5443", "5432", "5377", "5376", "5336", "5327", "5215", "5214", "5194", "5179", "5177", "5169", "5120", "5118", "4924", "4774", "4654", "4584", "4430", "4429", "4423", "4397", "4392", "4373", "4372", "4298", "4221", "4181", "4177", "4117", "4064", "4062", "26218", "26165", "27657", "27647", "27571", "27569", "27561", "27558", "27403", "27379", "27363", "27348", "27334", "27331", "27258", "27256", "27224", "27218", "27173", "27141", "27129", "27127", "27045", "27007", "27001", "26981", "26966", "26920", "26776", "26772", "26769", "26715", "26707", "26704", "26630", "26598", "26592", "26579", "26509", "26489", "26487", "26476", "26472", "26467", "26391", "26328", "26224", "26183", "26179", "26177", "26175", "26173", "26168", "26152", "26120", "26104", "26081", "26079", "26077", "26075", "26073", "26070", "26068", "26066", "26061", "26059", "26045", "26017", "25984", "25979", "25977", "25974", "25972", "25959", "25957", "25955", "25865", "25756", "25753", "25750", "25747", "25745", "25733", "25708", "25647", "25644", "25641", "25635", "25616", "25603", "25597", "25595", "25593", "25579", "25572", "25565", "25557", "25551", "25548", "25546", "25544", "25525", "25515", "25506", "25498", "25496", "25494", "25473", "25465", "25451", "25437", "25423", "25418", "25395", "25379", "25373", "25342", "25340", "25338", "25335", "25319", "25313", "25311", "25307", "25305", "25303", "25301", "25297", "25295", "25293", "25282", "25280", "25278", "25276", "25262", "25260", "25232", "25224", "25219", "25214", "25204", "25155", "24680", "24656", "24619", "24599", "24558", "24552", "24503", "24433", "24424", "24399", "24385", "24383", "24381", "24377", "24372", "24343", "24331", "24327", "24325", "24316", "24293", "24280", "24278", "24269", "24265", "24257", "24252", "24234", "24218", "24201", "24182", "24091", "24054", "24050", "24046", "24040", "24022", "23989", "23888", "23886", "23884", "23882", "23880", "23878", "23876", "23874", "23872", "23870", "23868", "23866", "23861", "23859", "23857", "23855", "23853", "23851", "23845", "23839", "23837", "23833", "23831", "23827", "23821", "23819", "23815", "23809", "23803", "23801", "23767", "23764", "23752", "23746", "23742", "23719", "23713", "23697", "23681", "23679", "23640", "23638", "23623", "23584", "23573", "23569", "23526", "23516", "23463", "23460", "23456", "23452", "23450", "23440", "23423", "23410", "23407", "23389", "23352", "23160", "23144", "23066", "23062", "23060", "23053", "23051", "23041", "23035", "23031", "23017", "22989", "22983", "22975", "22973", "22971", "22957", "22944", "22852", "22846", "22844", "22824", "22814", "22794", "22723", "22598", "22596", "22575", "22556", "22496", "22482", "22480", "22478", "22470", "22416", "22368", "22275", "22229", "22179", "22177", "21995", "21993", "21989", "21983", "21979", "21977", "21974", "21972", "21970", "21944", "21903", "21827", "21823", "21817", "21787", "21737", "21662", "21660", "21658", "21635", "21633", "21631", "21629", "21627", "21607", "21580", "21578", "21538", "21501", "21486", "21482", "21467", "21465", "21463", "21442", "21426", "21417", "21394", "21277", "21262", "21257", "21231", "21168", "21166", "21164", "21151", "21135", "21125", "21123", "21116", "21090", "21083", "21077", "21073", "21069", "21063", "21048", "21034", "21013", "20965", "20960", "20942", "20854", "20852", "20850", "20848", "20846", "20844", "20842", "20838", "20836", "20834", "20832", "20830", "20828", "20816", "20814", "20787", "20785", "20775", "20760", "20736", "20643", "20635", "20631", "20540", "20441", "20385", "20383", "20381", "20363", "20361", "20359", "20333", "20320", "20316", "20312", "20308", "20304", "20299", "20287", "20283", "20273", "20269", "20267", "20265", "20225", "20220", "20171", "20166", "20157", "20144", "20129", "20101", "20093", "20078", "20076", "19948", "19877", "19875", "19815", "19725", "19720", "19701", "19695", "19595", "19573", "19563", "19561", "19558", "19555", "19533", "19531", "19527", "19511", "19509", "19505", "19249", "19187", "19170", "19168", "19166", "19164", "19112", "19110", "19108", "19104", "19096", "19094", "19092", "19085", "19083", "19018", "18969", "18967", "16518", "16514", "16512", "16510", "16502", "16474", "16472", "16439", "16408", "16403", "16401", "16382", "16378", "16368", "16364", "16327", "16325", "16323", "16317", "16313", "16264", "16260", "16258", "16256", "16254", "16252", "16248", "16242", "16240", "16236", "16198", "16194", "16184", "16162", "16052", "15994", "15940", "15938", "15932", "15924", "15922", "15920", "15918", "15916", "15914", "15908", "15906", "15904", "15902", "15900", "15898", "15894", "15892", "15861", "15859", "15846", "15842", "15831", "15827", "15751", "15646", "15644", "15599", "15597", "15534", "15530", "15519", "15467", "15465", "15426", "15422", "15420", "15418", "15416", "15411", "15404", "15388", "15386", "15330", "15328", "15324", "15322", "15320", "15318", "15314", "15312", "15310", "15213", "15211", "15209", "15207", "15179", "15177", "15175", "15173", "15169", "15167", "14866", "14724", "14722", "14266", "14214", "14212", "14210", "13108", "13104", "12768", "12060", "11768", "11738", "11633", "11627", "11619", "11617", "11615", "11613", "11611", "11607", "11601", "11381", "11348", "11347", "11338", "11331", "11329", "11326", "11323", "11322", "6497", "6464", "6463", "6462", "6442", "6439", "6438", "6436", "6434", "6433", "6432", "6430", "6427", "6426", "6424", "6423", "6416", "6382", "6374", "6372", "6371", "6368", "6366", "6364", "6356", "6354", "6350", "6342", "6337", "6330", "6328", "6325", "6315", "6306", "6304", "6250", "6249", "6052", "6051", "6050", "6049", "6020", "6007", "5969", "5963", "5959", "5957", "5954", "5949", "5946", "5944", "5943", "5942", "5941", "5939", "5937", "5936", "5930", "5925", "5923", "5922", "5905", "5904", "5902", "5894", "5893", "5883", "5879", "5866", "5865", "5864", "5863", "5858", "5848", "5847", "5846", "5844", "5843", "5841", "5840", "5822", "5818", "5816", "5809", "5789", "5788", "5787", "5785", "5782", "5781", "5779", "5775", "5770", "5769", "5768", "5765", "5764", "5762", "5756", "5738", "5737", "5703", "5685", "5684", "5680", "5676", "5675", "5674", "5660", "5658", "5654", "5647", "5646", "5637", "5636", "5635", "5627", "5625", "5622", "5621", "5620", "5619", "5617", "5520", "5518", "5511", "5510", "5509", "5507", "5494", "5487", "5470", "5445", "5444", "5442", "5436", "5435", "5434", "5433", "5427", "5426", "5423", "5421", "5420", "5419", "5417", "5416", "5415", "5413", "5410", "5408", "5407", "5404", "5400", "5398", "5397", "5396", "5390", "5389", "5388", "5381", "5380", "5370", "5369", "5368", "5366", "5365", "5362", "5361", "5360", "5358", "5355", "5354", "5353", "5352", "5351", "5350", "5348", "5347", "5346", "5345", "5344", "5343", "5342", "5339", "5337", "5335", "5332", "5326", "5321", "5318", "5278", "5275", "5274", "5273", "5271", "5268", "5267", "5252", "5251", "5250", "5249", "5247", "5240", "5229", "5220", "5219", "5212", "5195", "5193", "5190", "5189", "5186", "5184", "5183", "5176", "5174", "5173", "5172", "5171", "5167", "5166", "5162", "5161", "5160", "5159", "5158", "5157", "5155", "5152", "5151", "5150", "5149", "5147", "5144", "5143", "5138", "5130", "5129", "5126", "5110", "5107", "5106", "5105", "5103", "5094", "5090", "5088", "5084", "5050", "5049", "5040", "5019", "5011", "5009", "5008", "5002", "4993", "4975", "4966", "4962", "4955", "4951", "4944", "4943", "4941", "4940", "4939", "4938", "4933", "4931", "4930", "4926", "4919", "4917", "4913", "4906", "4902", "4899", "4898", "4897", "4895", "4894", "4889", "4888", "4885", "4884", "4883", "4882", "4881", "4880", "4878", "4877", "4876", "4874", "4871", "4870", "4867", "4866", "4864", "4829", "4828", "4827", "4816", "4815", "4810", "4809", "4808", "4804", "4800", "4799", "4798", "4797", "4795", "4794", "4793", "4792", "4789", "4784", "4783", "4782", "4781", "4779", "4777", "4776", "4775", "4772", "4771", "4767", "4766", "4765", "4764", "4760", "4759", "4756", "4755", "4753", "4749", "4748", "4747", "4745", "4742", "4739", "4738", "4737", "4736", "4732", "4731", "4730", "4728", "4725", "4723", "4722", "4721", "4717", "4713", "4709", "4696", "4695", "4692", "4691", "4686", "4685", "4684", "4682", "4680", "4679", "4675", "4673", "4672", "4667", "4660", "4659", "4657", "4655", "4652", "4646", "4635", "4634", "4631", "4630", "4629", "4627", "4612", "4610", "4606", "4604", "4603", "4602", "4601", "4598", "4597", "4596", "4591", "4590", "4588", "4587", "4583", "4577", "4575", "4571", "4565", "4553", "4541", "4540", "4539", "4536", "4535", "4534", "4527", "4526", "4525", "4521", "4520", "4519", "4518", "4514", "4506", "4505", "4502", "4501", "4500", "4498", "4494", "4493", "4464", "4451", "4448", "4437", "4435", "4427", "4426", "4416", "4412", "4401", "4399", "4394", "4393", "4391", "4390", "4388", "4387", "4381", "4380", "4369", "4368", "4363", "4350", "4344", "4341", "4326", "4325", "4324", "4320", "4319", "4313", "4312", "4310", "4309", "4308", "4303", "4297", "4296", "4295", "4294", "4291", "4290", "4288", "4286", "4285", "4284", "4282", "4278", "4276", "4272", "4270", "4267", "4259", "4257", "4255", "4250", "4249", "4246", "4244", "4238", "4234", "4231", "4230", "4225", "4205", "4199", "4197", "4196", "4192", "4190", "4188", "4184", "4183", "4182", "4180", "4179", "4150", "4149", "4147", "4139", "4138", "4135", "4122", "4121", "4119", "4114", "4113", "4110", "4108", "4097", "4083", "4071", "4067", "21365", "19693", "16520", "16508", "6376", "4339", "4304"];
// Vinish – fælles kode for scraperne. Køres i den indbyggede browser på butikkens egen side (javascript_tool).
window.vinAfter = null; // sættes af scrapere med et efterfølgende detaljepas
// build.py sætter window.VIN_TERMS (søgeord fra vidensbasen) og window.PINS foran og butikkens scraper bagefter.
// Resultatet ligger i window.__vin = {status, shop, n, lines: [JSON-linjer], log: []}; hent det i bidder med vinChunk(i).
window.vinSleep = ms => new Promise(r => setTimeout(r, ms));
// Når browserpanelet er skjult, drosler Chrome/Electron setTimeout på siden kraftigt (op til ét vågn pr. minut).
// Timere i en Web Worker rammes ikke, så pausen ligger dér, hvis siden tillader workers (ellers den almindelige).
try {
  const wk = new Worker(URL.createObjectURL(new Blob(['onmessage = e => setTimeout(() => postMessage(e.data.id), e.data.ms)'], { type: 'text/javascript' })));
  const waits = new Map(); let n = 0; wk.onmessage = e => { const r = waits.get(e.data); waits.delete(e.data); if (r) r(); };
  wk.onerror = () => { window.vinSleep = ms => new Promise(r => setTimeout(r, ms)); for (const r of waits.values()) r(); };
  window.vinSleep = ms => new Promise(r => { const id = ++n; waits.set(id, r); wk.postMessage({ id, ms }); });
} catch (e) { }
window.VIN_PAUSE = window.VIN_PAUSE || 350; // ms mellem forespørgsler – skån butikken
// fetch med pause og nye forsøg ved 429/5xx.
window.vinFetch = async function (u, opt) {
  for (let i = 0; i < 5; i++) {
    await vinSleep(VIN_PAUSE);
    try { const r = await fetch(u, Object.assign({ credentials: 'same-origin' }, opt)); if (r.status !== 429 && r.status < 500) return r; } catch (e) { }
    await vinSleep(1500 * (i + 1));
  }
  return fetch(u, opt);
};
window.vinJSON = async function (u, opt) {
  for (let i = 0; i < 3; i++) { try { const r = await vinFetch(u, opt); return JSON.parse((await r.text()).trim()); } catch (e) { await vinSleep(2000 * (i + 1)); } }
  throw new Error('JSON fejlede: ' + u);
};
window.vinDoc = async u => new DOMParser().parseFromString(await (await vinFetch(u)).text(), 'text/html');
// Størrelse i cl ud fra tekst ("75 cl", "0,75 l", "750 ml", "1,5 ltr", "Magnum").
// "Muga Reserva ½ fl.", "Cava Pupitre Brut ½", "1/2 flaske" – men ikke "5 ½ stjerne"
window.VIN_HALF = /(?:^|[^\d\s]\s*)½(?! ?(?:l|ltr|liter|stjerne\w*)\b)|\b1\/2 ?(?:fl|flaske)\b/;
window.vinSize = function (raw) {
  const t = String(raw || '').toLowerCase().replace(/\b(\d) ?½(?= ?(?:l|ltr|liter)\b)/g, '$1.5').replace(/(?:½|\b1\/2)(?= ?(?:l|ltr|liter)\b)/g, '0.5'); // "1½ liter", "½ ltr."
  if (VIN_HALF.test(t)) return 37.5;
  let m = t.match(/(\d+(?:[.,]\d+)?)\s?(cl|ml|ltr|liter|l)\b/);
  if (!m) { if (/\bmagnum\b/.test(t)) return 150; if (/\bjeroboam\b/.test(t)) return 300; if (/\bhalv ?flaske|half bottle|demi[- ]bouteille\b/.test(t)) return 37.5; /* ikke "Demi-Sec" eller "Demi-Muid" */ return null; }
  const v = parseFloat(m[1].replace(',', '.')); const u = m[2];
  const cl = u === 'cl' ? v : u === 'ml' ? v / 10 : v * 100;
  return cl >= 5 && cl <= 2000 ? Math.round(cl * 10) / 10 : null;
};
window.vinYear = function (raw) {
  const t = String(raw || '').replace(/\b(?<!estate )(bottled|aftappet|tappet|disgorged|d[ée]gorg[ée]e?|degorgeret|degorgement|abgef[üu]llt)(\s+(in|i|on))?\s+(19|20)\d\d\b/gi, ' '); // "Colheita 2006 Bottled 2026" er 2006
  if (/\b(nv|n\.v\.|non[- ]vintage|uden årgang)\b/i.test(t)) return null;
  const all = [...t.matchAll(/(?:^|[^\d])((?:19[5-9]|20[0-4])\d)(?!\d)/g)].map(m => +m[1]).filter(y => y <= new Date().getFullYear() + 1);
  return all.length ? all[all.length - 1] : null;
};
window.vinNum = s => { if (s == null) return null; if (typeof s === 'number') return s; if (/^\s*-?\d+(\.\d{1,2}|\.\d{4,})?\s*$/.test(String(s))) return parseFloat(s); const m = String(s).replace(/\s/g, '').match(/-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:[.,]\d+)?/); /* "1319,40" må ikke blive 131 */ if (!m) return null; let x = m[0]; if (/,\d+$/.test(x)) x = x.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}$/.test(x) && !/\.\d{1,2}$/.test(x)) x = x.replace(/\./g, ''); return parseFloat(x); };
window.vinText = (html, max = 600) => { if (!html) return null; const d = document.createElement('div'); d.innerHTML = String(html); const t = d.textContent.replace(/\s+/g, ' ').trim(); return t ? t.slice(0, max) : null; };
// Ikke-vin: spiritus, øl, tilbehør, gaver med glas osv. (assemble.mjs filtrerer igen)
window.VIN_NOT = /\b(whisky|whiskey|gin|vodka|rom|rum|cognac|armagnac|calvados|grappa|likør|likoer|tequila|mezcal|brandy|snaps|akvavit|øl|oel|beer|cider|glas|glass|karaffel|proptrækker|oplukker|vinkøleskab|gavekort|smagekasse|smagning|arrangement|event|billet|kursus|bog|chokolade|kaffe|te |olivenolie|eddike|vinholder|vinreol|kasse med|blandet kasse|mix kasse|julekalender|kalender)\b/i;
window.vinAdd = function (rec) {
  const V = window.__vin;
  if (!rec || !rec.n || rec.p == null || !(rec.p > 0)) return false;
  const key = rec.i || rec.u; if (V.seen.has(key)) return false; V.seen.add(key);
  for (const k of Object.keys(rec)) if (rec[k] == null || rec[k] === '' || (Array.isArray(rec[k]) && !rec[k].length)) delete rec[k];
  if (rec.i && /^\d{12,}$/.test(String(rec.i))) rec.i = '~' + BigInt(rec.i).toString(36); // lange tal sløres ellers
  rec.n = String(rec.n).replace(/\s+/g, ' ').trim();
  V.lines.push(JSON.stringify(rec)); V.n = V.lines.length; return true;
};
// Produktbillede (fra 16/12): adressen på butikkens eget billede, så vinsiden kan vise det (billedet hentes fra butikken, kopieres ikke).
// vinImgOf(obj): første billedadresse i et dataobjekt (Shopify images[0].src, WooCommerce images[0].thumbnail, felter med image/img/picture …).
// vinImgEl(el): første rigtige billede i et produktkort (src, data-src, srcset; ikke logoer, ikoner, pladsholdere eller data:-billeder).
// "logo"/"icon" kun som selvstændigt ord (Salling: "t_DigitalAiLogo" er en billedtransformation, ikke et logo)
window.VIN_IMG_BAD = /(amasty|option_images|default-?bottle|defaultbottle|smagsnoter|adwards|awards?\/|decanter|medal|medalje|point-?badge|(?<![a-z])logo(?![a-z])|(?<![a-z])icons?(?![a-z])|sprite|placeholder|no[-_]?image|noimage|missing|blank|spacer|badge|flag|stars?|rating|medal|trustpilot|payment|cardlogo|eu_organic|organic_logo|loader|\.svg(\?|$)|\.gif(\?|$))/i;
window.vinImgAbs = u => { if (!u) return null; u = String(u).trim().split(/\s+/)[0]; if (!u || /^data:/i.test(u)) return null; if (u.startsWith('//')) u = 'https:' + u; try { u = new URL(u, location.href).href; } catch (e) { return null; } return VIN_IMG_BAD.test(u) ? null : u; };
window.vinImgOf = function (o, depth = 0) {
  if (!o || depth > 4) return null;
  if (typeof o === 'string') return /^(https?:)?\/\/|^\//.test(o) && /\.(jpe?g|png|webp|avif)(\?|$)|\/images?\/|\/image\b|cdn\.shopify|\/media\//i.test(o) ? vinImgAbs(o) : null;
  if (Array.isArray(o)) { for (const x of o.slice(0, 4)) { const r = vinImgOf(x, depth + 1); if (r) return r; } return null; }
  if (typeof o !== 'object') return null;
  for (const k of ['thumbnail', 'featured_image', 'image', 'images', 'imageUrl', 'image_url', 'img', 'picture', 'primaryImage', 'media', 'src', 'source', 'url', 'BaseUrl', 'baseUrl', 'Url']) if (k in o) { const r = vinImgOf(o[k], depth + 1); if (r) return r; }
  for (const [k, v] of Object.entries(o)) if (/image|img|picture|photo|thumb|media/i.test(k)) { const r = vinImgOf(v, depth + 1); if (r) return r; }
  return null;
};
window.vinImgEl = function (el) {
  if (!el) return null;
  // produktbilledet først (klasse med product+image), derefter alle andre billeder i kortet
  const all = [...el.querySelectorAll('img, source')]; const pri = all.filter(e => /product[-_ ]?(list[-_ ]?item[-_ ]?)?image|product__image|productimage|product-img|wine-image/i.test((e.className || '') + ' ' + ((e.parentElement || {}).className || '')));
  for (const im of [...pri, ...all.filter(e => !pri.includes(e))]) {
    // srcset: "url 286w, url 373w" – del ved komma + mellemrum (Salling/Cloudinary-adresser indeholder selv kommaer)
    const last = v => (v || '').split(/,\s+/).filter(Boolean).pop();
    const c = [im.getAttribute('data-src'), im.getAttribute('data-lazy-src'), im.getAttribute('data-original'), im.getAttribute('src'), last(im.getAttribute('data-srcset')), last(im.getAttribute('srcset'))];
    for (const x of c) { const u = vinImgAbs(x); if (u) return u; }
  }
  return null;
};
window.vinLog = m => { (window.__vin.log = window.__vin.log || []).push(m); };
// Start: window.vinRun skal være defineret af butikkens scraper.
window.vinStart = function (shop) {
  window.__vin = { status: 'kører', shop, n: 0, lines: [], seen: new Set(), log: [], started: new Date().toISOString() };
  vinBase(shop).then(() => window.vinRun()).then(() => window.vinAfter ? window.vinAfter() : null).then(() => vinDelta()).then(() => { window.__vin.status = 'færdig'; }).catch(e => { window.__vin.status = 'FEJL ' + e; console.error(e); });
  return 'startet ' + shop;
};
// ---------- delta ("spar tokens") ----------
// Grundlaget er sidste push af raw/<butik>.jsonl på Pages. Kan det hentes (ikke på sider, hvis CSP blokerer github.io), sendes kun
// ændringer ud: nye varer som hele linjer, ændrede varer som {_d:1, i, <ændrede felter>, _x:[fjernede felter]}, uændrede som
// {_rest:antal uændrede, _gone:antal udgåede} + {_gone:[nøgler]} (før 11/12: {_same:[nøgler]}, som assemble stadig læser) og først {_base:{n, d}}, som assemble tjekker mod sin egen raw-fil. window.VIN_FULL = 1 giver altid hele kørslen.
// vinMergeRec skal svare til fletningen i scrape/assemble.mjs (afsnit 1).
window.vinBase = async function (shop) {
  const V = window.__vin; if (window.VIN_FULL) return;
  try {
    const r = await fetch('https://vinish.dk/raw/' + shop + '.jsonl?v=' + Date.now()); if (!r.ok) throw new Error('HTTP ' + r.status);
    const rows = (await r.text()).split('\n').filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l));
    V.base = new Map(rows.map(x => [x.i || x.u, x]));
    V.baseInfo = { n: rows.length, d: rows.reduce((a, x) => x.d > a ? x.d : a, '') };
    window.VIN_KNOWN = [...new Set([...(window.VIN_KNOWN || []), ...rows.filter(x => x.dt && x.i).map(x => x.i)])];
    vinLog('grundlag: ' + rows.length + ' varer fra ' + V.baseInfo.d);
  } catch (e) { vinLog('intet grundlag (' + String(e).slice(0, 60) + ') – hele kørslen sendes'); }
};
// felter fra produktsiden, som listen kun har i kortere form (Philipson: primærdruen i listen, alle druer med % på produktsiden)
window.VIN_STICKY = ['n', 'b', 'gtin', 'tn', 'g', 'sc', 'scv', 'dwc', 'st', 'ar', 'f', 'fad', 'cl', 'rs'];
// + butiksspecifikke felter (VIN_STICKY_EXTRA, sat af scraperen; samme liste som STICKY_EXTRA i assemble.mjs), fx H.J. Hansens type/land/region, som listen kun kender som URL-slugs
window.vinMergeRec = function (o, r) {
  const x = Object.assign({}, o || {}, r); delete x.d;
  const newVint = o && r.y && o.y && r.y !== o.y; // butikken har skiftet årgang på samme vare: den gamle årgangs anmeldelser/vindue gælder ikke
  if (newVint) { for (const k of ['sc', 'scv', 'dwc', 'dw', 'dt']) if (!(k in r)) delete x[k]; }
  else if (o && o.dt && !r.dt) { for (const k of VIN_STICKY.concat(window.VIN_STICKY_EXTRA || [])) if (k in o) x[k] = o[k]; x.dt = 1; } // produktsidens detaljer vinder over listens kortere udgave
  for (const k of ['p', 'pn', 'te', 't', 's', 'q', 'of']) if (!(k in r)) delete x[k];
  if (o && o.t && r.t && o.t.length > r.t.length && r.t.length === 1 && JSON.stringify(o.t[o.t.length - 1]) === JSON.stringify(r.t[0])) x.t = o.t;
  return x;
};
window.vinDelta = function () {
  const V = window.__vin; if (!V.base || window.VIN_FULL || V.lines.length < 5) return;
  const out = [JSON.stringify({ _base: V.baseInfo })], same = []; let nNew = 0, nCh = 0;
  for (const l of V.lines) {
    const r = JSON.parse(l), key = r.i || r.u, o = V.base.get(key);
    if (!o) { out.push(l); nNew++; continue; }
    const x = vinMergeRec(o, r), d = { _d: 1 }; if (r.i) d.i = r.i; else d.u = r.u; const gone = [];
    for (const k of new Set([...Object.keys(x), ...Object.keys(o)])) { if (k === 'd') continue; if (!(k in x)) gone.push(k); else if (JSON.stringify(x[k]) !== JSON.stringify(o[k])) d[k] = x[k]; }
    if (gone.length) d._x = gone;
    if (Object.keys(d).length > 2) { out.push(JSON.stringify(d)); nCh++; } else same.push(key);
  }
  // Uændrede varer sendes ikke som nøgler (Supervins URL-nøgler fyldte 250 kB): kun antallet + de udgåede varer; assemble regner resten ud
  // fra grundlaget, som det allerede har tjekket er det samme (antal + dato).
  const seen = new Set(V.lines.map(l => { const r = JSON.parse(l); return r.i || r.u; })), gone = [...V.base.keys()].filter(k => !seen.has(k));
  out.push(JSON.stringify({ _rest: same.length, _gone: gone.length }));
  for (let k = 0; k < gone.length; k += 400) out.push(JSON.stringify({ _gone: gone.slice(k, k + 400) }));
  V.full = V.lines; V.lines = out; V.n = V.full.length;
  vinLog('delta: ' + nNew + ' nye, ' + nCh + ' ændrede, ' + same.length + ' uændrede, ' + gone.length + ' udgået (' + Math.round(out.join('\n').length / 1000) + ' af ' + Math.round(V.full.join('\n').length / 1000) + ' kB)');
};
// Status (kort) – til at følge med under kørslen.
window.vinStatus = () => { const V = window.__vin; return V ? `${V.shop}: ${V.status}, ${V.n} varer${V.prog ? ', ' + V.prog : ''}${V.log.length ? ' | ' + V.log.slice(-3).join(' | ') : ''}` : 'ikke startet'; };
// Resultat i bidder på højst 180.000 tegn, polstret til 200.000, så værktøjssvaret gemmes som fil (VINISHDATA-tricket fra Flaskers
// FLASKERDATA). Enhedsbroen afkorter svar over ca. 258.000 tegn – derfor ikke Flaskers 330.000.
window.vinChunk = function (i, size = 180000) {
  const V = window.__vin; const chunks = []; let cur = [], len = 0;
  for (const l of V.lines) { if (len + l.length > size && cur.length) { chunks.push(cur); cur = []; len = 0; } cur.push(l); len += l.length + 1; }
  if (cur.length) chunks.push(cur);
  const c = chunks[i] || [];
  const body = c.join('\n'); return `VINISHDATA_${V.shop}_${i + 1}_af_${chunks.length}\n` + body + '\nVINISHDATA_END\n' + 'x'.repeat(Math.max(0, 200000 - body.length));
};
// Kør fn over items med n samtidige "arbejdere" (hver holder VIN_PAUSE mellem sine forespørgsler via vinFetch).
window.vinPool = async function (items, n, fn, label) {
  const V = window.__vin; let next = 0, done = 0;
  const worker = async () => { while (next < items.length) { const i = next++; try { await fn(items[i], i); } catch (e) { vinLog('fejl ' + (label || '') + ' ' + i + ': ' + String(e).slice(0, 80)); } done++; if (V) V.prog = (label || 'varer') + ' ' + done + '/' + items.length; } };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
};
// Sætning om drikkevindue/lagring i en beskrivelse (tolkes af parseWindow i assemble). Kræver et årstal eller "N år".
window.vinWindowText = function (txt) {
  if (!txt) return null;
  for (const s of String(txt).replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/)) {
    if (/(drikkevindue|drikkeklar|drikkes (nu|fra|frem|allerede|over)|kan (med fordel )?(drikkes|gemmes|lagres)|lagringspotentiale|gemmes i|lagres i|holde sig|best from|drink (now|from|\d)|drinking window|fra (19|20)\d\d (til|-))/i.test(s) && /((19|20)\d\d|\d+\s*(år|years))/i.test(s)) return s.slice(0, 220);
  }
  return null;
};
// Kritikerens drikkevindue i et citat: "Best from 2026 through 2042", "Drink 2025-2035", "Drink now through 2030", "Drinking window 2024 – 2040".
window.vinCriticWindow = function (q) {
  const t = String(q || '');
  let m = t.match(/best (?:from|after) ((?:19|20)\d\d)\s*(?:through|to|until|-|–)\s*((?:19|20)\d\d)/i) || t.match(/drink(?:ing window)?:?\s*((?:19|20)\d\d)\s*(?:-|–|to|through)\s*((?:19|20)\d\d)/i) || t.match(/drink (?:it )?(?:from|between) ((?:19|20)\d\d)\s*(?:-|–|to|through|and)\s*((?:19|20)\d\d)/i);
  if (m) return [+m[1], +m[2]];
  m = t.match(/drink(?:ing)? now\s*(?:-|–|to|through|until)\s*((?:19|20)\d\d)/i) || t.match(/best now\s*(?:-|–|to|through)\s*((?:19|20)\d\d)/i);
  if (m) return [0, +m[1]]; // 0 = "nu" (sættes til kørselsåret i assemble)
  m = t.match(/best (?:after|from) ((?:19|20)\d\d)/i); if (m) return [+m[1], null];
  return null;
};
// Opdagelse: vis rå data for at tilpasse en scraper (fx de felter, et JSON-endpoint returnerer).
window.vinPeek = async (u, n = 3000) => { const t = await (await fetch(u)).text(); return t.slice(0, n); };
// Specifikationer fra en produktside: par af etiket → værdi fra tabeller, definitionslister og "Etiket: værdi"-linjer.
window.vinSpecs = function (doc) {
  const out = {}; const put = (k, v) => { k = String(k || '').replace(/\s+/g, ' ').replace(/[:：]\s*$/, '').trim(); v = String(v || '').replace(/\s+/g, ' ').trim(); if (k && v && k.length < 40 && v.length < 400 && !out[k]) out[k] = v; };
  doc.querySelectorAll('tr').forEach(tr => { const c = tr.querySelectorAll('th,td'); if (c.length === 2) put(c[0].textContent, c[1].textContent); });
  doc.querySelectorAll('dt').forEach(dt => { const dd = dt.nextElementSibling; if (dd && dd.tagName === 'DD') put(dt.textContent, dd.textContent); });
  doc.querySelectorAll('li, p, div').forEach(e => { if (e.children.length > 3) return; const t = e.textContent.replace(/\s+/g, ' ').trim(); const m = t.match(/^([A-Za-zÆØÅæøåé /-]{3,30}):\s*(.{1,200})$/); if (m) put(m[1], m[2]); });
  // to søskende-elementer: <span class=label>Land</span><span>Frankrig</span>
  doc.querySelectorAll('[class*="label"],[class*="Label"],[class*="name"],[class*="title"]').forEach(e => { const n = e.nextElementSibling; if (n && e.children.length === 0 && n.children.length < 3 && e.textContent.trim().length < 30) put(e.textContent, n.textContent); });
  return out;
};
// schema.org Product fra JSON-LD
window.vinLD = function (doc) {
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) { try { const j = JSON.parse(s.textContent); for (const x of [].concat(j['@graph'] || j)) if (x && /Product/.test(x['@type'])) return x; } catch (e) { } }
  return null;
};
// Etiketter/attributkoder → rå felter. Virker både på danske etiketter fra produktsider og engelske attributkoder fra JSON.
window.VIN_MAP = [
  ['co', /^(land|country|oprindelsesland|country_of_origin|herkomst)$/i],
  ['r', /^(region|område|omraade|distrikt|district|appellation|underregion|subregion|sub_region|wine_region|vinregion|appelation|klassifikation|classification)$/i],
  ['g', /^(drue|druer|druesort|druesorter|grape|grapes|grape_variety|grape_varieties|druetype|druesammensætning|variety|varietal)$/i],
  ['y', /^(årgang|aargang|vintage|year)$/i],
  ['b', /^(producent|producer|vinhus|vingård|vingaard|winery|chateau|château|domaine|brand|mærke|maerke|manufacturer)$/i],
  ['z', /^(flaskestørrelse|flaskestoerrelse|størrelse|stoerrelse|indhold|volumen|volume|bottle_size|bottlesize|size|nettoindhold)$/i],
  ['a', /^(alkohol|alkoholprocent|alcohol|alc|abv|alkohol %|alkoholindhold)$/i],
  ['c', /^(type|vintype|farve|wine_type|winetype|kategori|category|vinkategori|color|colour)$/i],
  ['f', /^(passer til|serveres til|mad|food|food_pairing|foodpairing|serveringsforslag|velegnet til|anbefales til)$/i],
  ['dw', /^(drikkevindue|lagring|lagringspotentiale|holdbarhed|drikkeklar|drink window|drinking window|kan lagres|lagringsevne|drikkes)$/i],
  ['sr', /^(anmeldelser|point|score|scores|rating|ratings|anmeldelse|reviews|kritikere|presse)$/i],
  ['tn', /^(smagsnote|smagsnoter|beskrivelse|description|tasting notes|tasting_note|smag)$/i],
  ['o', /^(økologi|økologisk|oekologisk|organic|certificering|bæredygtighed)$/i],
];
window.vinMapFields = function (obj, rec = {}) {
  for (const [k, v0] of Object.entries(obj || {})) {
    const v = Array.isArray(v0) ? v0.join(', ') : (v0 && typeof v0 === 'object') ? (v0.value ?? v0.label ?? v0.name ?? '') : v0;
    if (v == null || v === '') continue;
    const hit = VIN_MAP.find(([, re]) => re.test(String(k).trim()));
    if (!hit) continue; const f = hit[0];
    if (f === 'g') rec.g = rec.g || String(v).split(/\s*(?:,|\/|&| og |\+|;)\s*/).filter(Boolean);
    else if (f === 'y') rec.y = rec.y || vinYear(v);
    else if (f === 'z') rec.z = rec.z || vinSize(String(v).match(/\d/) && !/[a-z]/i.test(String(v)) ? v + ' cl' : v);
    else if (f === 'a') rec.a = rec.a || vinNum(v);
    else if (f === 'sr') rec.sr = (rec.sr || []).concat(String(v).slice(0, 400));
    else if (f === 'o') { if (/øko|oeko|organic|bio/i.test(v)) rec.o = [...new Set([...(rec.o || []), 'oko'])]; }
    else if (f === 'tn') rec.tn = rec.tn || vinText(v);
    else if (!rec[f]) rec[f] = String(v).slice(0, 300);
  }
  return rec;
};
// Tekst før et afsnit om andre årgange ("Anmeldt i tidligere årgange", "Tidligere årgange", "Previous vintages") – point derefter gælder ikke denne vin.
window.vinThisVintage = t => String(t || '').split(/anmeldt i tidligere årgang|tidligere årgang|forrige årgang|previous vintage|other vintages/i)[0];
// Kritikerscorer i fri tekst: "James Suckling 94 point", "Wine Spectator: 92", "94 p. Robert Parker", "17/20 Jancis Robinson".
window.vinScoreText = function (txt) {
  if (!txt) return [];
  const t = String(txt).replace(/\s+/g, ' ');
  const out = [];
  const re = /([A-ZÆØÅ][A-Za-zÆØÅæøåéü&.'´ -]{1,40}?)\s*[:\-–(]?\s*(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*(100|20))?\s*(?:p\b|point|pts|pt\b|points)?/g;
  let m; while ((m = re.exec(t))) { const v = parseFloat(m[2].replace(',', '.')); const of = m[3] ? +m[3] : (v <= 20 ? 20 : 100); if ((of === 100 && v >= 80 && v <= 100) || (of === 20 && v >= 12 && v <= 20)) out.push([m[1].trim(), v, of]); }
  const re2 = /(\d{2,3})\s*(?:\/\s*100)?\s*(?:point|p\.|pts)\s*(?:fra|by|af|-|–)?\s*([A-ZÆØÅ][A-Za-zÆØÅæøåé&.' -]{2,40})/g;
  while ((m = re2.exec(t))) { const v = +m[1]; if (v >= 80 && v <= 100) out.push([m[2].trim(), v, 100]); }
  return out;
};

// ---------- detaljepas: rettelser til eksisterende varer ----------
// Henter butikkens nuværende katalog fra Vinish (raw/<butik>.jsonl på Pages), kører butikkens detaljefunktion (produktsiden) for
// varer på lager uden detaljer (dt) og lægger rettelser ud som {_patch: 1, i, …felter}. assemble.mjs fletter dem ind uden at røre priserne.
window.VIN_PATCH_KEYS = ['im', 'b', 'b2', 'g', 'r', 'co', 'y', 'a', 'c', 'dw', 'dwc', 'sc', 'scv', 'f', 'ar', 'st', 'fad', 'cl', 'rs', 'tn', 'gtin', 'ep', 'z', 'o', 'sw', 'gs'];
window.vinPatchRun = function (shop, detail, opt = {}) {
  window.__vin = { status: 'kører', shop, n: 0, lines: [], seen: new Set(), log: [], started: new Date().toISOString() };
  const V = window.__vin;
  (async () => {
    let rows = opt.rows;
    if (!rows) { const txt = await (await fetch('https://vinish.dk/raw/' + shop + '.jsonl?v=' + Date.now())).text(); rows = txt.split('\n').filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l)); }
    const todo = rows.filter(opt.filter || (r => r.s && !r.dt));
    vinLog('detaljer for ' + todo.length + ' af ' + rows.length + ' varer');
    await vinPool(todo, opt.n || 2, async r => {
      const d = await detail(Object.assign({}, r)); if (!d) return;
      const out = { _patch: 1, i: r.i, u: r.u };
      for (const k of VIN_PATCH_KEYS) if (d[k] != null && d[k] !== '' && !(Array.isArray(d[k]) && !d[k].length)) out[k] = d[k];
      out.dt = 1; V.lines.push(JSON.stringify(out)); V.n = V.lines.length;
    }, 'detaljer');
  })().then(() => { V.status = 'færdig'; }).catch(e => { V.status = 'FEJL ' + e; });
  return 'startet detaljer ' + shop;
};

// "Top 100 Champagnes 2023", "Wine Spectator Top 100": en plads på en liste, ikke point. Bruges af alle scrapere, der læser pointtekst.
const VIN_SCORE_LIST = /(?<!vin[- ]?)\btop\s*-?\s*\d{1,3}\b|\btop\s+(?:list|liste)|\branking\b|\bbedste\s+\d+|\bnr\.?\s*\d+\s+(?:på|on|in)\b/i;

// Fælles Shopify-katalog (/products.json, 250 pr. side) for butikker uden egne felter ud over product_type, vendor, tags og varianter.
// o.type(p) → vintype eller null (springes over); o.rec(p, v, rec) kan rette posten; varianter med "N kasse(r)" bliver mængdetrin (6 pr. kasse).
window.vinShopify = async function (o) {
  const V = window.__vin; const all = [];
  for (let pg = 1; pg <= 40; pg++) {
    let j; try { j = await vinJSON('/products.json?limit=250&page=' + pg); } catch (e) { vinLog('side ' + pg + ' fejlede'); break; }
    const ps = j.products || []; all.push(...ps); V.prog = 'side ' + pg + ' (' + all.length + ')'; if (ps.length < 250) break;
  }
  vinLog('katalog: ' + all.length);
  const BAD = /smagekasse|gavekort|gaveæske|gavekasse|gavekurv|vingave|julekalender|adventskalender|abonnement|kasse med|\bglas\b|smagning|billet|ticket|alkoholfri/i;
  for (const p of all) {
    const type = o.type(p); if (!type) continue;
    if (BAD.test(p.title + ' ' + (p.product_type || '')) || (p.tags || []).some(t => /^(hidden|smagekasse)$/i.test(t))) continue;
    const vs = p.variants || []; const kasse = v => { const m = String(v.title || '').match(/(\d+)\s*kass/i); return m ? +m[1] * 6 : null; };
    const singles = vs.filter(v => !kasse(v)); const base = singles[0] || vs[0]; if (!base || !(+base.price > 0)) continue;
    const price = +base.price; let nm = vinText(p.title, 200);
    const rec = { im: p.images && p.images[0] ? p.images[0].src : null, i: base.sku ? String(base.sku) : '~' + BigInt(base.id).toString(36), n: nm, b: null, p: price,
      pn: +base.compare_at_price > price + 0.01 ? +base.compare_at_price : null, s: vs.some(v => v.available) ? 1 : 0, u: location.origin + '/products/' + p.handle,
      c: type, y: vinYear(nm), z: vinSize(nm) || 75, tn: vinText((p.body_html || '').replace(/<[^>]+>/g, ' '), 600), cat: (p.tags || []).filter(t => !/^(r[cps]_|no-|auto-|rebuy|smart-|deferred|keep-|price-|bot$|sq_|sm_|duo_|se_product|\d+\s*-\s*\d+$|\d+%$)/i.test(t) && !/^[\p{Emoji}\s]+$/u.test(t)).join(', ') || null };
    const tiers = vs.map(v => [kasse(v), +v.price]).filter(([q, pr]) => q && q <= 12 && pr > 0).map(([q, pr]) => [q, Math.round(pr / q * 100) / 100]).filter(([, pr]) => pr < price - 0.01);
    if (tiers.length) rec.t = tiers;
    const desc = vinText((p.body_html || '').replace(/<[^>]+>/g, ' '), 6000) || '';
    const w = vinWindowText(desc); if (w) rec.dw = w;
    if ((p.tags || []).some(t => /økolog|organic/i.test(t)) || /økolog|organic/i.test(nm)) rec.o = ['oko'];
    if (o.rec) o.rec(p, base, rec, desc);
    if (rec) vinAdd(rec);
  }
};

// Vinoble – køres på https://vinoble.dk. WooCommerce' offentlige butiks-API (/wp-json/wc/store/v1/products, 100 pr. side), som
// butikkens egne blokke bruger. Priser i øre (currency_minor_unit). Navne er "CUVÉE, Producent" (fx "MEURSAULT LES GENEVRIERES ØKO,
// Domaine Remi Jobard"). Attributter: Størrelse (cl), Lande, Distrikt, Produktgruppe (type), Drue sort, Anbefales til, evt. Årgang.
window.vinRun = async function () {
  const V = window.__vin; let pages = 1; const all = [];
  for (let p = 1; p <= pages && p <= 100; p++) {
    let r, j; try { r = await vinFetch('/wp-json/wc/store/v1/products?per_page=100&page=' + p); j = await r.json(); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    pages = +r.headers.get('x-wp-totalpages') || pages; V.prog = 'side ' + p + '/' + pages;
    all.push(...j);
  }
  vinLog('katalog: ' + all.length);
  const keys = {};
  for (const p of all) {
    const at = {}; for (const a of p.attributes || []) { at[a.name] = (a.terms || []).map(t => t.name).join(', '); keys[a.name] = 1; }
    const group = at['Produktgruppe'] || (p.categories || []).map(c => c.name).join(' ');
    if (/spiritus|whisky|gin|rom|cognac|likør|øl|vand|olie|eddike|delikatesse|glas|gave|smagning|kursus|smagekasse|tilbehør|chokolade/i.test(group + ' ' + (at['Produktkategori'] || ''))) continue;
    const mu = 10 ** ((p.prices && p.prices.currency_minor_unit) ?? 2);
    const price = +p.prices.price / mu, reg = +p.prices.regular_price / mu;
    if (!(price > 0)) continue;
    const nm = vinText(p.name, 200);
    const ci = nm.lastIndexOf(',');
    const rec = { im: vinImgOf(p.images), i: String(p.id), n: nm, b: ci > 0 ? nm.slice(ci + 1).trim() : null, p: price, pn: reg > price + 0.01 ? reg : null, s: p.is_in_stock ? 1 : 0,
      q: (p.stock_availability && +((p.stock_availability.text || '').match(/\d+/) || [])[0]) || null, u: p.permalink,
      c: at['Produktgruppe'] || null, co: at['Lande'] || at['Land'] || null, r: [at['Region'], at['Distrikt']].filter(Boolean).join(' > ') || null,
      g: at['Drue sort'] ? at['Drue sort'].split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean) : null, f: at['Anbefales til'] ? at['Anbefales til'].replace(/\//g, ', ') : null,
      y: vinYear(at['Årgang'] || '') || vinYear(nm), z: vinSize(at['Størrelse'] ? at['Størrelse'] + ' cl' : nm) || vinSize(nm),
      tn: vinText(p.short_description || p.description, 600), cat: (p.categories || []).map(c => c.name).join(' > ') || null };
    if (/øko|organic/i.test(nm)) rec.o = ['oko'];
    const w = vinWindowText(vinText(p.description, 5000)); if (w) rec.dw = w;
    const sc = vinScoreText(vinThisVintage(vinText(p.description, 8000))); if (sc.length) rec.sc = sc; rec.scv = 1;
    vinAdd(rec);
  }
  vinLog('attributter: ' + Object.keys(keys).join(','));
};
// Årgangen står kun på produktsiden ("Årgang 2023" i varefakta) – ikke i butikkens JSON. Hentes for nye varer på lager.
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinVinobleDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinVinobleDetail = async function (r) {
  const d = await vinDoc(r.u); const t = (d.body.textContent || '').replace(/\s+/g, ' ');
  const y = t.match(/Årgang\s*((?:19|20)\d\d)\b/); if (y) r.y = +y[1];
  const k = t.match(/Kolli\s*(?:á|a|à)\s*(\d+)\s*stk/i); if (k && /kun hele kolli|sælges i kolli|pr\.? kolli/i.test(t)) r.mk = +k[1];
  r.dt = 1; return r;
};
vinStart('vinoble');
