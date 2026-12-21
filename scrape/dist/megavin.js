// Genereret af scrape/build.py – ret i scrape/common.js og scrape/megavin.js
window.VIN_TERMS = ["Cabernet Sauvignon", "Cabernet", "Merlot", "Merlot Noir", "Cabernet Franc", "Bouchet", "Breton", "Petit Verdot", "Malbec", "Auxerrois", "Carmenère", "Grande Vidure", "Pinot Noir", "Spätburgunder", "Pinot Nero", "Blauburgunder", "Gamay", "Gamay Noir", "Syrah", "Shiraz", "Grenache", "Garnacha", "Cannonau", "Garnatxa", "Mourvèdre", "Monastrell", "Mataro", "Carignan", "Cariñena", "Mazuelo", "Carignano", "Cinsault", "Cinsaut", "Tempranillo", "Tinta Roriz", "Aragonez", "Tinto Fino", "Sangiovese", "Brunello", "Prugnolo Gentile", "Morellino", "Nebbiolo", "Spanna", "Chiavennasca", "Barbera", "Dolcetto", "Montepulciano", "Primitivo", "Zinfandel", "Crljenak Kaštelanski", "Tribidrag", "Nero d'Avola", "Calabrese", "Aglianico", "Corvina", "Corvina Veronese", "Lagrein", "Negroamaro", "Touriga Nacional", "Baga", "Pinotage", "Zweigelt", "Rotburger", "Blaufränkisch", "Lemberger", "Kékfrankos", "Saperavi", "Tannat", "Harriague", "Mencía", "Jaen", "Bobal", "Nerello Mascalese", "Grignolino", "Frappato", "Schiava", "Vernatsch", "Trollinger", "Xinomavro", "Agiorgitiko", "St. George", "Pinot Meunier", "Meunier", "Schwarzriesling", "Chardonnay", "Sauvignon Blanc", "Fumé Blanc", "Muskat-Silvaner", "Riesling", "Rheinriesling", "Weißer Riesling", "Chenin Blanc", "Steen", "Pineau de la Loire", "Sémillon", "Semillon", "Viognier", "Gewürztraminer", "Traminer Aromatico", "Roter Traminer", "Pinot Gris", "Pinot Grigio", "Grauburgunder", "Ruländer", "Pinot Blanc", "Weißburgunder", "Pinot Bianco", "Grüner Veltliner", "Grüner", "Weißgipfler", "Albariño", "Alvarinho", "Verdejo", "Godello", "Gouveio", "Viura", "Macabeo", "Macabeu", "Xarel·lo", "Xarello", "Pansa Blanca", "Parellada", "Muscat", "Moscato", "Moscatel", "Muskateller", "Furmint", "Trebbiano", "Ugni Blanc", "Trebbiano Toscano", "Vermentino", "Rolle", "Pigato", "Garganega", "Fiano", "Greco", "Greco Bianco", "Cortese", "Arneis", "Glera", "Prosecco", "Assyrtiko", "Torrontés", "Melon de Bourgogne", "Muscadet", "Melon", "Aligoté", "Marsanne", "Roussanne", "Müller-Thurgau", "Rivaner", "Silvaner", "Sylvaner", "Scheurebe", "Palomino", "Listán", "Palomino Fino", "Pedro Ximénez", "Picpoul", "Piquepoul Blanc", "Colombard", "Petit Manseng", "Savagnin", "Traminer", "Encruzado", "Loureiro", "Gros Manseng", "Moschofilero", "Rkatsiteli", "Tinta Negra", "Tinta Negra Mole", "Negramoll", "Molar", "Boal", "Bual", "Malvasia Fina", "Sercial", "Esgana Cão", "Verdelho", "Verdelho Branco", "Malvasia", "Malmsey", "Malvazija", "Malvasía", "Fetească Neagră", "Feteasca Neagra", "Fetească Albă", "Feteasca Alba", "Leányka", "Fetească Regală", "Feteasca Regala", "Királyleányka", "Friulano", "Tocai Friulano", "Sauvignonasse", "Sauvignon Vert", "Băbească Neagră", "Babeasca Neagra", "Rară Neagră", "Rara Neagra", "Solaris", "Rondo", "Regent", "Cabernet Cortis", "Cabernet Cortiz", "Cabernet Cantor", "Léon Millot", "Leon Millot", "Johanniter", "Johanitter", "Souvignier Gris", "Souvignier", "Muscaris", "Hibernal", "Merzling", "Phoenix", "Phönix", "Bordeaux", "Médoc", "Pauillac", "Margaux", "Saint-Julien", "Saint-Estèphe", "Pessac-Léognan", "Saint-Émilion", "Pomerol", "Sauternes", "Bourgogne", "Chablis", "Côte de Nuits", "Côte de Beaune", "Côte Chalonnaise", "Mâconnais", "Beaujolais", "Champagne", "Alsace", "Loire", "Sancerre & Pouilly-Fumé", "Vouvray & Montlouis", "Chinon & Bourgueil", "Nordrhône", "Sydrhône", "Languedoc-Roussillon", "Provence", "Sydvestfrankrig", "Jura", "Savoie", "Piemonte", "Barolo", "Barbaresco", "Toscana", "Chianti", "Montalcino", "Veneto", "Trentino-Alto Adige", "Friuli", "Abruzzo", "Puglia", "Campania", "Sicilien", "Etna", "Sardinien", "Lombardiet", "Marche", "Rioja", "Ribera del Duero", "Toro", "Rueda", "Rías Baixas", "Bierzo & Ribeira Sacra", "Priorat", "Penedès & Cava", "Andalusien", "Jerez (Sherry)", "La Mancha & Murcia", "Valencia", "Navarra & Aragón", "Douro", "Vinho Verde", "Dão", "Bairrada", "Alentejo", "Mosel", "Rheingau", "Pfalz", "Rheinhessen", "Nahe", "Baden & Franken", "Niederösterreich", "Wachau", "Kamptal & Kremstal", "Burgenland", "Tokaj", "Grækenland", "Georgien", "Napa Valley", "Sonoma", "Californien", "Oregon", "Washington", "Mendoza", "Salta", "Chiles centraldal", "Chiles kystdale", "South Australia", "Barossa", "McLaren Vale", "Coonawarra & Clare", "Margaret River", "Victoria & Tasmanien", "Hunter Valley", "Marlborough", "Central Otago", "Hawke's Bay", "Stellenbosch", "Swartland", "Sydafrikas sydkyst", "England", "Danmark", "Libanon", "Israel", "Schweiz", "Slovenien & Kroatien", "Uruguay", "Canada", "Rhône", "Catalonien", "Madeira", "Ahr", "Emilia-Romagna", "Umbrien", "Montilla-Moriles", "Aragonien", "Sierra de Gredos", "Mallorca", "De Kanariske Øer", "Patagonien", "Thermenregion", "Adelaide Hills", "Steiermark", "Beira Interior", "Nelson", "Canterbury og Waipara", "New York og Finger Lakes", "Robertson og Breede River", "Lazio", "Calabria", "Wien", "Saale-Unstrut", "Castilla y León", "Frankrig", "Italien", "Spanien", "Portugal", "Tyskland", "Østrig", "Ungarn", "USA", "Argentina", "Chile", "Australien", "New Zealand", "Sydafrika", "Storbritannien", "Slovenien", "Kroatien", "Moldova", "Rumænien", "Bulgarien", "Luxembourg", "Mexico", "Brasilien", "Kina", "Japan", "Tyrkiet", "Cypern", "Marokko", "rødvin", "hvidvin", "rosé", "cava", "crémant", "mousserende", "portvin", "sherry", "dessertvin", "orange", "naturvin", "økologisk", "magnum", "halvflaske", "bag in box", "château", "domaine", "bodega", "tenuta", "weingut", "quinta"];
window.VIN_KNOWN = ["5060", "5299", "5290", "4910", "4602", "3510", "4911", "332", "312", "264", "1998", "247", "2891", "843", "4714", "3687", "3765", "2019", "4521", "4916", "4212", "3523", "3506", "1009", "3934", "3635", "4912", "2739", "4811", "560", "3887", "4032", "4902", "1967", "5270", "3180", "1634", "4865", "3008", "4144", "1760", "4355", "269", "2149", "1512", "4682", "3691", "5254", "1027", "4231", "5215", "3688", "3843", "3292", "5139", "4387", "4604", "4414", "3868", "2005", "257", "1633", "1383", "998", "3300", "4225", "3912", "3193", "3764", "3922", "5216", "3363", "965", "4093", "4990", "4862", "1342", "1436", "3323", "3482", "4757", "1087", "3777", "4926", "3657", "3955", "1981", "360", "3699", "1893", "3329", "3471", "2374", "4794", "386", "571", "4305", "5163", "4588", "4597", "1807", "1490", "5212", "2047", "5122", "518", "4380", "460", "1184", "4793", "3179", "5181", "4907", "4906", "384", "1362", "3018", "557", "946", "4637", "3421", "4284", "4787", "4176", "4445", "3603", "3879", "1000", "3458", "336", "3604", "572", "5201", "2853", "4137", "2445", "3295", "2986", "3631", "4308", "2693", "4643", "3570", "4162", "3176", "564", "2873", "5291", "4963", "3138", "3888", "4593", "3745", "3845", "3672", "5269", "1761", "1936", "4752", "2790", "4148", "4576", "546", "4056", "4989", "5108", "3178", "4634", "3083", "4477", "4429", "4557", "4321", "1034", "4633", "4011", "3878", "2709", "253", "1881", "5268", "1508", "3898", "4644", "3655", "2775", "2074", "565", "990", "747", "2549", "991", "3713", "4810", "2438", "2448", "4298", "4668", "4241", "4166", "3192", "989", "4785", "3427", "3388", "4985", "1932", "3397", "4296", "4537", "3272", "4393", "4928", "3650", "5169", "4527", "4302", "4084", "4766", "3245", "3254", "3993", "4923", "3658", "304", "553", "5195", "3484", "309", "4664", "4263", "2613", "1935", "4201", "3416", "3399", "387", "516", "4107", "5203", "5156", "5033", "4420", "2125", "1922", "4280", "841", "4200", "4556", "5157", "4580", "4261", "552", "5125", "3836", "3916", "1742", "594", "2567", "5004", "4713", "328", "2303", "3528", "4356", "4825", "5239", "3636", "734", "2286", "3649", "2672", "4792", "3822", "5146", "3016", "1519", "4788", "5065", "595", "1597", "5174", "2566", "2683", "4791", "3778", "3163", "1568", "4595", "3860", "3995", "4755", "5029", "3849", "5109", "4538", "3361", "5167", "5179", "3369", "4262", "2617", "3768", "4736", "4112", "5200", "3217", "5238", "2740", "4423", "4390", "3430", "4389", "981", "4281", "4872", "3711", "4971", "569", "4161", "4433", "3267", "3664", "4425", "4313", "2815", "5043", "2565", "4875", "2954", "3681", "4826", "3669", "4745", "350", "5120", "4739", "4114", "4183", "3387", "4035", "4717", "4590", "1876", "3213", "4828", "754", "4426", "3276", "4850", "4419", "4055", "5162", "3874", "3894", "4146", "563", "4720", "4427", "4835", "4203", "2256", "5023", "3727", "4600", "4914", "5042", "4573", "3715", "3716", "4195", "4339", "897", "2463", "1930", "5191", "3921", "4820", "4642", "5260", "4422", "4342", "318", "5184", "1201", "4523", "4532", "3246", "4972", "4819", "4852", "697", "4392", "2957", "4169", "4848", "2081", "2910", "4101", "5284", "4459", "3825", "4839", "2030", "4960", "4271", "1894", "3268", "1057", "4786", "3670", "4410", "4709", "5116", "4086", "1502", "4823", "3277", "4421", "2695", "226", "5138", "5208", "4149", "4463", "4204", "3253", "4511", "4486", "5183", "2701", "4167", "5052", "4646", "4525", "4669", "4396", "579", "515", "4337", "4612", "4473", "3984", "2684", "562", "4822", "2911", "3225", "5280", "4385", "4348", "4528", "5137", "5219", "4154", "2533", "3846", "1577", "4436", "5175", "4503", "5000", "4191", "3882", "4007", "5124", "4054", "4738", "4591", "4352", "5253", "4457", "4680", "5003", "2844", "4999", "2753", "578", "1416", "4460", "4572", "576", "1886", "2062", "4133", "4530", "4136", "1994", "4915", "4775", "3526", "4411", "2616", "5147", "3893", "3817", "3331", "5155", "5178", "3356", "2290", "4111", "4829", "1044", "4599", "5141", "5140", "3863", "3086", "3859", "3270", "4432", "4415", "5154", "2708", "4817", "4456", "1927", "5263", "2749", "3814", "4165", "5218", "1979", "4969", "4613", "1984", "3494", "3840", "4178", "4929", "4323", "5035", "3395", "4454", "3702", "5172", "3990", "1518", "5161", "4913", "4412", "4242", "1939", "4053", "3593", "5159", "3394", "5166", "4809", "2951", "4586", "2378", "5198", "5018", "2526", "3385", "3871", "5207", "4188", "4391", "4268", "3983", "4742", "3423", "4186", "4741", "4000", "3974", "2065", "3881", "4927", "4774", "5111", "5024", "4462", "4567", "4996", "3858", "5103", "3398", "3396", "4660", "4816", "2551", "4964", "3116", "4291", "5080", "1610", "3393", "2067", "1985", "2443", "5177", "3373", "4510", "3985", "5235", "4702", "4336", "2232", "5165", "4295", "3786", "4461", "4772", "4598", "3332", "5264", "4585", "4722", "3861", "2086", "4179", "1173", "3625", "4679", "3488", "4197", "4386", "5182", "3507", "3348", "4536", "4710", "4653", "4704", "3572", "4684", "3159", "4685", "2376", "5259", "3774", "3622", "3752", "2767", "3047", "1187", "3257", "2724", "3424", "3256", "1607", "1608", "3679", "5289", "3953", "4758", "1438", "1873", "1710", "458", "4274", "1743", "3867", "3324", "4145", "4512", "469", "4202", "3946", "3824", "3492", "5044", "4596", "431", "5277", "3485", "3562", "5211", "3653", "4351", "4304", "5017", "382", "3621", "2045", "4001", "2882", "3475", "3158", "351", "1864", "1066", "1069", "5110", "3299", "4466", "3876", "5058", "5020", "5057", "4901", "3928", "4554", "3386", "446", "4877", "4553", "4547", "4226", "3821", "3605", "3965", "4413", "4155", "3884", "4691", "4574", "5145", "4920", "4977", "5036", "437", "4779", "3721", "451", "3656", "2194", "4980", "2039", "3630", "999", "3690", "2952", "4726", "3205", "4198", "3722", "1808", "4890", "4641", "982", "2319", "4551", "5217", "4894", "3569", "2800", "4845", "3483", "423", "4430", "4727", "3750", "3689", "4659", "4199", "2082", "3502", "2608", "5112", "4016", "2868", "4378", "3594", "444", "4073", "5135", "1700", "5097", "4480", "4706", "4747", "4746", "4838", "3447", "2534", "362", "4102", "4898", "4502", "4484", "4729", "2532", "3910", "3991", "3515", "2887", "3899", "4344", "4993", "4876", "2731", "4842", "3654", "3667", "2738", "5176", "3582", "1414", "2730", "5136", "4998", "4058", "5143", "5123", "4303", "5078", "2077", "4550", "5249", "4297", "2869", "4724", "4941", "5234", "4997", "3546", "2828", "5158", "5053", "4052", "4889", "5278", "3665", "4458", "4379", "5282", "5113", "4748", "4849", "4132", "4358", "5114", "4223", "4821", "4116", "3666", "4895", "5104", "5096", "5180", "2842", "3534", "5102", "3426", "4375", "4541", "4725", "4750", "4707", "2685", "4663", "5173", "1398", "5094", "5061", "5030", "5001", "5153", "5117", "4603", "4552", "4708", "4063", "4018", "5107", "4120", "4900", "4455", "4887", "4377", "2601", "3895", "477", "478", "1791", "3913", "4293", "1075", "3855", "4925", "4531", "1084", "3936", "4959", "1059", "480", "3853", "4023", "5064", "1785", "484", "4029", "1403", "2796", "4954", "2905", "3911", "3037", "1763", "481", "4094", "2078", "3451", "4770", "1149", "4880", "4571", "4950", "4051", "4506", "4795", "4935", "3947", "2023", "2351", "4286", "4025", "1370", "4535", "4381", "5149", "4751", "4940", "1863", "3668", "5283", "4639", "3039", "4418", "3428", "5002", "5008", "4917", "3568", "4723", "4783", "714", "4728", "4937", "3992", "3927", "4715", "2582", "3040", "2841", "4017", "3540", "5106", "4012", "5152", "4879", "482", "4936", "4292", "4994", "2088", "4383", "3941", "4721", "4773", "4891", "4050", "4020", "4505", "3951", "4495", "495", "606", "3289", "615", "494", "4815", "4883", "4881", "5076", "4732", "4435", "5032", "1757", "4482", "2880", "4434", "4526", "4469", "3414", "4498", "3979", "1758", "4307", "2849", "4478", "4033", "5040", "5281", "5089", "4897", "5279", "5285", "3237", "3988", "3866", "4364", "5151", "4869", "4365", "5088", "4134", "2233", "3234", "3989", "2924", "3542", "5237", "645", "2942", "3724", "5271", "2586", "2764", "4905", "2990", "3147", "4570", "2929", "4135", "4123", "3151", "2116", "3190", "4689", "2751", "3148", "3153", "1906", "3760", "4489", "939", "2585", "911", "1898", "2324", "4077", "4196", "5189", "5188", "3152", "4608", "3145", "870", "4611", "2748", "4076", "2993", "5187", "2123", "3191", "2935", "2944", "2593", "2995", "4190", "2554", "3141", "3150", "4175", "4607", "2592", "1558", "4939", "4156", "4519", "2994", "4255", "2946", "2992", "5186", "5190", "4516", "4616", "4518", "2555", "2126", "2321", "5224", "4517", "1535", "3110", "2591", "3978", "882", "4944", "1627", "941", "3753", "906", "1978", "2936", "2991", "3718", "2934", "4617", "2945", "4562", "4563", "4561", "2933", "4606", "2913", "4565", "2878", "2923", "652", "858", "1722", "1721", "3305", "1183", "1723", "1720", "1388", "5223", "1725", "2621", "4734", "1724", "5221", "1528", "1527", "2707", "3802", "4362", "5105", "4631", "4813", "4406", "5069", "5118", "4658", "3948", "5231", "3915", "4780", "4827", "4892", "4373", "4524", "2512", "5074", "5026", "5028", "3677", "3914", "2569", "2574", "4273", "4657", "4899", "4841", "5063", "4719", "3551", "2807", "3552", "4346", "618", "2283", "613", "1818", "3767", "3766", "497", "4363", "3651", "496", "2284", "3652", "4812", "4975", "3408", "600", "4924", "2584", "602", "4192", "4705", "5222", "2488", "4092", "4042", "4765", "3788", "3573", "601", "2474", "2583", "3939", "1521", "2475", "4193", "4814", "983", "5100", "5292", "4088", "3815", "3807", "3801", "4141", "4933", "4966", "5160", "4405", "3531", "3775", "3172", "4624", "4325", "4353", "4317", "4625", "2782", "3168", "2083", "4693", "5298", "5130", "4497", "4931", "2785", "4945", "3839", "2719", "1249", "4627", "4522", "2523", "3539", "3613", "3536", "4648", "4847", "4488", "3987", "2675", "3326", "2577", "3776", "4686", "3996", "3908", "4882", "4995", "5233", "4370", "4040", "4540", "4979", "2901", "4326", "2575", "4045", "4078", "5072", "3736", "3514", "3686", "5230", "4404", "4269", "4851", "5126", "397", "3697", "4884", "4797", "4965", "3698", "2490", "3696", "4005", "5099", "2500", "3646", "2861", "3935", "4315", "4701", "2576", "2252", "4569", "4874", "4759", "3961", "3643", "3704", "4019", "4753", "2491", "5127", "3645", "5232", "4324", "4314", "2513", "1181", "2289", "4139", "4620", "4716", "4299", "4796", "4475", "4566", "4690", "4401", "5227", "3325", "5171", "4934", "4085", "3278", "4873", "4754", "2686", "3771", "2267", "4331", "4930", "4805", "3219", "4546", "5129", "5196", "4402", "5031", "2485", "3968", "5197", "3563", "3578", "5228", "4129", "585", "4081", "4082", "4670", "4864", "5258", "5220", "4316", "3975", "4408", "4500", "5226", "3463", "3464", "4909", "5128", "4782", "5115", "3336", "4349", "4692", "2909", "2745", "4333", "2676", "4949", "3156", "5090", "2231", "4318", "4407", "4472", "4471", "3761", "2537", "4320", "4628", "2162", "4329", "3614", "4840", "4737", "4626", "2578", "4496", "5213", "4649", "4217", "994", "5045", "3002", "4818", "3870", "4240", "4265", "5276", "979", "4113", "1277", "4004", "5275", "5229", "3561", "1735", "4640", "4104", "4932", "4789", "4632", "4636", "3538", "4687", "3647", "4140", "2902", "3218", "2015", "2514", "4334", "2481", "4549", "2610", "3215", "4698", "5073", "5025", "2505", "4089", "2688", "2288", "3372", "5068", "4079", "3366", "5062", "3977", "5132", "4409", "5091", "3362", "755", "5225", "4630", "3869", "3537", "4760", "2251", "3964", "3648", "4467", "4756", "5005", "4098", "4846", "2720", "2552", "3695"];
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

// Megavin – køres på https://www.megavin.dk. Magento (Luma-lignende) kategorisider, 72 pr. side (?product_list_limit=72&p=N).
// Kortet: navn, land (flagets title), "Normalpris" (old-price) + pris "Ved 6 stk." (= kassepris) eller en særpris uden antal.
// Produktsiden (nye varer på lager) har tabellen Type, Årgang, Land, Region, Drue, Alkohol, Størrelse – den eneste kilde til årgang.
// Navnene har ofte en salgstekst efter " - " ("- BEDST & BILLIGST I TEST", "- Perfekt Julevin"); den fjernes.
window.vinRun = async function () {
  const V = window.__vin; const seen = new Map();
  const CATS = [['/rodvin', 'Rødvin'], ['/hvidvin', 'Hvidvin'], ['/rosevin', 'Rosé'], ['/mousserende', 'Mousserende'], ['/vine/portvine', 'Portvin'], ['/vine', null]];
  for (const [path, type] of CATS) {
    let pages = 1;
    for (let p = 1; p <= pages && p <= 60; p++) {
      let d; try { d = await vinDoc(path + '?product_list_limit=72' + (p > 1 ? '&p=' + p : '')); } catch (e) { vinLog(path + ' side ' + p + ' fejlede'); break; }
      const am = ((d.querySelector('.toolbar-amount') || {}).textContent || '').match(/af\s+(\d+)/); if (am) pages = Math.ceil(+am[1] / 72);
      V.prog = path + ' ' + p + '/' + pages;
      const arts = [...d.querySelectorAll('article')].filter(a => a.querySelector('[data-price-box]'));
      if (!arts.length) break;
      for (const a of arts) {
        const pb = a.querySelector('[data-price-box]'); const id = pb.getAttribute('data-product-id'); if (!id || seen.has(id)) continue;
        seen.set(id, [a, type]);
      }
    }
    vinLog(path + ': ' + seen.size + ' i alt');
  }
  for (const [id, [a, type]] of seen) {
    const link = a.querySelector('a.product-item-link'); if (!link) continue;
    let nm = vinText(link.textContent, 200) || ''; const u = link.href.split('#')[0];
    nm = nm.replace(/\s+-\s+(?=[^-]*$)(?:[A-ZÆØÅ&!\s\d]{4,}|.*\b(?:test|julevin|tilbud|nyhed|bedst|billigst|vinder|favorit|udsalg|fri fragt)\b.*)$/i, '').trim();
    nm = nm.replace(/\s*[-–]?\s*"([^"]*)"/g, (m, q) => /[æøå]|\.\.\.|!|\b(?:den|en|og|det|helt|rigtig|lækker|killer|namnam|oplevelse|søde|hvide)\b/i.test(q) ? '' : m).replace(/\s+[-–]\s*$/, '').trim();
    if (/bag[- ]?in[- ]?box|alkoholfri|smagekasse|smagskasse|mixkasse|valuekasse|kalender|gavekort|gaveæske|vinpakke|\bkasse med\b|\bpack\b|\d\s*x\s*\d/i.test(nm + ' ' + u)) continue;
    const amt = t => { const e = a.querySelector('[data-price-type="' + t + '"]'); return e ? +e.getAttribute('data-price-amount') : null; };
    const old = amt('oldPrice'), fin = amt('finalPrice'); const qm = ((a.querySelector('.product__special-price-tier-qty') || {}).textContent || '').match(/(\d+)\s*stk/i);
    let p = old || fin, pn = null, t = null; if (!(p > 0)) continue;
    if (old && fin && fin < old - 0.01) { if (qm && +qm[1] > 1 && +qm[1] <= 12) t = [[+qm[1], fin]]; else { p = fin; pn = old; } }
    const flag = a.querySelector('.country-of-manufacture [title]');
    const img = a.querySelector('img.product-image-photo, img.photo'); const im = img ? (img.getAttribute('data-src') || img.getAttribute('src')) : null;
    const out = /udsolgt|ikke på lager|midlertidigt/i.test(a.textContent);
    const rec = { im: im && !/placeholder/.test(im) ? im : null, i: id, n: nm, p, pn, s: out ? 0 : 1, u, c: type, co: flag ? (flag.getAttribute('title') || '').trim() || null : null, y: vinYear(nm), z: vinSize(nm) || 75 };
    if (t) rec.t = t; if (/økolog|organic|\bøko\b/i.test(nm)) rec.o = ['oko'];
    vinAdd(rec);
  }
  vinLog('varer: ' + V.n);
};
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []); if (window.VIN_DETAILS === false) return;
  let todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i)); if (window.VIN_LIMIT) todo = todo.slice(0, window.VIN_LIMIT);
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinMegavinDetail(r); V.lines[k] = d ? JSON.stringify(d) : null; }, 'produktsider');
  V.lines = V.lines.filter(Boolean); V.n = V.lines.length;
};
window.vinMegavinDetail = async function (r) {
  const d = await vinDoc(r.u); const F = {};
  for (const tr of d.querySelectorAll('table tr')) { const c = [...tr.children].map(x => vinText(x.textContent, 200)); if (c.length >= 2 && c[0]) F[c[0]] = c[1]; }
  if (/^(19|20)\d\d$/.test(F['Årgang'] || '')) r.y = +F['Årgang'];
  if (F['Type']) r.c = F['Type']; if (/spiritus|likør|cognac|gin|rom\b|whisky/i.test(r.c || '')) return null; // vinkategorien rummer enkelte spiritusvarer
  if (F['Land']) r.co = F['Land']; if (F['Region']) r.r = F['Region'];
  if (F['Drue']) r.g = F['Drue'].split(/,|\/|\bog\b|&/).map(x => x.replace(/\d+\s*%/, '').trim()).filter(x => x && !/^(blend|diverse|andre)$/i.test(x)); if (r.g && !r.g.length) delete r.g;
  if (F['Alkohol']) r.a = vinNum(F['Alkohol']);
  const zm = (F['Størrelse'] || '').match(/([\d.,]+)\s*cl/i); if (zm) r.z = vinNum(zm[1]);
  const st = vinText((d.querySelector('.stock') || {}).textContent, 60); if (st && /udsolgt|ikke på lager/i.test(st)) r.s = 0;
  const ld = [...d.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent); } catch (e) { return null; } }).find(x => x && x['@type'] === 'Product');
  if (ld && ld.description) { const desc = vinText(String(ld.description).replace(/#html-body[^}]*\}/g, ' '), 4000) || ''; r.tn = desc.slice(0, 600); const w = vinWindowText(desc); if (w) r.dw = w; const sc = vinScoreText(vinThisVintage(desc)); if (sc.length) r.sc = sc; r.scv = 1; }
  if (ld && ld.image && !r.im) r.im = ld.image;
  r.dt = 1; return r;
};
vinStart('megavin');
