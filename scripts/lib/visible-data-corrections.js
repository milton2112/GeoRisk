import { repairMojibake } from "./text-normalization.js";

const TECHNICAL_IDENTIFIER_RE = /^Q\d+$/i;
const HTTP_URL_RE = /^https?:\/\//i;

export const visibleStringReplacements = new Map([
  // Exact display labels preserved from the curated country, timeline and conflict data.
  ["Guerra subsidiaria irano-saudí", "Guerra subsidiaria Irano-saudí"],
  ["Conflicto irano-israelí", "Conflicto Irano-israelí"],
  ["Guerra subsidiaria irano-turca", "Guerra subsidiaria Irano-turca"],
  ["Conflicto afgano-iraní de 2021", "Conflicto afgano-Iraní de 2021"],
  ["Conflicto afgano-iraní de 2023", "Conflicto afgano-Iraní de 2023"],
  ["Bombardeos iranies en el Kurdistan iraqui en 2022", "Bombardeos Iranies en el Kurdistan iraqui en 2022"],
  ["estado of Bahrain", "Protectorado británico de Baréin"],
  ["Protectorado britanico de Barein", "Protectorado británico de Baréin"],
  ["Cameroon", "Camerún francés"],
  ["Camerun frances", "Camerún francés"],
  ["People's Revolutionary república of Guinea", "Guinea Francesa"],
  ["Third Hellenic república", "Imperio otomano"],
  ["mancomunidad realm of Malawi", "Nyasalandia"],
  ["federación of Nigeria", "Federación de Nigeria"],
  ["Federacion de Nigeria", "Federación de Nigeria"],
  ["Slovak república", "Checoslovaquia"],
  ["república of South Africa (1961—1994)", "Colonia del Cabo, Natal, Transvaal y Colonia del Río Orange"],
  ["republica of South Africa (1961-1994)", "Colonia del Cabo, Natal, Transvaal y Colonia del Río Orange"],
  ["Colonia del Cabo, Natal, Transvaal y Colonia del Rio Orange", "Colonia del Cabo, Natal, Transvaal y Colonia del Río Orange"],
  ["British Swaziland", "Suazilandia británica"],
  ["Suazilandia britanica", "Suazilandia británica"],
  ["Organizacion for Cooperation of Railways", "Organización para la Cooperación de los Ferrocarriles"],
  ["Organización for Cooperation of Railways", "Organización para la Cooperación de los Ferrocarriles"],
  ["Organizacion para la Cooperacion de los Ferrocarriles", "Organización para la Cooperación de los Ferrocarriles"],
  ["The Technical Cooperation Program", "Programa de Cooperación Técnica"],
  ["Programa de Cooperacion Tecnica", "Programa de Cooperación Técnica"],
  ["Strategic Airlift Capability", "Capacidad de Transporte Aéreo Estratégico"],
  ["Capacidad de Transporte Aereo Estrategico", "Capacidad de Transporte Aéreo Estratégico"],
  ["Caribbean Free Comercio Asociacion", "Asociación de Libre Comercio del Caribe"],
  ["Asociacion de Libre Comercio del Caribe", "Asociación de Libre Comercio del Caribe"],
  ["Comunidad of Sahel-Saharan States", "Comunidad de Estados Sahelo-Saharianos"],
  ["Commission for the Conservation of Southern Bluefin Tuna", "Comisión para la Conservación del Atún Rojo del Sur"],
  ["Comision para la Conservacion del Atun Rojo del Sur", "Comisión para la Conservación del Atún Rojo del Sur"],
  ["Lake Chad Basin Commission", "Comisión de la Cuenca del Lago Chad"],
  ["Comision de la Cuenca del Lago Chad", "Comisión de la Cuenca del Lago Chad"],
  ["Second Cambodia Civil", "Segunda guerra civil camboyana"],
  ["Vietnam Counteroffensive Phase II", "Contraofensiva de Vietnam - fase II"],
  ["Vietnam Counteroffensive Phase III", "Contraofensiva de Vietnam - fase III"],
  ["Northern France Campana", "Campaña del norte de Francia"],
  ["Campana del norte de Francia", "Campaña del norte de Francia"],
  ["Batalla de Phase Line Bullet", "Batalla de la línea Bullet"],
  ["Batalla de la linea Bullet", "Batalla de la línea Bullet"],
  ["First Chad (FROLINAT) Rebellion", "Primera rebelión de Chad (FROLINAT)"],
  ["Primera rebelion de Chad (FROLINAT)", "Primera rebelión de Chad (FROLINAT)"],
  ["WIEN", "Viena"],
  ["PRAHA", "Praga"],
  ["KOBENHAVN", "Copenhague"],
  ["ATHINAI", "Atenas"],
  ["CUIDAD DE GUATEMALA", "Ciudad de Guatemala"],
  ["D.B. KUALA LUMPUR", "Kuala Lumpur"],
  ["ULAANBAATAR", "Ulán Bator"],
  ["Ulan Bator", "Ulán Bator"],
  ["NAY PYI TAW", "Naipyidó"],
  ["Naipyido", "Naipyidó"],
  ["BUCURESTI", "Bucarest"],
  ["COLOMBO", "Colombo"],
  ["ALGIERS (EL DJAZAIR)", "Argel"],
  ["Algiers", "Argel"],
  ["BRUXELLES (BRUSSEL)", "Bruselas"],
  ["Baku", "Bakú"],
  ["BEIJING (PEKING)", "Pekín"],
  ["Pekin", "Pekín"],
  ["Alho Skirmish", "Escaramuza de Alho"],
  ["Swirling Clash", "Choque de Swirling"],
  ["Felsőőri Skirmish", "Escaramuza de Felsőőr"],
  ["First skirmish at Ágfalva", "Primera escaramuza de Ágfalva"],
  ["Karácsfa Skirmish", "Escaramuza de Karácsfa"],
  ["Mosonbánfalvi Skirmish", "Escaramuza de Mosonbánfalva"],
  ["Pinkafői Skirmish", "Escaramuza de Pinkafő"],
  ["Åndalsnes landings", "Desembarcos de Åndalsnes"],
  ["Arandora Star disaster", "Desastre del Arandora Star"],
  ["Belfast Blitz", "Bombardeo de Belfast"],
  ["Birmingham Blitz", "Bombardeo de Birmingham"],
  ["Blitz", "Bombardeos del Blitz"],
  ["Bombardeos del Blitz", "Bombardeos aéreos sobre el Reino Unido"],
  ["Bristol Blitz", "Bombardeo de Bristol"],
  ["Cardiff Blitz", "Bombardeo de Cardiff"],
  ["Liverpool Blitz", "Bombardeo de Liverpool"],
  ["Manchester Blitz", "Bombardeo de Mánchester"],
  ["Newcastle Blitz", "Bombardeo de Newcastle"],
  ["Plymouth Blitz", "Bombardeo de Plymouth"],
  ["Southampton Blitz", "Bombardeo de Southampton"],
  ["Baedeker Blitz", "Bombardeos Baedeker"],
  ["Ambush de steamboat J. R. Williams", "Emboscada del vapor J. R. Williams"],
  ["Baylor Massacre", "Masacre de Baylor"],
  ["Cherry Valley massacre", "Masacre de Cherry Valley"],
  ["Combat off coast de Florida", "Combate frente a la costa de Florida"],
  ["Landing at Kip's Bay", "Desembarco en Kip's Bay"],
  ["Internacional Conmemoracion del Holocausto Alianza", "Alianza Internacional para la Memoria del Holocausto"],
  ["Internacional Energy Forum", "Foro Internacional de Energía"],
  ["Foro Internacional de Energia", "Foro Internacional de Energía"],
  ["espacio Schengen", "Espacio Schengen"],
  ["ABCANZ Armies", "Ej\u00e9rcitos ABCANZ"],
  ["Air Force Interoperability Consejo", "Consejo de Interoperabilidad de Fuerzas A\u00e9reas"],
  ["ASEAN Regional Forum", "Foro Regional de la ASEAN"],
  ["Combined Communications-Electronics Board", "Junta Combinada de Comunicaciones y Electr\u00f3nica"],
  ["Multinational Joint Task Force", "Fuerza Multinacional Conjunta"],
  ["Commonwealth", "Mancomunidad de Naciones"],
  ["Francofonia", "Francofon\u00eda"],
  ["OIC", "OCI"],
  ["Alianza del Pacifico", "Alianza del Pac\u00edfico"],
  ["Tratado Antartico", "Tratado Ant\u00e1rtico"],
  ["Sistema del Tratado Antartico", "Sistema del Tratado Ant\u00e1rtico"],
  ["Organizacion de las Naciones Unidas", "Organizaci\u00f3n de las Naciones Unidas"],
  ["Organizacion de los Estados Americanos", "Organizaci\u00f3n de los Estados Americanos"],
  ["Organizacion de Paises Exportadores de Petroleo", "Organizaci\u00f3n de Pa\u00edses Exportadores de Petr\u00f3leo"],
  ["Fondo Monetario Internacional", "Fondo Monetario Internacional"],
  ["Union Africana", "Uni\u00f3n Africana"],
  ["Q4264", "Mercosur"],
  ["Banco Africano de Desarroll\u00f3", "Banco Africano de Desarrollo"],
  ["Banco Asi\u00e1tico de Desarroll\u00f3", "Banco Asi\u00e1tico de Desarrollo"],
  ["Banco \u00c1rabe para el Desarroll\u00f3 Econ\u00f3mico en \u00c1frica", "Banco \u00c1rabe para el Desarrollo Econ\u00f3mico en \u00c1frica"],
  ["Banco de Desarroll\u00f3 del Caribe", "Banco de Desarrollo del Caribe"],
  ["Banco Europeo para la Reconstrucci\u00f3n y el Desarroll\u00f3", "Banco Europeo para la Reconstrucci\u00f3n y el Desarrollo"],
  ["Banco Interamericano de Desarroll\u00f3", "Banco Interamericano de Desarrollo"],
  ["Centro Internacional para el Desarroll\u00f3 de Pol\u00edticas Migratorias", "Centro Internacional para el Desarrollo de Pol\u00edticas Migratorias"],
  ["Comunidad de Desarroll\u00f3 de \u00c1frica Austral", "Comunidad de Desarrollo de \u00c1frica Austral"],
  ["Conferencia de las Naciones Unidas sobre Comercio y Desarroll\u00f3", "Conferencia de las Naciones Unidas sobre Comercio y Desarrollo"],
  ["Fondo Internacional de Desarroll\u00f3 Agr\u00edcola", "Fondo Internacional de Desarrollo Agr\u00edcola"],
  ["Organizaci\u00f3n de las Naciones Unidas para el Desarroll\u00f3 Industrial", "Organizaci\u00f3n de las Naciones Unidas para el Desarrollo Industrial"],
  ["Organizaci\u00f3n para la Cooperaci\u00f3n y el Desarroll\u00f3 Econ\u00f3mico", "Organizaci\u00f3n para la Cooperaci\u00f3n y el Desarrollo Econ\u00f3mico"],
  ["Ingles", "Ingl\u00e9s"],
  ["Mandarin", "Mandar\u00edn"],
  ["Chino mandarin", "Chino mandar\u00edn"],
  ["Guarani", "Guaran\u00ed"],
  ["Arabe", "\u00c1rabe"],
  ["Arabe egipcio", "\u00c1rabe egipcio"],
  ["Arabe estandar", "\u00c1rabe est\u00e1ndar"],
  ["Azeri", "Azer\u00ed"],
  ["Hungaro", "H\u00fangaro"],
  ["Irlandes", "Irland\u00e9s"],
  ["Somali", "Somal\u00ed"],
  ["Tigrina", "Tigri\u00f1a"],
  ["Tartaro", "T\u00e1rtaro"],
  ["Tartaro de Crimea", "T\u00e1rtaro de Crimea"],
  ["Catalan", "Catal\u00e1n"],
  ["Bengali", "Bengal\u00ed"],
  ["Cantones", "Canton\u00e9s"],
  ["Javanes", "Javan\u00e9s"],
  ["Sundanes", "Sundan\u00e9s"],
  ["Madures", "Madur\u00e9s"],
  ["Maltes", "Malt\u00e9s"],
  ["Tailandes", "Tailand\u00e9s"],
  ["Taiwanes", "Taiwan\u00e9s"],
  ["Hokkien taiwanes", "Hokkien taiwan\u00e9s"],
  ["Pemon", "Pem\u00f3n"],
  ["Portunol fronterizo", "Portu\u00f1ol fronterizo"],
  ["Amarico", "Am\u00e1rico"],
  ["Baoule", "Baul\u00e9"],
  ["Bete", "B\u00e9t\u00e9"],
  ["Gaelico escoces", "Ga\u00e9lico escoc\u00e9s"],
  ["Gales", "Gal\u00e9s"],
  ["Kiche", "K'iche'"],
  ["Qeqchi", "Q'eqchi'"],
  ["Ngabere", "Ng\u00e4bere"],
  ["Japon", "Jap\u00f3n"],
  ["Etiopia", "Etiop\u00eda"],
  ["Niger", "N\u00edger"],
  ["Canada", "Canad\u00e1"],
  ["Mexico", "M\u00e9xico"],
  ["Espana", "Espa\u00f1a"],
  ["Tunez", "T\u00fanez"],
  ["Barein", "Bar\u00e9in"],
  ["Reunion", "Reuni\u00f3n"],
  ["Islas Caiman", "Islas Caim\u00e1n"],
  ["Cordoba", "C\u00f3rdoba"],
  ["Yerevan", "Erev\u00e1n"],
  ["San Jose", "San Jos\u00e9"],
  ["Puerto Principe", "Puerto Pr\u00edncipe"],
  ["Port-au-Prince", "Puerto Pr\u00edncipe"],
  ["Vientian", "Vienti\u00e1n"],
  ["Vientiane", "Vienti\u00e1n"],
  ["Savanakhet", "Savannakhet"],
  ["Los Angeles", "Los \u00c1ngeles"],
  ["Riyadh", "Riad"],
  ["Mazar-e Sarif", "Mazar-e Sharif"],
  ["Sao Paulo", "S\u00e3o Paulo"],
  ["S\uFFFDo Paulo", "S\u00e3o Paulo"],
  ["Valparaiso", "Valpara\u00edso"],
  ["Concepcion", "Concepci\u00f3n"],
  ["Medellin", "Medell\u00edn"],
  ["Camaguey", "Camag\u00fcey"],
  ["Holguin", "Holgu\u00edn"],
  ["Alejandria", "Alejandr\u00eda"],
  ["Encarnacion", "Encarnaci\u00f3n"],
  ["Paysandu", "Paysand\u00fa"],
  ["Milan", "Mil\u00e1n"],
  ["Napoles", "N\u00e1poles"],
  ["Turin", "Tur\u00edn"],
  ["Amsterdam", "\u00c1msterdam"],
  ["Invasion de Afganistan de 2001", "Invasi\u00f3n de Afganist\u00e1n de 2001"],
  ["Invasion de Irak de 2003", "Invasi\u00f3n de Irak de 2003"],
  ["Invasion brasile\u00f1a de 1864", "Invasi\u00f3n brasile\u00f1a de 1864"],
  ["Campana en Africa del Suroeste", "Campa\u00f1a en \u00c1frica del Suroeste"],
  ["Campana del Norte de Rusia", "Campa\u00f1a del Norte de Rusia"],
  ["Campana de Borneo", "Campa\u00f1a de Borneo"],
  ["Accion del 4 Mayo 1917", "Acci\u00f3n del 4 Mayo 1917"],
  ["Incursion de abril de 2009 frente a Somalia", "Incursi\u00f3n de abril de 2009 frente a Somalia"],
  ["Bombardeos aliados de Amsterdam-Noord", "Bombardeos aliados de \u00c1msterdam-Noord"],
  ["Amsterdam-Noord, Paises Bajos", "\u00c1msterdam-Noord, Pa\u00edses Bajos"],
  ["Amsterdam-Noord, Pa\u00edses Bajos", "\u00c1msterdam-Noord, Pa\u00edses Bajos"],
  ["Operaciones antipirateria frente al Cuerno de Africa", "Operaciones antipirater\u00eda frente al Cuerno de \u00c1frica"],
  ["Pirateria frente a Somalia", "Pirater\u00eda frente a Somalia"],
  ["Piratas somalies", "Piratas somal\u00edes"],
  ["Campana de Sirte contra Estado Islamico", "Campa\u00f1a de Sirte contra Estado Isl\u00e1mico"],
  ["Estado Islamico en Libia", "Estado Isl\u00e1mico en Libia"],
  ["Campana aerea aliada sobre los Paises Bajos", "Campa\u00f1a a\u00e9rea aliada sobre los Pa\u00edses Bajos"],
  ["Campana aerea aliada sobre Europa occidental", "Campa\u00f1a a\u00e9rea aliada sobre Europa occidental"],
  ["Catolicos", "Cat\u00f3licos"],
  ["Catolicos orientales", "Cat\u00f3licos orientales"],
  ["Catolicas", "Cat\u00f3licas"],
  ["Catolico", "Cat\u00f3lico"],
  ["Cristianos protestantes", "Protestantes y evang\u00e9licos"],
  ["Cristianos evangelicos", "Protestantes y evang\u00e9licos"],
  ["Cristianos evang\u00e9licos", "Protestantes y evang\u00e9licos"],
  ["Cristianismo protestante", "Protestantes y evang\u00e9licos"],
  ["Protestantismo", "Protestantes y evang\u00e9licos"],
  ["Protestantes", "Protestantes y evang\u00e9licos"],
  ["Protestantes y evangelicos", "Protestantes y evang\u00e9licos"],
  ["Evangelicos", "Protestantes y evang\u00e9licos"],
  ["Evang\u00e9licos", "Protestantes y evang\u00e9licos"],
  ["Otros cristianos", "Otras denominaciones cristianas"],
  ["Hindues", "Hind\u00faes"],
  ["Hindu", "Hind\u00fa"],
  ["Judaismo", "Juda\u00edsmo"],
  ["Judios", "Jud\u00edos"],
  ["Judio", "Jud\u00edo"],
  ["Sintoismo", "Sinto\u00edsmo"],
  ["Sintoistas", "Sinto\u00edstas"],
  ["Zoroastros", "Zoroastrianos"],
  ["Musulmanes alevies", "Musulmanes alev\u00edes"],
  ["No afiliados / ateos / agnosticos", "Ateos / agn\u00f3sticos / sin afiliaci\u00f3n"],
  ["Ateos / agnosticos / sin afiliacion", "Ateos / agn\u00f3sticos / sin afiliaci\u00f3n"],
  ["Sin afiliacion religiosa", "Sin afiliaci\u00f3n religiosa"],
  ["Sin religion predominante", "Sin religi\u00f3n predominante"],
  ["Sin religion dominante", "Sin religi\u00f3n dominante"],
  ["Sin religion", "Sin religi\u00f3n"],
  ["Sin poblacion permanente", "Sin poblaci\u00f3n permanente"],
  ["Religion tradicional china", "Religi\u00f3n tradicional china"],
  ["Religiones populares", "Religiones animistas y populares"],
  ["Islam (Suni)", "Islam (sunismo)"],
  ["Islam (Sunismo)", "Islam (sunismo)"],
  ["Islam (Sun\u00ed)", "Islam (sunismo)"],
  ["Islam (Chii)", "Islam (chiismo)"],
  ["Islam (Chiismo)", "Islam (chiismo)"],
  ["Islam (Chi\u00ed)", "Islam (chiismo)"],
  ["Islam (Sunismo y Chiismo)", "Islam (sunismo y chiismo)"],
  ["Islam (Sun\u00ed - Wahabismo)", "Islam (sunismo wahab\u00ed)"],
  ["Cristianismo (Catolicismo)", "Cristianismo (catolicismo)"],
  ["Cristianismo (Catolicismo y Protestantismo)", "Cristianismo (catolicismo y protestantismo)"],
  ["Cristianismo (Protestantismo)", "Cristianismo (protestantismo)"],
  ["Cristianismo (Protestantismo/Catolicismo)", "Cristianismo (protestantismo y catolicismo)"],
  ["Cristianismo (Protestantismo y Catolicismo)", "Cristianismo (protestantismo y catolicismo)"],
  ["Cristianismo (Protestante)", "Cristianismo (protestantismo)"],
  ["Cristianismo (Ortodoxo)", "Cristianismo ortodoxo"],
  ["Cristianismo (Anglicanismo)", "Cristianismo anglicano"],
  ["Cristianismo (Anglicanismo y Evangelicalismo)", "Cristianismo anglicano y evang\u00e9lico"],
  ["Cristianismo (Anglicanismo y Protestantismo)", "Cristianismo anglicano y protestante"],
  ["Cristianismo (Luteranismo)", "Cristianismo luterano"],
  ["Cristianismo (Metodismo) e Hinduismo", "Cristianismo metodista e hinduismo"],
  ["Religiones animistas y populares y budismo", "Religiones tradicionales y budismo"]
]);

const visibleWordReplacements = [
  [/\bRio de la Plata\b/g, "R\u00edo de la Plata"],
  [/\bRio Parana\b/g, "R\u00edo Paran\u00e1"],
  [/\bLos Angeles\b/g, "Los \u00c1ngeles"],
  [/\bAtaques aereos\b/g, "Ataques a\u00e9reos"],
  [/\bataques aereos\b/g, "ataques a\u00e9reos"],
  [/\bAtaque aereo\b/g, "Ataque a\u00e9reo"],
  [/\bataque aereo\b/g, "ataque a\u00e9reo"],
  [/\bbahia\b/g, "bah\u00eda"],
  [/\bBahia\b/g, "Bah\u00eda"],
  [/\blinea\b/g, "l\u00ednea"],
  [/\bLinea\b/g, "L\u00ednea"],
  [/\bBelgica\b/g, "B\u00e9lgica"],
  [/\bGuantanamo\b/g, "Guant\u00e1namo"],
  [/\bConfrontacion\b/g, "Confrontaci\u00f3n"],
  [/\bconfrontacion\b/g, "confrontaci\u00f3n"],
  [/\bhistorico\b/g, "hist\u00f3rico"],
  [/\bhistorica\b/g, "hist\u00f3rica"],
  [/\bhistoricos\b/g, "hist\u00f3ricos"],
  [/\bhistoricas\b/g, "hist\u00f3ricas"],
  [/\bpolitico\b/g, "pol\u00edtico"],
  [/\bpolitica\b/g, "pol\u00edtica"],
  [/\bpoliticos\b/g, "pol\u00edticos"],
  [/\bpoliticas\b/g, "pol\u00edticas"],
  [/\bposicion\b/g, "posici\u00f3n"],
  [/\bcomparacion\b/g, "comparaci\u00f3n"],
  [/\bpresion\b/g, "presi\u00f3n"],
  [/\bintervencion\b/g, "intervenci\u00f3n"],
  [/\bIntervencion\b/g, "Intervenci\u00f3n"],
  [/\baccion\b/g, "acci\u00f3n"],
  [/\bAccion\b/g, "Acci\u00f3n"],
  [/\boperacion\b/g, "operaci\u00f3n"],
  [/\bOperacion\b/g, "Operaci\u00f3n"],
  [/\binsurreccion\b/g, "insurrecci\u00f3n"],
  [/\bInsurreccion\b/g, "Insurrecci\u00f3n"],
  [/\brebelion\b/g, "rebeli\u00f3n"],
  [/\bRebelion\b/g, "Rebeli\u00f3n"],
  [/\bexpedicion\b/g, "expedici\u00f3n"],
  [/\bExpedicion\b/g, "Expedici\u00f3n"],
  [/\bliberacion\b/g, "liberaci\u00f3n"],
  [/\bLiberacion\b/g, "Liberaci\u00f3n"],
  [/\bnavegacion\b/g, "navegaci\u00f3n"],
  [/\btactico\b/g, "t\u00e1ctico"],
  [/\btactica\b/g, "t\u00e1ctica"],
  [/\btacticas\b/g, "t\u00e1cticas"],
  [/\bsoberania\b/g, "soberan\u00eda"],
  [/\bcuraduria\b/g, "curadur\u00eda"],
  [/\bhabia\b/g, "hab\u00eda"],
  [/\bespecifica\b/g, "espec\u00edfica"],
  [/\bespecificas\b/g, "espec\u00edficas"],
  [/\bespecifico\b/g, "espec\u00edfico"],
  [/\bespecificos\b/g, "espec\u00edficos"],
  [/\bbusco\b/g, "busc\u00f3"],
  [/\bFacilito\b/g, "Facilit\u00f3"],
  [/\bfacilito\b/g, "facilit\u00f3"],
  [/\bconsolidacion\b/g, "consolidaci\u00f3n"],
  [/\bbrasilena\b/g, "brasile\u00f1a"],
  [/\bbrasileno\b/g, "brasile\u00f1o"],
  [/\banglo-frances\b/g, "anglo-franc\u00e9s"],
  [/\bConfederacion\b/g, "Confederaci\u00f3n"],
  [/\bconfederacion\b/g, "confederaci\u00f3n"],
  [/\bDeclaracion\b/g, "Declaraci\u00f3n"],
  [/\bdeclaracion\b/g, "declaraci\u00f3n"],
  [/\bdisolucion\b/g, "disoluci\u00f3n"],
  [/\bresolucion\b/g, "resoluci\u00f3n"],
  [/\brelacion\b/g, "relaci\u00f3n"],
  [/\bproteccion\b/g, "protecci\u00f3n"],
  [/\badministracion\b/g, "administraci\u00f3n"],
  [/\bparticipacion\b/g, "participaci\u00f3n"],
  [/\bautonomia\b/g, "autonom\u00eda"],
  [/\bdelimitacion\b/g, "delimitaci\u00f3n"],
  [/\bocupacion\b/g, "ocupaci\u00f3n"],
  [/\bOcupacion\b/g, "Ocupaci\u00f3n"],
  [/\bestrategico\b/g, "estrat\u00e9gico"],
  [/\bestrategica\b/g, "estrat\u00e9gica"],
  [/\bestrategicos\b/g, "estrat\u00e9gicos"],
  [/\blogisticos\b/g, "log\u00edsticos"],
  [/\bdiplomaticos\b/g, "diplom\u00e1ticos"],
  [/\bdiplomaticas\b/g, "diplom\u00e1ticas"],
  [/\bsimbolo\b/g, "s\u00edmbolo"],
  [/\bpoliticamente\b/g, "pol\u00edticamente"],
  [/\bclasico\b/g, "cl\u00e1sico"],
  [/\bAmerica\b/g, "Am\u00e9rica"],
  [/\bMexico\b/g, "M\u00e9xico"],
  [/\bAntartida\b/g, "Ant\u00e1rtida"],
  [/\bMediterraneo\b/g, "Mediterr\u00e1neo"],
  [/\bParana\b/g, "Paran\u00e1"],
  [/\bPersico\b/g, "P\u00e9rsico"],
  [/\bSinai\b/g, "Sina\u00ed"],
  [/\bPeninsula\b/g, "Pen\u00ednsula"],
  [/\bAfecto\b/g, "Afect\u00f3"],
  [/\bReforzo\b/g, "Reforz\u00f3"],
  [/\bMostro\b/g, "Mostr\u00f3"],
  [/\bAumento\b/g, "Aument\u00f3"],
  [/\bAltero\b/g, "Alter\u00f3"],
  [/\bIncidio\b/g, "Incidi\u00f3"],
  [/\bInfluyo\b/g, "Influy\u00f3"],
  [/\bContribuyo\b/g, "Contribuy\u00f3"],
  [/\bevolucion\b/g, "evoluci\u00f3n"],
  [/\bTransformo\b/g, "Transform\u00f3"],
  [/\bDestruyo\b/g, "Destruy\u00f3"],
  [/\bPermitio\b/g, "Permiti\u00f3"],
  [/\bQuedo\b/g, "Qued\u00f3"],
  [/\bPresiono\b/g, "Presion\u00f3"],
  [/\bAbro\b/g, "Abri\u00f3"],
  [/\bInvadio\b/g, "Invadi\u00f3"],
  [/\bAtaco\b/g, "Atac\u00f3"],
  [/\bAmplio\b/g, "Ampli\u00f3"],
  [/\bConsolido\b/g, "Consolid\u00f3"],
  [/\bEnfrento\b/g, "Enfrent\u00f3"],
  [/\bIntegro\b/g, "Integr\u00f3"],
  [/\bAnticipo\b/g, "Anticip\u00f3"],
  [/\bEstallo\b/g, "Estall\u00f3"],
  [/\bDesencadeno\b/g, "Desencaden\u00f3"],
  [/\bSe desarrollo\b/g, "Se desarroll\u00f3"],
  [/\bSe convirtio\b/g, "Se convirti\u00f3"],
  [/\bInvasion\b/g, "Invasi\u00f3n"],
  [/\bCampana\b/g, "Campa\u00f1a"],
  [/\bcampana\b/g, "campa\u00f1a"],
  [/\bCampanas\b/g, "Campa\u00f1as"],
  [/\bcampanas\b/g, "campa\u00f1as"],
  [/\bAccion\b/g, "Acci\u00f3n"],
  [/\bPacificacion\b/g, "Pacificaci\u00f3n"],
  [/\bAfrica\b/g, "\u00c1frica"],
  [/\bAtlantico\b/g, "Atl\u00e1ntico"],
  [/\bPacifico\b/g, "Pac\u00edfico"],
  [/\bIndico\b/g, "\u00cdndico"],
  [/\bAntartico\b/g, "Ant\u00e1rtico"],
  [/\bPeru\b/g, "Per\u00fa"],
  [/\bAfganistan\b/g, "Afganist\u00e1n"],
  [/\bPakistan[i\u00ed](?![\p{L}\p{M}])/giu, "pakistan\u00ed"],
  [/\bPakistan(?![\p{L}\p{M}])/gu, "Pakist\u00e1n"],
  [/\bTaiwan\b/g, "Taiw\u00e1n"],
  [/\bLibano\b/g, "L\u00edbano"],
  [/\bPaises Bajos\b/g, "Pa\u00edses Bajos"],
  [/\bdanos\b/g, "da\u00f1os"],
  [/\bnauticas\b/g, "n\u00e1uticas"],
  [/\bsomali\b/g, "somal\u00ed"],
  [/\bsomalies\b/g, "somal\u00edes"],
  [/\bIslamico\b/g, "Isl\u00e1mico"],
  [/\bislamico\b/g, "isl\u00e1mico"]
];

const enumLikeVisibleKeys = new Set([
  "active",
  "category",
  "categoryKey",
  "conflictType",
  "continent",
  "curationPriority",
  "curationStatus",
  "dataConfidence",
  "role",
  "scale",
  "scope",
  "source",
  "status",
  "type"
]);

export function isTechnicalIdentifier(value) {
  return TECHNICAL_IDENTIFIER_RE.test(String(value || "").trim());
}

export function applyVisibleStringReplacements(value, { includeWordReplacements = true } = {}) {
  if (typeof value !== "string") {
    return value;
  }
  const repaired = repairMojibake(value);
  const exact = visibleStringReplacements.get(repaired) || visibleStringReplacements.get(value) || repaired;
  if (!includeWordReplacements) {
    return exact;
  }
  return visibleWordReplacements.reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement),
    exact
  );
}

function normalizeVisibleKey(value) {
  return String(value || "")
    .replace(/\s*\([^)]*\)\s*$/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const canonicalOrganizationAbbreviations = new Map([
  ["organizacion de las naciones unidas", "ONU"],
  ["organizacion de los estados americanos", "OEA"],
  ["organizacion de paises exportadores de petroleo", "OPEP"],
  ["organizacion mundial de aduanas", "OMA"],
  ["organizacion mundial de la salud", "OMS"],
  ["organizacion mundial del comercio", "OMC"],
  ["organizacion meteorologica mundial", "OMM"],
  ["organizacion para la prohibicion de armas quimicas", "OPAQ"],
  ["organizacion del tratado del atlantico norte", "OTAN"],
  ["otan", "OTAN"],
  ["agencia internacional de energia atomica", "OIEA"],
  ["fondo monetario internacional", "FMI"],
  ["banco internacional de reconstruccion y fomento", "BIRF"],
  ["union internacional de telecomunicaciones", "UIT"],
  ["union europea", "UE"],
  ["union africana", "UA"],
  ["organismo multilateral de garantia de inversiones", "OMGI"],
  ["tratado de no proliferacion nuclear", "TNP"],
  ["asociacion internacional de fomento", "AIF"],
  ["centro internacional de arreglo de diferencias relativas a inversiones", "CIADI"],
  ["organizacion hidrografica internacional", "OHI"],
  ["organizacion internacional de proteccion civil", "OIPC"],
  ["organizacion para la cooperacion islamica", "OCI"],
  ["banco asiatico de desarrollo", "BAsD"],
  ["grupo de abastecedores nucleares", "GSN"],
  ["consejo de europa", "CdE"],
  ["organizacion para la cooperacion y el desarrollo economico", "OCDE"],
  ["regimen de control de tecnologia misilistica", "RCTM"],
  ["comunidad del caribe", "CARICOM"],
  ["foro regional de la asean", "ARF"]
]);

export function normalizeVisibleOrganizationEntry(value) {
  if (!value || typeof value !== "object") {
    return value;
  }
  if (typeof value.name !== "string" && typeof value.abbreviation !== "string") {
    return value;
  }

  const name = applyVisibleStringReplacements(value.name);
  const abbreviation = applyVisibleStringReplacements(value.abbreviation || "");
  const canonicalAbbreviation = canonicalOrganizationAbbreviations.get(normalizeVisibleKey(name));
  const normalized = {
    ...value,
    name
  };

  if (canonicalAbbreviation) {
    normalized.abbreviation = canonicalAbbreviation;
  } else if (abbreviation) {
    normalized.abbreviation = abbreviation;
  }

  return normalized;
}

function normalizeTechnicalNamedObject(value) {
  const replacedName = applyVisibleStringReplacements(value.name);
  if (typeof replacedName === "string" && !isTechnicalIdentifier(replacedName)) {
    return normalizeVisibleOrganizationEntry({ ...value, name: replacedName });
  }
  const abbreviation = applyVisibleStringReplacements(value.abbreviation || "");
  if (typeof abbreviation === "string" && abbreviation && !isTechnicalIdentifier(abbreviation)) {
    return normalizeVisibleOrganizationEntry({ ...value, name: abbreviation });
  }
  return null;
}

// Only the synthetic markers can lag behind the sourced single-year hierarchy.
const datedNotices = new Map([
  ["Combate de Buenavista", ["Guerra del Pacífico", "Tacna, Perú", 1880, 1838]],
  ["Combate de El Manzano", ["Guerra del Pacífico", "Lurin, Perú", 1880, 1838]],
  ["Batalla de Cheonpyeong", ["Guerra de Corea", "Península coreana", 1950, 1951]],
  ["Batalla de la borne 233", ["Crisis de Bizerta de 1961", "Garet al Hamel, frontera sahariana de Túnez", 1961, 1973]],
  ["Ofensiva de Esmara-Tifariti", ["Guerra del Sahara Occidental", "Esmara y Tifariti, Sahara Occidental", 1984, 1983]]
]);

export function normalizeVisibleValue(value, path = []) {
  if (typeof value === "string") {
    const lastKey = String(path.at(-1) || "");
    if (lastKey === "url" || HTTP_URL_RE.test(value.trim())) {
      return value;
    }
    const replaced = applyVisibleStringReplacements(value, {
      includeWordReplacements: !enumLikeVisibleKeys.has(lastKey)
    });
    return isTechnicalIdentifier(replaced) ? null : replaced;
  }
  if (Array.isArray(value)) {
    return value.map((item, index) => normalizeVisibleValue(item, path.concat(String(index)))).filter(item => item !== null);
  }
  if (!value || typeof value !== "object") {
    return value;
  }
  if (typeof value.name === "string" && isTechnicalIdentifier(applyVisibleStringReplacements(value.name))) {
    return normalizeTechnicalNamedObject(value);
  }
  const normalizedObject = normalizeVisibleOrganizationEntry(value);
  const visible = Object.fromEntries(
    Object.entries(normalizedObject)
      .map(([key, item]) => [key, normalizeVisibleValue(item, path.concat(key))])
      .filter(([, item]) => item !== null)
  );
  const oldStart = visible.chronology?.length === 1 ? visible.chronology[0]?.year : null;
  // An attack is not a treaty. Remove only the autogenerated closure notice.
  if ((visible.name || visible.pageTitle) === "Ataque a Pearl Harbor" && visible.curationBatch === "9c-pearl-harbor" &&
      visible.startYear === 1941 && visible.endYear === 1941 && visible.region === "Pearl Harbor, Oahu, Hawái" &&
      Array.isArray(visible.treaties) && visible.treaties.length === 1 &&
      visible.treaties[0] === "Cierre o arreglo posterior pendiente de curaduría específica (1941)") {
    visible.treaties = [];
  }
  const afghanistan = visible.war === "Guerra de Afganistán";
  const joybar = afghanistan && visible.name === "Batalla de Joybar" && visible.region === "Kapisa, Afganistán" && visible.startYear === 2011;
  const khaz = afghanistan && visible.name === "Batalla de Khaz Oruzgan" && visible.region === "Uruzgan, Afganistán" && visible.startYear === 2008;
  const junon = visible.name === "Combate naval de la Junon contra la Fox (1778)" &&
    visible.region === "Atlántico frente a Brest, Francia" && visible.war === "Guerra de Independencia de Estados Unidos" &&
    visible.startYear === 1778;
  const rule = visible.name && datedNotices.get(visible.name);
  const sourced = rule && visible.war === rule[0] && visible.region === rule[1] &&
    visible.startYear === rule[2] && visible.hierarchySources?.length > 0;
  const obsoleteYear = joybar ? 2001 : khaz ? 2010 : junon ? 1809 : sourced ? rule[3] : null;
  // Only replace the identified legacy and replay templates. Hierarchy is not evidence of motive.
  if ((joybar || khaz) && visible.startYear === visible.endYear && Array.isArray(visible.hierarchySources) && visible.hierarchySources.some(source =>
    source?.url === (joybar ? "https://www.defense.gouv.fr/de/node/6167" :
      "https://www.awm.gov.au/visit/exhibitions/against-all-odds/troy-simmonds"))) {
    const template = (year, war, area) =>
      `Acción militar de ${year} vinculada a ${war}, centrada en control territorial, rutas, posiciones o fuerzas en ${area}.`;
    const regions = joybar ? ["Asia", "Europa", "América"] : ["Oceania", "América"];
    if (visible.cause === template(visible.startYear, visible.war, visible.region) ||
        regions.some(area => visible.cause === template(obsoleteYear, "Conflicto regional de " + area, area))) {
      visible.cause = joybar
        ? "Joybar, Kapisa (2011). El registro documenta una misión de seguridad durante una reunión local. La motivación del ataque requiere verificación."
        : "Khaz Oruzgan, Uruzgan (2008). Se documenta una emboscada a una patrulla. La motivación de los atacantes requiere verificación.";
    }
  }
  if (obsoleteYear !== null && visible.startYear === visible.endYear) {
    if (oldStart === obsoleteYear && visible.chronology[0].event === "Inicio registrado del conflicto o acción militar.") {
      visible.chronology[0].year = visible.startYear;
    }
    const closure = "Cierre o arreglo posterior pendiente de curaduría específica";
    if (Array.isArray(visible.treaties) && visible.treaties.length === 1 && visible.treaties[0] === `${closure} (${obsoleteYear})`) {
      visible.treaties[0] = `${closure} (${visible.endYear})`;
    }
  }
  return visible;
}
