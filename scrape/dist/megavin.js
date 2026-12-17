// Genereret af scrape/build.py – ret i scrape/common.js og scrape/megavin.js
window.VIN_TERMS = ["Cabernet Sauvignon", "Cabernet", "Merlot", "Merlot Noir", "Cabernet Franc", "Bouchet", "Breton", "Petit Verdot", "Malbec", "Auxerrois", "Carmenère", "Grande Vidure", "Pinot Noir", "Spätburgunder", "Pinot Nero", "Blauburgunder", "Gamay", "Gamay Noir", "Syrah", "Shiraz", "Grenache", "Garnacha", "Cannonau", "Garnatxa", "Mourvèdre", "Monastrell", "Mataro", "Carignan", "Cariñena", "Mazuelo", "Carignano", "Cinsault", "Cinsaut", "Tempranillo", "Tinta Roriz", "Aragonez", "Tinto Fino", "Sangiovese", "Brunello", "Prugnolo Gentile", "Morellino", "Nebbiolo", "Spanna", "Chiavennasca", "Barbera", "Dolcetto", "Montepulciano", "Primitivo", "Zinfandel", "Crljenak Kaštelanski", "Tribidrag", "Nero d'Avola", "Calabrese", "Aglianico", "Corvina", "Corvina Veronese", "Lagrein", "Negroamaro", "Touriga Nacional", "Baga", "Pinotage", "Zweigelt", "Rotburger", "Blaufränkisch", "Lemberger", "Kékfrankos", "Saperavi", "Tannat", "Harriague", "Mencía", "Jaen", "Bobal", "Nerello Mascalese", "Grignolino", "Frappato", "Schiava", "Vernatsch", "Trollinger", "Xinomavro", "Agiorgitiko", "St. George", "Pinot Meunier", "Meunier", "Schwarzriesling", "Chardonnay", "Sauvignon Blanc", "Fumé Blanc", "Muskat-Silvaner", "Riesling", "Rheinriesling", "Weißer Riesling", "Chenin Blanc", "Steen", "Pineau de la Loire", "Sémillon", "Semillon", "Viognier", "Gewürztraminer", "Traminer Aromatico", "Roter Traminer", "Pinot Gris", "Pinot Grigio", "Grauburgunder", "Ruländer", "Pinot Blanc", "Weißburgunder", "Pinot Bianco", "Grüner Veltliner", "Grüner", "Weißgipfler", "Albariño", "Alvarinho", "Verdejo", "Godello", "Gouveio", "Viura", "Macabeo", "Macabeu", "Xarel·lo", "Xarello", "Pansa Blanca", "Parellada", "Muscat", "Moscato", "Moscatel", "Muskateller", "Furmint", "Trebbiano", "Ugni Blanc", "Trebbiano Toscano", "Vermentino", "Rolle", "Pigato", "Garganega", "Fiano", "Greco", "Greco Bianco", "Cortese", "Arneis", "Glera", "Prosecco", "Assyrtiko", "Torrontés", "Melon de Bourgogne", "Muscadet", "Melon", "Aligoté", "Marsanne", "Roussanne", "Müller-Thurgau", "Rivaner", "Silvaner", "Sylvaner", "Scheurebe", "Palomino", "Listán", "Palomino Fino", "Pedro Ximénez", "Picpoul", "Piquepoul Blanc", "Colombard", "Petit Manseng", "Savagnin", "Traminer", "Encruzado", "Loureiro", "Gros Manseng", "Moschofilero", "Rkatsiteli", "Tinta Negra", "Tinta Negra Mole", "Negramoll", "Molar", "Boal", "Bual", "Malvasia Fina", "Sercial", "Esgana Cão", "Verdelho", "Verdelho Branco", "Malvasia", "Malmsey", "Malvazija", "Malvasía", "Fetească Neagră", "Feteasca Neagra", "Fetească Albă", "Feteasca Alba", "Leányka", "Fetească Regală", "Feteasca Regala", "Királyleányka", "Friulano", "Tocai Friulano", "Sauvignonasse", "Sauvignon Vert", "Băbească Neagră", "Babeasca Neagra", "Rară Neagră", "Rara Neagra", "Solaris", "Rondo", "Regent", "Cabernet Cortis", "Cabernet Cortiz", "Cabernet Cantor", "Léon Millot", "Leon Millot", "Johanniter", "Johanitter", "Souvignier Gris", "Souvignier", "Muscaris", "Hibernal", "Merzling", "Phoenix", "Phönix", "Bordeaux", "Médoc", "Pauillac", "Margaux", "Saint-Julien", "Saint-Estèphe", "Pessac-Léognan", "Saint-Émilion", "Pomerol", "Sauternes", "Bourgogne", "Chablis", "Côte de Nuits", "Côte de Beaune", "Côte Chalonnaise", "Mâconnais", "Beaujolais", "Champagne", "Alsace", "Loire", "Sancerre & Pouilly-Fumé", "Vouvray & Montlouis", "Chinon & Bourgueil", "Nordrhône", "Sydrhône", "Languedoc-Roussillon", "Provence", "Sydvestfrankrig", "Jura", "Savoie", "Piemonte", "Barolo", "Barbaresco", "Toscana", "Chianti", "Montalcino", "Veneto", "Trentino-Alto Adige", "Friuli", "Abruzzo", "Puglia", "Campania", "Sicilien", "Etna", "Sardinien", "Lombardiet", "Marche", "Rioja", "Ribera del Duero", "Toro", "Rueda", "Rías Baixas", "Bierzo & Ribeira Sacra", "Priorat", "Penedès & Cava", "Andalusien", "Jerez (Sherry)", "La Mancha & Murcia", "Valencia", "Navarra & Aragón", "Douro", "Vinho Verde", "Dão", "Bairrada", "Alentejo", "Mosel", "Rheingau", "Pfalz", "Rheinhessen", "Nahe", "Baden & Franken", "Niederösterreich", "Wachau", "Kamptal & Kremstal", "Burgenland", "Tokaj", "Grækenland", "Georgien", "Napa Valley", "Sonoma", "Californien", "Oregon", "Washington", "Mendoza", "Salta", "Chiles centraldal", "Chiles kystdale", "South Australia", "Barossa", "McLaren Vale", "Coonawarra & Clare", "Margaret River", "Victoria & Tasmanien", "Hunter Valley", "Marlborough", "Central Otago", "Hawke's Bay", "Stellenbosch", "Swartland", "Sydafrikas sydkyst", "England", "Danmark", "Libanon", "Israel", "Schweiz", "Slovenien & Kroatien", "Uruguay", "Canada", "Rhône", "Catalonien", "Madeira", "Ahr", "Emilia-Romagna", "Umbrien", "Montilla-Moriles", "Aragonien", "Sierra de Gredos", "Mallorca", "De Kanariske Øer", "Patagonien", "Thermenregion", "Adelaide Hills", "Steiermark", "Beira Interior", "Nelson", "Canterbury og Waipara", "New York og Finger Lakes", "Robertson og Breede River", "Lazio", "Calabria", "Wien", "Saale-Unstrut", "Castilla y León", "Frankrig", "Italien", "Spanien", "Portugal", "Tyskland", "Østrig", "Ungarn", "USA", "Argentina", "Chile", "Australien", "New Zealand", "Sydafrika", "Storbritannien", "Slovenien", "Kroatien", "Moldova", "Rumænien", "Bulgarien", "Luxembourg", "Mexico", "Brasilien", "Kina", "Japan", "Tyrkiet", "Cypern", "Marokko", "rødvin", "hvidvin", "rosé", "cava", "crémant", "mousserende", "portvin", "sherry", "dessertvin", "orange", "naturvin", "økologisk", "magnum", "halvflaske", "bag in box", "château", "domaine", "bodega", "tenuta", "weingut", "quinta"];
window.VIN_KNOWN = ["3802", "5237", "2924", "2942", "645", "3542", "4905", "3724", "5271", "2116", "3190", "4123", "3151", "1906", "4077", "3153", "2929", "2324", "911", "2586", "2585", "939", "5189", "4570", "2751", "4689", "3148", "5188", "2993", "4489", "2995", "4608", "1898", "4135", "3191", "3152", "4076", "2748", "2935", "5187", "4196", "3760", "4611", "3145", "2990", "2554", "2946", "3141", "4175", "870", "5190", "2944", "4519", "2593", "1558", "5186", "4607", "4518", "4255", "2555", "2126", "2994", "4939", "4190", "2592", "4156", "2764", "4616", "2992", "4516", "3147", "2123", "2321", "4517", "3150", "5224", "1535", "3110", "2591", "1627", "941", "3978", "4944", "2991", "882", "906", "4617", "3718", "1978", "3753", "2945", "2934", "2936", "4561", "2933", "4606", "2913", "4562", "4563", "4565", "2878", "2923", "652", "858", "4362", "1721", "3305", "1723", "1183", "1720", "1722", "1388", "5223", "2621", "4734", "1725", "1724", "5221", "1528", "1527", "2707", "4058", "362", "3546", "4706", "4998", "3515", "4746", "5234", "4502", "5136", "4155", "4993", "5105", "4102", "4480", "4631", "4813", "4406", "5036", "5069", "5113", "4889", "2077", "5118", "4658", "3654", "3948", "5231", "3915", "4550", "4780", "4116", "5123", "4827", "4849", "4132", "4297", "4724", "4892", "4358", "4729", "4997", "4484", "1700", "4842", "3666", "4373", "5180", "5097", "5249", "4524", "5104", "3582", "4898", "5145", "2512", "5096", "3665", "4941", "4547", "5102", "4052", "4458", "2842", "5074", "3534", "4375", "4541", "4379", "5058", "3426", "5176", "5026", "4876", "4223", "5028", "4725", "4303", "3677", "4750", "4748", "2685", "3914", "2569", "4707", "1398", "4378", "4663", "2869", "2887", "2574", "5173", "5158", "5030", "4273", "5001", "4657", "2828", "5094", "5061", "2868", "351", "3447", "5053", "5278", "5117", "4899", "4603", "5153", "4552", "4841", "5078", "4769", "5063", "4719", "5114", "4708", "4895", "4063", "4120", "4018", "5107", "4900", "4821", "5282", "4455", "4377", "2601", "4887", "3895", "477", "1791", "4959", "3855", "4925", "3540", "3936", "3853", "478", "1075", "480", "484", "4029", "1059", "1785", "1403", "3037", "3911", "2905", "2796", "4954", "4023", "2078", "4770", "4880", "3451", "4950", "3947", "4094", "1149", "3913", "1084", "2023", "4506", "4935", "481", "4940", "4795", "1763", "4639", "2351", "3039", "5149", "1370", "5064", "5008", "4418", "3568", "4783", "714", "4292", "4051", "4937", "1863", "4293", "4571", "3992", "3927", "4535", "4715", "2582", "3040", "4751", "4917", "4017", "5106", "2841", "4025", "4012", "5152", "4286", "4381", "4879", "482", "4723", "4936", "3428", "4994", "3668", "4728", "5002", "4383", "4531", "4721", "4773", "4891", "2088", "4050", "3941", "5283", "4020", "4505", "3951", "3551", "2807", "3552", "4346", "618", "2283", "613", "1818", "3767", "606", "495", "494", "3766", "497", "1757", "4363", "5032", "3651", "4495", "496", "4881", "3289", "615", "2284", "3652", "4812", "4482", "4975", "3408", "2880", "4815", "600", "4469", "5076", "4924", "2584", "4526", "4732", "4434", "602", "4307", "4192", "2849", "4705", "3979", "5222", "4883", "2488", "4092", "4498", "4478", "1758", "4042", "3414", "4765", "3788", "3573", "4033", "601", "2474", "2583", "4365", "5151", "3939", "4869", "5088", "1521", "3866", "4435", "5089", "3237", "3988", "4364", "2475", "4193", "4134", "4814", "5281", "2233", "5040", "3234", "3989", "983", "5100", "5292", "4897", "5279", "5285", "4088", "3815", "3807", "3801", "4141", "5000", "3423", "4933", "4741", "4503", "5280", "4774", "5111", "2065", "3952", "4927", "3086", "1886", "4966", "5160", "1416", "1979", "4432", "4405", "4996", "3531", "3775", "3172", "4624", "4136", "5024", "4462", "5103", "3398", "3396", "4567", "4660", "3356", "3858", "5263", "2463", "5003", "2290", "3526", "4325", "4353", "4317", "5260", "2749", "4964", "4816", "4165", "3116", "4625", "1610", "2551", "3393", "2782", "4709", "226", "4291", "5080", "2067", "2443", "5177", "4829", "4510", "3373", "5218", "3985", "5141", "3786", "4461", "5235", "4702", "4772", "5140", "4336", "2232", "3168", "5165", "4295", "3332", "5264", "3861", "2086", "2083", "4585", "4693", "3488", "4197", "5182", "5298", "5284", "5130", "1173", "4497", "4679", "4931", "4653", "2785", "4945", "4386", "4536", "3839", "3572", "4710", "3774", "3507", "3625", "2376", "4684", "4704", "3348", "2767", "2719", "3047", "1187", "4685", "3622", "3257", "5259", "3159", "2724", "3424", "3256", "3752", "1249", "4627", "1607", "1608", "3679", "5289", "4522", "1438", "4758", "4274", "2523", "4202", "3539", "3613", "3536", "431", "4648", "1710", "3867", "458", "3324", "5277", "5017", "5044", "4847", "4488", "1864", "3987", "3824", "2675", "1743", "4596", "1873", "3326", "2577", "3776", "3475", "1066", "4686", "4145", "3996", "3492", "3946", "3653", "382", "4554", "3908", "4901", "4882", "4995", "5233", "4370", "5057", "4040", "4466", "4351", "4540", "3621", "446", "4979", "4877", "2901", "2882", "4226", "4326", "3884", "4920", "4574", "2575", "5211", "3158", "4045", "469", "4413", "4078", "3721", "4001", "5020", "4553", "5072", "3928", "3736", "3953", "2039", "4977", "4304", "3514", "437", "3686", "5230", "4404", "4269", "4851", "5126", "3876", "397", "3697", "3965", "5119", "4691", "451", "4884", "4551", "4845", "4797", "4779", "2319", "1808", "3722", "5110", "4894", "2045", "4965", "4659", "3698", "3205", "2194", "2490", "3605", "3386", "3696", "3299", "4005", "3483", "4980", "3569", "4726", "5099", "2500", "3562", "4890", "4727", "3630", "2952", "982", "4430", "3646", "3821", "2861", "3935", "3656", "4315", "4701", "2800", "4641", "2576", "2252", "4569", "3502", "423", "3689", "3750", "4874", "3485", "4199", "2082", "4016", "4759", "3594", "3961", "3643", "5217", "4198", "3704", "2608", "4019", "3690", "999", "4073", "444", "4753", "1069", "2491", "3991", "5127", "3645", "5232", "4324", "5135", "3910", "2534", "1414", "5112", "2730", "4747", "2731", "2532", "3667", "5143", "4838", "4314", "2513", "4512", "1181", "3899", "2289", "4139", "4620", "2738", "4716", "4344", "4299", "4796", "4114", "4825", "4590", "3649", "4475", "4755", "5146", "1568", "4566", "3387", "5200", "4146", "4690", "5191", "3361", "981", "4401", "5227", "2156", "3325", "4637", "2740", "4960", "2613", "4835", "3192", "5004", "3604", "5171", "4786", "5043", "4035", "4389", "4423", "3768", "4934", "3669", "4085", "3278", "2567", "2957", "4873", "4754", "3276", "4055", "2686", "3771", "3179", "2267", "5167", "4204", "4169", "4425", "4427", "4523", "5181", "4538", "3482", "4390", "5029", "4331", "4930", "4805", "3874", "3715", "3219", "4086", "4546", "4820", "3993", "3277", "5129", "2683", "1893", "4788", "4872", "1057", "5065", "4588", "4149", "5196", "897", "318", "4971", "4850", "4848", "2954", "4511", "4402", "3727", "4459", "2549", "3955", "4823", "4600", "3018", "5031", "4720", "2256", "3921", "3253", "4419", "4717", "1985", "4828", "4422", "5184", "1930", "1876", "1502", "3711", "4646", "2081", "4875", "4203", "2485", "336", "4972", "3825", "3716", "562", "4642", "3672", "4576", "3664", "3968", "4339", "4348", "5197", "4680", "4852", "3563", "4421", "3578", "4486", "4183", "5175", "4392", "578", "5228", "4129", "4669", "585", "4081", "515", "4426", "4082", "579", "5052", "4313", "3894", "4914", "4670", "4410", "4864", "5162", "4396", "1034", "4054", "4342", "4525", "5258", "1994", "4195", "5220", "4281", "4316", "4528", "2438", "1894", "697", "4532", "3975", "4408", "3882", "4500", "4595", "5137", "4839", "5226", "4928", "576", "3463", "4473", "3817", "3464", "563", "4819", "4463", "4909", "5128", "2062", "4810", "4530", "4436", "1577", "2030", "4782", "5208", "4111", "1044", "4793", "5115", "2873", "3859", "3336", "3427", "4349", "1201", "3270", "3893", "4154", "2701", "4415", "4692", "4573", "5124", "3225", "3670", "2909", "5154", "2617", "2708", "3331", "2745", "5155", "4191", "4333", "2676", "5042", "4949", "4822", "3984", "4352", "4161", "5253", "5116", "3846", "3246", "3156", "4776", "3863", "2684", "4262", "4167", "4794", "1984", "5090", "3268", "4572", "4817", "2231", "4318", "1927", "4929", "5183", "4101", "4323", "3814", "4385", "4407", "5035", "4454", "5172", "4472", "4969", "4613", "1518", "4999", "4007", "4471", "5219", "4593", "4612", "3840", "4242", "4775", "4178", "1939", "3593", "4321", "5159", "3395", "3702", "3990", "3761", "3494", "2616", "2537", "4320", "4809", "4628", "2911", "2162", "4329", "5291", "5161", "4337", "4913", "4412", "2951", "2753", "3614", "4591", "2378", "4840", "2790", "4053", "3871", "3394", "5207", "4738", "5166", "4271", "2533", "2709", "4460", "4391", "4268", "4133", "5138", "5147", "4586", "2844", "5198", "5018", "4457", "2526", "3385", "4599", "4188", "5178", "4186", "4000", "2695", "2910", "4737", "4411", "4915", "4626", "3983", "2578", "4742", "3881", "4496", "4602", "5213", "3510", "332", "4910", "264", "4649", "4714", "247", "312", "2739", "4911", "4217", "2019", "3506", "994", "4865", "5045", "4811", "2891", "4212", "3887", "5139", "1009", "3687", "1998", "3635", "3002", "2149", "3843", "1634", "3008", "5215", "3523", "4682", "1967", "4355", "4916", "4818", "4521", "3363", "269", "3870", "4240", "3868", "3180", "4032", "3922", "4231", "257", "4144", "5163", "5216", "3292", "4643", "4906", "560", "2374", "5122", "4265", "4162", "4176", "3421", "5276", "1436", "1490", "386", "3688", "3657", "3300", "3764", "979", "1760", "3934", "1087", "3570", "3845", "4113", "2047", "571", "384", "1383", "5254", "5270", "1512", "3765", "3631", "4093", "5268", "4752", "4445", "4137", "3138", "4963", "3912", "1277", "1027", "4004", "4284", "5275", "5229", "3561", "2445", "3745", "4380", "518", "747", "4757", "1735", "946", "4640", "557", "998", "3699", "843", "564", "1936", "3713", "3178", "5269", "4104", "4989", "4225", "4241", "2693", "1932", "4296", "4907", "3777", "4598", "2005", "4926", "4985", "2775", "4932", "2448", "3603", "3397", "4668", "1633", "4429", "3888", "4789", "460", "3655", "3388", "4632", "2853", "4414", "4166", "1761", "4722", "4636", "5169", "1342", "4302", "3272", "4664", "3538", "2125", "5201", "1981", "4687", "4298", "3647", "4557", "4140", "3691", "4477", "2902", "2074", "4308", "1935", "253", "4393", "3916", "3218", "2015", "990", "5212", "5195", "3484", "4527", "3323", "2514", "3254", "4990", "4537", "4263", "5033", "3399", "594", "565", "4334", "5156", "2481", "4549", "2610", "2986", "3215", "4698", "4633", "572", "4084", "3650", "4597", "3083", "5073", "4280", "5025", "360", "2505", "4089", "4912", "546", "3878", "387", "1184", "1000", "2688", "4056", "1922", "4787", "5157", "2288", "4200", "1881", "3295", "3372", "3245", "2286", "4785", "989", "4923", "3458", "3898", "4644", "3528", "4713", "5068", "4079", "3366", "5062", "5125", "3977", "5132", "595", "734", "1742", "2303", "991", "304", "5179", "4356", "4409", "516", "3658", "2566", "4862", "5091", "4179", "4766", "3778", "3860", "553", "4791", "1807", "3362", "3995", "4201", "1597", "755", "5225", "309", "5108", "4604", "5109", "4556", "4630", "2565", "4826", "1508", "3416", "3369", "3869", "4305", "328", "3636", "5239", "3537", "552", "4760", "4739", "4902", "4107", "2251", "3964", "841", "3430", "4420", "2672", "3879", "3974", "5203", "4792", "3648", "4736", "3329", "3163", "4467", "4148", "4011", "4112", "3681", "3217", "3836", "3176", "4580", "4756", "3193", "4745", "3016", "3213", "5120", "5174", "350", "4433", "3849", "5005", "2815", "3822", "569", "4098", "3471", "3267", "754", "4846", "4387", "4634", "2720", "4261", "5023", "5238", "2552", "1519", "1362", "3695"];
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
window.vinSize = function (raw) {
  const t = String(raw || '').toLowerCase();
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
    const rec = { im: im && !/placeholder/.test(im) ? im : null, i: id, n: nm, p, pn, s: out ? 0 : 1, u, c: type, co: flag ? flag.getAttribute('title') : null, y: vinYear(nm), z: vinSize(nm) || 75 };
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
  if (F['Type']) r.c = F['Type']; if (/spiritus|likør|cognac|gin|rom\b|whisky/i.test(r.c || '')) return null; // vinkategorien rummer enkelte spiritusvarer if (F['Land']) r.co = F['Land']; if (F['Region']) r.r = F['Region'];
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
