(function(root){
  'use strict';
  const categories={
    '02':['Affidamento',2],'03':['Aggiornamento carta',2],'04':['Aggiornamento permesso',2],
    '05':['Attesa occupazione',2],'06':['Attesa acquisto cittadinanza',2],'07':['Asilo rinnovo',3],
    '09':['Soggiornanti UE di lungo periodo',3],'10':['Conversione',4],'11':['Duplicato carta',5],
    '12':['Duplicato permesso',5],'13':['Famiglia',5],'14':['Famiglia minore',5],
    '15':['Lavoro autonomo',6],'16':['Lavoro subordinato',6],'17':['Lavoro art. 27',7],
    '18':['Lavoro stagionale',14],'19':['Missione',14],'20':['Motivi religiosi',14],
    '21':['Residenza elettiva',14],'23':['Status apolidia rinnovo',16],'24':['Studio art. 39',15],
    '25':['Tirocinio / formazione professionale',9],'27':['Ricercatore',17],
    '28':['Ricercatore - ricerca lavoro',17],'29':['Ricercatore - mobilità',17],
    '30':['Studente - ricerca lavoro',17],'31':['Studente art. 39 bis',16],
    '32':['Alunno art. 39 bis',16],'33':['Tirocinante art. 39 bis',16]
  };
  const provinces='AG AL AN AO AR AP AT AV BA BL BN BG BI BO BZ BS BR CA CL CB CE CT CZ CH CO CS CR KR CN EN FM FE FI FG FC FR GE GO GR IM IS SP AQ LT LE LC LI LO LU MC MN MS MT ME MI MO MB NA NO NU OR PD PA PR PV PG PU PE PC PI PT PN PZ PO RG RA RC RE RI RN RM RO SA SS SV SI SR SO TA TE TR TO TP TN TV TS UD VA VE VB VC VR VV VI VT'.split(' ');
  const countries={GBR:'United Kingdom',DOM:'Dominican Republic',CZE:'Czech Republic',COD:'DR Congo',MKD:'North Macedonia',SVK:'Slovakia',ROU:'Romania',RWA:'Rwanda',RUS:'Russia',KNA:'Saint Kitts and Nevis',ESH:'Sahara Spagnolo (table label)',LCA:'Saint Lucia',SPM:'Saint Pierre and Miquelon',VCT:'Saint Vincent and the Grenadines',SLB:'Solomon Islands',WSM:'Samoa',ASM:'American Samoa',SMR:'San Marino',SHN:'Saint Helena',STP:'São Tomé and Príncipe',SYC:'Seychelles',SEN:'Senegal',SRB:'Serbia',SLE:'Sierra Leone',SGP:'Singapore',SYR:'Syria',SVN:'Slovenia',SOM:'Somalia',ESP:'Spain'};
  const yesNo=[['yes','Yes'],['no','No']];
  const sexes=[['F','Female'],['M','Male']];
  const categoryOptions=Object.keys(categories).sort().map(code=>[code,`${code} · ${categories[code][0]}`]);
  const provinceNames='Agrigento|Alessandria|Ancona|Aosta|Arezzo|Ascoli Piceno|Asti|Avellino|Bari|Belluno|Benevento|Bergamo|Biella|Bologna|Bolzano|Brescia|Brindisi|Cagliari|Caltanissetta|Campobasso|Caserta|Catania|Catanzaro|Chieti|Como|Cosenza|Cremona|Crotone|Cuneo|Enna|Fermo|Ferrara|Firenze|Foggia|Forlì Cesena|Frosinone|Genova|Gorizia|Grosseto|Imperia|Isernia|La Spezia|L’Aquila|Latina|Lecce|Lecco|Livorno|Lodi|Lucca|Macerata|Mantova|Massa|Matera|Messina|Milano|Modena|Monza e della Brianza|Napoli|Novara|Nuoro|Oristano|Padova|Palermo|Parma|Pavia|Perugia|Pesaro Urbino|Pescara|Piacenza|Pisa|Pistoia|Pordenone|Potenza|Prato|Ragusa|Ravenna|Reggio Calabria|Reggio Emilia|Rieti|Rimini|Roma|Rovigo|Salerno|Sassari|Savona|Siena|Siracusa|Sondrio|Taranto|Teramo|Terni|Torino|Trapani|Trento|Treviso|Trieste|Udine|Varese|Venezia|Verbania|Vercelli|Verona|Vibo Valentia|Vicenza|Viterbo'.split('|');
  const provinceOptions=provinces.map((code,index)=>[code,`${provinceNames[index]} (${code})`]).sort((left,right)=>left[1].localeCompare(right[1]));
  const sections=[];
  const fields=[];
  const always=()=>true;
  const eq=(key,value)=>data=>data[key]===value;
  const first=eq('stage','first');
  const card=eq('title','card');
  const family=data=>(card(data)&&first(data))||(data.stage==='conversion'&&data.destination==='13');
  const income=data=>data.income==='yes'||data.module2==='yes'||['05','09','15','16','18','21','27','28','29','30'].includes(data.category)||(data.category==='17'&&data.workCase!=='q')||(data.category==='25'&&data.trainingCase==='posting');
  const employee=data=>income(data)&&data.work==='employee';
  const self=data=>income(data)&&data.work==='self';
  function section(id,title,source,when=always,note=''){sections.push({id,title,source,when,note});}
  function field(sectionId,key,label,type='text',config={}){fields.push({section:sectionId,key,label,type,required:true,max:60,when:always,...config});}
  function select(sectionId,key,label,options,config={}){field(sectionId,key,label,'select',{options,...config});}
  function mapped(sectionId,key,label,module,n,type='text',config={}){field(sectionId,key,label,type,{module,n,...config});}
  function choice(sectionId,key,label,module,mapping,options,config={}){select(sectionId,key,label,options,{module,mapping,...config});}
  function flag(sectionId,key,label,module,n,config={}){mapped(sectionId,key,label,module,n,'select',{options:yesNo,format:value=>value==='yes'?'X':'Leave unmarked',...config});}
  section('application','Application','permeso1.pdf#page=1',always,'All categories from the uploaded table are available. Standard adult university study is the priority route; other procedures produce review drafts.');
  select('application','citizen','Citizenship group',[['nonEU','Non-EU'],['EU','EU / EEA / Swiss'],['unknown','Not sure']]);
  select('application','adult','Are you 18 or older?',yesNo);
  select('application','category','Permit category',categoryOptions);
  choice('application','stage','Request type',1,{first:8,renew:9,update:10,duplicate:11,conversion:12},[['first','First issue'],['renew','Renewal'],['update','Update'],['duplicate','Duplicate'],['conversion','Conversion']]);
  select('application','destination','Conversion destination',categoryOptions,{when:eq('stage','conversion')});
  choice('application','title','Document requested',1,{permit:14,card:15},[['permit','Permesso di soggiorno'],['card','Carta / long-term status (verify current form usage)']]);
  select('application','updateReason','Update reason',[['address','Domicile'],['childItaly','Child born in Italy'],['childAbroad','Child entered Italy'],['passport','Passport'],['personal','Personal details'],['photo','Photograph'],['multiple','Multiple changes']],{when:eq('stage','update')});
  select('application','studyRoute','Study route',[['standard','University study, art. 39'],['mobility','EU student mobility'],['unknown','Not sure']],{when:eq('category','24')});
  select('application','renewalNumber','Renewal number',[['1','First renewal'],['2','Later renewal']],{when:data=>data.category==='24'&&data.stage==='renew'});
  select('application','renewalConditions','Multi-year course, continuation and renewal duration confirmed?',yesNo,{when:data=>data.category==='24'&&data.stage==='renew',help:'Review study notes p.15 and confirm any exceptions with the university / patronato.'});
  select('application','workCase','Art. 27 subcase',[['a','Managers / specialist staff'],['b','University language lecturers'],['c','Professors / researchers'],['d','Translators / interpreters'],['e','Transferred domestic staff'],['i','Posted contract workers'],['l','Circus workers'],['m','Artistic / technical performance staff'],['n','Dancers / artists / musicians'],['o','Cultural / TV / film work'],['p','Professional sport'],['q','Accredited journalists'],['r','Youth exchange / au pair'],['rbis','Nurses'],['other','Other / uncertain']],{when:eq('category','17')});
  select('application','trainingCase','Training route',[['internship','Training project'],['course','Accredited vocational course'],['posting','Employer training / posting'],['unknown','Not sure']],{when:eq('category','25')});
  mapped('application','surname','Surname as on passport',1,3);
  mapped('application','givenName','Given names as on passport',1,4);
  mapped('application','province','Which province is your address in Italy in?',1,5,'select',{options:provinceOptions,help:'Choose the province for the Italian address you are giving in this application. A province includes several towns and cities; it is not the same as a region. For an address in Torino, choose Torino (TO). We put the two-letter code in your guide. If your province is missing, check the current kit table with a patronato rather than choosing a nearby one.'});
  mapped('application','city','Which city or town is that address in?',1,6,'text',{max:30,help:'Enter the Italian municipality (comune) of the same address, for example TORINO. Do not enter the street, neighbourhood or your home-country city. A town in the province of Torino may have a different name: use the municipality of your actual address, not automatically TORINO.'});
  select('application','previous','Previous / reference permit held?',yesNo,{when:first});
  const previous=data=>!first(data)||data.previous==='yes';
  mapped('application','previousNumber','Previous / reference permit number',1,18,'text',{max:14,when:previous});
  mapped('application','previousCategory','Previous / reference category',1,19,'select',{options:categoryOptions,when:previous});
  mapped('application','previousExpiry','Previous permit expiry',1,20,'date',{when:previous});
  section('identity','Personal details & identity','permeso1.pdf#page=2');
  mapped('identity','taxCode','Codice fiscale (if held)',1,31,'text',{required:false,max:16,pattern:'^[A-Z0-9]{16}$'});
  mapped('identity','marital','Civil status',1,32,'select',{options:[['A','A · Stato libero'],['B','B · Married']],help:'Note (i) provides these two codes only. Ask for clarification if your status is uncertain.'});
  mapped('identity','sex','Sex on identity document',1,33,'select',{options:sexes});
  mapped('identity','birthDate','Date of birth',1,34,'date',{past:true});
  mapped('identity','birthCountry','Country of birth code',1,35,'country');
  mapped('identity','citizenship','Citizenship country code',1,36,'country');
  mapped('identity','refugee','Refugee status',1,37,'select',{options:yesNo,format:value=>value==='yes'?'X in SI':'X in NO'});
  mapped('identity','birthCity','City of birth',1,38);
  choice('identity','document','Identity document',1,{passport:40,other:41},[['passport','Passport'],['other','Other equivalent document']]);
  mapped('identity','documentCode','Equivalent document code (table 4)',1,42,'text',{max:2,when:eq('document','other'),help:'Table 4 is absent from the uploads. Any entered code remains unverified.'});
  mapped('identity','documentOther','Other document description (where applicable)',1,43,'text',{max:30,required:false,when:eq('document','other')});
  mapped('identity','documentNumber','Identity document number',1,44,'text',{max:14});
  mapped('identity','documentExpiry','Identity document valid until',1,45,'date');
  mapped('identity','issuer','Issuing authority code (table 5)',1,46,'text',{max:2,when:eq('document','other'),help:'Note (m) concerns non-passport documents. Table 5 is absent; no authority code is inferred.'});
  section('entry','Entry & visa','permeso1.pdf#page=2',first,'Note (n): first application only. Copy the visa exactly; its type, entries and duration are not inferred.');
  mapped('entry','entryDate','Entry date into Italy',1,48,'date',{past:true});
  mapped('entry','border','Border / entry point',1,49,'text',{max:30});
  select('entry','hasVisa','Was an entry visa issued?',yesNo);
  const visa=eq('hasVisa','yes');
  mapped('entry','visaNumber','Visa number',1,50,'text',{max:8,when:visa});
  mapped('entry','visaType','Visa type as printed',1,51,'text',{max:2,when:visa});
  choice('entry','visaEntries','Visa entries',1,{single:52,multiple:53},[['single','Single'],['multiple','Multiple'],['other','Other / unclear']],{when:visa});
  mapped('entry','visaReason','Visa annotations / purpose',1,54,'text',{when:visa});
  mapped('entry','visaDuration','Visa duration in days as printed',1,55,'number',{max:3,min:1,limit:999,when:visa});
  mapped('entry','visaFrom','Visa valid from',1,56,'date',{when:visa});
  mapped('entry','visaUntil','Visa valid until',1,57,'date',{when:visa});
  section('address','Address & communications','permeso1.pdf#page=3');
  mapped('address','street','What is the street name at that address?',1,68,'text',{help:'Enter the full street name, for example VIA ROMA or PIAZZA CASTELLO. Put the building number in the next field.'});
  mapped('address','streetNumber','Building number',1,69,'text',{max:5,pattern:'^[0-9]{1,5}$',help:'For VIA ROMA 10/B, enter 10 here and B in the next field. This is the building number, not your apartment number. If your address has no number or a different format, ask for help instead of inventing a number.'});
  field('address','streetLetter','Letter after the building number (if any)','text',{max:4,required:false,help:'For 10/B, enter B. If your building number is simply 10, leave this empty.'});
  mapped('address','stairs','Staircase or building entrance (optional)',1,70,'text',{max:5,required:false,help:'The Italian form calls this SCALA. Enter the identifying letter or number, such as A, only if it is part of your address. Otherwise leave it empty.'});
  mapped('address','apartment','Apartment number (optional)',1,71,'text',{max:4,required:false,help:'The Italian form calls this INTERNO. Enter your apartment’s identifier, if there is one. This is not the floor number. Otherwise leave it empty.'});
  mapped('address','postal','Postal code of this address (CAP)',1,72,'text',{max:5,pattern:'^[0-9]{5}$',help:'Enter the five-digit postal code for this exact address. You can find it on address documents or confirm it with your host or accommodation provider. Do not assume every street in the same city has the same code.'});
  mapped('address','email','Email (optional)',1,73,'email',{required:false});
  mapped('address','phone','Italian landline (optional)',1,74,'tel',{max:17,required:false,help:'Copy the prefix and number into their separate original-form boxes.'});
  mapped('address','mobile','Italian mobile (optional)',1,75,'tel',{max:17,required:false});
  select('address','mailDifferent','Should official letters be sent to a different address?',yesNo,{help:'Choose No if you want letters sent to the Italian address above. Choose Yes only if you have arranged to receive them elsewhere. We then ask for that address and who will receive the letters. Note (q): the original section 8 stays blank when the address is the same.'});
  const mail=eq('mailDifferent','yes');
  mapped('address','mailCare','Care of: person / organisation',1,77,'text',{when:mail});
  mapped('address','mailProvince','Communication province',1,78,'select',{options:provinceOptions,when:mail});
  mapped('address','mailCity','Communication comune',1,79,'text',{max:30,when:mail});
  mapped('address','mailStreet','Communication street',1,80,'text',{when:mail});
  mapped('address','mailNumber','Communication street number',1,81,'text',{max:5,pattern:'^[0-9]{1,5}$',when:mail});
  field('address','mailLetter','Communication number suffix','text',{max:4,required:false,when:mail});
  mapped('address','mailStairs','Communication staircase',1,82,'text',{max:5,required:false,when:mail});
  mapped('address','mailApartment','Communication apartment',1,83,'text',{max:4,required:false,when:mail});
  mapped('address','mailPostal','Communication CAP',1,84,'text',{max:5,pattern:'^[0-9]{5}$',when:mail});
  section('travel','Travel document renewal','permeso1.pdf#page=3');
  select('travel','renewTravel','Also renewing a travel document?',yesNo);
  choice('travel','travelType','Travel document type',1,{foreigner:59,stateless:60,refugee:61},[['foreigner','Foreigner travel title'],['stateless','Stateless travel title'],['refugee','Refugee travel document']],{when:eq('renewTravel','yes')});
  choice('travel','travelDuration','Renewal period',1,{'1':63,'2':64},[['1','1 year'],['2','2 years']],{when:eq('renewTravel','yes'),help:'Note (o): may not exceed residence-permit duration. Check eligibility and separate payment.'});
  section('housing','Housing & residence history','permeso1.pdf#page=4',data=>card(data)||family(data),'Notes (s), (t): housing for card issuance / family conversion; residence history only for a card. Current applicability requires review.');
  mapped('housing','housingDate','Housing suitability certificate date',1,87,'date',{when:family,past:true});
  choice('housing','housingAuthority','Certificate issuer',1,{comune:88,asl:91},[['comune','Comune'],['asl','ASL']],{when:family});
  mapped('housing','housingProvince','Issuing comune province',1,89,'select',{options:provinceOptions,when:data=>family(data)&&data.housingAuthority==='comune'});
  mapped('housing','housingComune','Issuing comune',1,90,'text',{max:30,when:data=>family(data)&&data.housingAuthority==='comune'});
  mapped('housing','aslProvince','ASL province',1,92,'select',{options:provinceOptions,when:data=>family(data)&&data.housingAuthority==='asl'});
  mapped('housing','aslName','ASL name',1,93,'text',{max:30,when:data=>family(data)&&data.housingAuthority==='asl'});
  select('housing','historyCount','Addresses in the last six years',[['1','1'],['2','2'],['3','3'],['4','4'],['more','More than 4 (continuation needs review)']],{when:card});
  for(let index=0;index<4;index++){
    const when=data=>card(data)&&(data.historyCount==='more'||Number(data.historyCount)>index);
    mapped('housing',`historyProvince${index}`,`Address ${index+1}: province`,1,96+index*3,'select',{options:provinceOptions,when});
    mapped('housing',`historyCity${index}`,`Address ${index+1}: comune`,1,97+index*3,'text',{max:30,when});
    mapped('housing',`historyStreet${index}`,`Address ${index+1}: street`,1,98+index*3,'text',{when});
  }
  mapped('housing','residenceProvince','Current residence province',1,109,'select',{options:provinceOptions,when:card});
  mapped('housing','residenceCity','Current residence comune',1,110,'text',{max:30,when:card});
  mapped('housing','residenceStreet','Current residence address',1,111,'text',{when:card});
  choice('housing','linkedSpouse','Application linked to spouse?',1,{yes:114,no:115},yesNo,{when:card});
  choice('housing','linkedParent','Application linked to parent?',1,{yes:117,no:118},yesNo,{when:card});
  section('family','Family members','permeso1.pdf#page=5',always,'The scan provides five slots for dependent children under 14 legally staying in Italy, including adopted / foster children. Current minor-permit procedures require verification.');
  mapped('family','dependents','Cohabiting dependents: total',1,120,'number',{max:2,min:0,limit:99,when:family});
  flag('family','dependentSpouse','Dependent spouse?',1,122,{when:family});
  flag('family','dependentChildren','Dependent children?',1,123,{when:family});
  mapped('family','dependentChildCount','Dependent children: count',1,124,'number',{max:2,min:1,limit:99,when:data=>family(data)&&data.dependentChildren==='yes'});
  flag('family','dependentOther','Other dependent relatives?',1,125,{when:family});
  mapped('family','relationship','Other relationship',1,126,'text',{max:12,when:data=>family(data)&&data.dependentOther==='yes'});
  select('family','spouseDetails','Include spouse details in section 11?',yesNo,{help:'Required when declaring a dependent spouse in section 10; other cases need applicability review.'});
  select('family','children','Children to declare in section 12',[['0','None'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['more','More than 5 (continuation needs review)']]);
  function person(prefix,start,when,label){
    mapped('family',prefix+'Surname',label+': surname',1,start,'text',{when});
    mapped('family',prefix+'Name',label+': given names',1,start+1,'text',{when});
    mapped('family',prefix+'Sex',label+': sex',1,start+2,'select',{options:sexes,when});
    mapped('family',prefix+'Birth',label+': birth date',1,start+3,'date',{past:true,when});
    mapped('family',prefix+'Country',label+': birth country code',1,start+4,'country',{when});
    mapped('family',prefix+'Citizenship',label+': citizenship code',1,start+5,'country',{when});
    mapped('family',prefix+'City',label+': birth city',1,start+6,'text',{when});
  }
  person('spouse',129,data=>data.spouseDetails==='yes'||(family(data)&&data.dependentSpouse==='yes'),'Spouse');
  [137,145,152,160,167].forEach((start,index)=>person(`child${index}`,start,data=>data.children==='more'||Number(data.children)>index,`Child ${index+1}`));
  section('work','Work & Modulo 2','permeso2.pdf#page=1');
  select('work','income','Do you receive income?',yesNo,{help:'Note (f): Modulo 2 for income recipients; some category sheets also expressly require it.'});
  select('work','module2','Modulo 2 required by your advisor for another reason?',yesNo);
  choice('work','work','Activity',2,{employee:4,self:5,other:6},[['employee','Employee'],['self','Self-employed'],['other','Other / no current employment']],{when:income});
  choice('work','contract','Employment contract',2,{permanent:8,fixed:9,seasonal:10},[['permanent','Permanent'],['fixed','Fixed term'],['seasonal','Seasonal'],['other','Other']],{when:employee});
  mapped('work','contractMonths','Contract months (if stated)',2,11,'number',{max:2,min:1,limit:99,required:false,when:data=>employee(data)&&data.contract!=='permanent'});
  mapped('work','contractOther','Other contract description',2,12,'text',{max:28,when:data=>employee(data)&&data.contract==='other'});
  mapped('work','contractDays','Contract days (if stated)',2,13,'number',{max:3,min:1,limit:999,required:false,when:data=>employee(data)&&data.contract!=='permanent'});
  choice('work','selfRole','Self-employed role',2,{owner:15,partner:16,professional:17,other:18},[['owner','Owner'],['partner','Partner'],['professional','Professional'],['other','Other']],{when:self});
  mapped('work','occupation','Occupation / duties',2,19,'text',{max:30,when:income});
  choice('work','employer','Employer type',2,{company:21,person:26},[['company','Legal entity'],['person','Individual']],{when:employee});
  const company=data=>employee(data)&&data.employer==='company';
  const individual=data=>employee(data)&&data.employer==='person';
  mapped('work','companyName','Employer company name',2,22,'text',{when:company});
  select('work','employerIdType','Employer identifier',[['tax','Codice fiscale'],['vat','Partita IVA']],{when:employee});
  mapped('work','companyTax','Company tax code',2,23,'text',{max:16,when:data=>company(data)&&data.employerIdType==='tax'});
  mapped('work','companyVat','Company VAT number',2,24,'text',{max:16,when:data=>company(data)&&data.employerIdType==='vat'});
  mapped('work','companyInps','Company INPS number (if applicable)',2,25,'text',{max:10,required:false,when:company});
  mapped('work','employerPermit','Individual employer permit (if held)',2,27,'text',{max:13,required:false,when:individual});
  mapped('work','employerSurname','Employer surname',2,28,'text',{when:individual});
  mapped('work','employerName','Employer given names',2,29,'text',{when:individual});
  mapped('work','employerBirth','Employer birth date',2,30,'date',{past:true,when:individual});
  mapped('work','employerTax','Employer tax code',2,31,'text',{max:16,when:data=>individual(data)&&data.employerIdType==='tax'});
  mapped('work','employerVat','Employer VAT number',2,32,'text',{max:16,when:data=>individual(data)&&data.employerIdType==='vat'});
  select('work','residenceContract','Residence contract evidence',[['signed','Signed at Sportello Unico'],['sent','Sent to Sportello Unico'],['both','Signed and sent'],['none','Not held / not applicable']],{when:employee});
  const signed=data=>employee(data)&&['signed','both'].includes(data.residenceContract);
  const sent=data=>employee(data)&&['sent','both'].includes(data.residenceContract);
  mapped('work','contractProvince','Signing Prefettura / UTG province',2,35,'select',{options:provinceOptions,when:signed});
  mapped('work','contractDate','Date signed',2,36,'date',{past:true,when:signed});
  mapped('work','sentProvince','Receiving Prefettura / UTG province',2,38,'select',{options:provinceOptions,when:sent});
  mapped('work','registeredPost','Registered mail number',2,39,'text',{max:13,when:sent});
  mapped('work','sentDate','Date sent',2,40,'date',{past:true,when:sent});
  section('business','Self-employment','permeso2.pdf#page=2',self);
  mapped('business','businessName','Business name',2,42);
  mapped('business','businessTax','Business tax code',2,43,'text',{max:16});
  mapped('business','businessVat','VAT number (if applicable)',2,44,'text',{max:16,required:false});
  mapped('business','businessInps','INPS registration (if applicable)',2,45,'text',{max:10,required:false});
  select('business','hasChamber','Registered with C.C.I.A.A.?',yesNo);
  mapped('business','chamberProvince','C.C.I.A.A. province',2,46,'select',{options:provinceOptions,when:eq('hasChamber','yes')});
  mapped('business','chamberNumber','Chamber registration number',2,47,'text',{max:10,when:eq('hasChamber','yes')});
  mapped('business','chamberDate','Chamber registration date',2,48,'date',{past:true,when:eq('hasChamber','yes')});
  select('business','hasRegister','Professional register membership?',yesNo);
  mapped('business','register','Professional category / register',2,49,'text',{max:22,when:eq('hasRegister','yes')});
  mapped('business','registerDate','Professional registration date',2,50,'date',{past:true,when:eq('hasRegister','yes')});
  section('earnings','Income & employment centre','permeso2.pdf#page=2',income);
  flag('earnings','annual','Declare annual income?',2,52);
  mapped('earnings','annualAmount','Annual euros',2,53,'money',{max:11,when:eq('annual','yes')});
  mapped('earnings','taxYear','Last tax return year (if filed)',2,54,'number',{max:4,min:1900,limit:2100,required:false});
  [[55,'Unico persone fisiche'],[56,'Unico società di persone'],[57,'Unico società di capitale'],[58,'Unico enti non commerciali'],[59,'CUD'],[60,'Payslip'],[61,'INPS payment slip']].forEach(([number,label])=>flag('earnings',`proof${number}`,`Include ${label}?`,2,number));
  mapped('earnings','monthlyAmount','Monthly euros from payslip / INPS evidence',2,62,'money',{max:9,when:data=>data.proof60==='yes'||data.proof61==='yes'});
  flag('earnings','newSelf','Self-employment began this calendar year?',2,63,{when:self});
  select('earnings','employmentCentre','Registered with Centro per l’impiego?',yesNo);
  mapped('earnings','centreDate','Employment centre registration date',2,65,'date',{past:true,when:eq('employmentCentre','yes')});
  mapped('earnings','centreProvince','Employment centre province',2,66,'select',{options:provinceOptions,when:eq('employmentCentre','yes')});
  mapped('earnings','centreCity','Employment centre city',2,67,'text',{when:eq('employmentCentre','yes')});
  mapped('earnings','centreDistrict','Circoscrizione code',2,68,'text',{max:4,when:eq('employmentCentre','yes')});
  section('finish','Attachments & final counts','permeso1.pdf#page=1',always,'Complete section 2 last, after all forms and A4 copies are ready. Count physical sheets; do not infer the total from PDF pages.');
  mapped('finish','sheets','Total physical sheets (forms + attachments)',1,25,'number',{max:2,min:1,limit:99,required:false});
  mapped('finish','signDate','Date of signing the original kit',1,28,'date');
  select('finish','paymentChecked','Current payment amount / exemptions confirmed?',yesNo);
  field('finish','paymentAmount','Confirmed payment-slip amount in euros','money',{max:11,when:eq('paymentChecked','yes')});
  select('finish','paymentAddressSame','Payment-slip residence same as Italian contact address?',yesNo);
  field('finish','paymentResidence','Payment-slip residence street / number','text',{when:eq('paymentAddressSame','no')});
  field('finish','paymentCity','Payment-slip locality / province','text',{when:eq('paymentAddressSame','no')});
  field('finish','paymentPostal','Payment-slip CAP','text',{max:5,pattern:'^[0-9]{5}$',when:eq('paymentAddressSame','no')});
  const activeFields=data=>fields.filter(item=>sections.find(sectionItem=>sectionItem.id===item.section).when(data)&&item.when(data));
  const clean=value=>String(value??'').trim();
  function today(){const date=new Date();return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
  function validation(data,sectionId){
    const errors=[];
    const error=(item,message)=>errors.push({key:item.key,message:`${item.label}: ${message}`});
    for(const item of activeFields(data).filter(item=>!sectionId||item.section===sectionId)){
      const value=clean(data[item.key]);
      if(!value){if(item.required)error(item,'answer required.');continue;}
      if(item.type==='select'&&!item.options.some(option=>option[0]===value))error(item,'choose a listed option.');
      if(!['select','date','country'].includes(item.type)&&value.length>item.max)error(item,`exceeds ${item.max} available characters. Do not truncate identity details; seek assistance.`);
      if(item.pattern&&!new RegExp(item.pattern).test(value.toUpperCase()))error(item,'invalid format.');
      if(item.type==='country'&&!/^[A-Za-z]{3}$/.test(value))error(item,'enter a three-letter kit code.');
      if(item.type==='number'&&(!/^\d+$/.test(value)||Number(value)<item.min||Number(value)>item.limit))error(item,`enter an integer from ${item.min} to ${item.limit}.`);
      if(item.type==='money'&&!/^\d{1,8}([.,]\d{1,2})?$/.test(value))error(item,'enter euros without thousands separators.');
      if(item.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))error(item,'invalid email.');
      if(item.type==='tel'&&!/^\+?[0-9 /-]{5,17}$/.test(value))error(item,'invalid telephone number.');
      if(item.type==='date'){
        const date=new Date(value+'T12:00:00');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(date.getTime())||date.toISOString().slice(0,10)!==value||(item.past&&value>today()))error(item,'enter a valid'+(item.past?' past or present':'')+' date.');
      }
    }
    if((!sectionId||sectionId==='entry')&&first(data)&&data.hasVisa==='yes'&&data.visaFrom&&data.visaUntil&&data.visaUntil<data.visaFrom)errors.push({key:'visaUntil',message:'Visa end must not precede its start.'});
    if((!sectionId||sectionId==='identity')&&data.birthDate&&data.adult==='yes'){
      const birthday=new Date(data.birthDate+'T12:00:00');birthday.setFullYear(birthday.getFullYear()+18);
      if(birthday>new Date())errors.push({key:'birthDate',message:'Birth date does not match the adult answer.'});
    }
    if((!sectionId||sectionId==='work')&&employee(data)&&['fixed','seasonal'].includes(data.contract)&&!clean(data.contractMonths)&&!clean(data.contractDays))errors.push({key:'contractMonths',message:'Enter documented contract duration in months or days.'});
    if(!sectionId||sectionId==='family'){
      for(let index=0;index<5;index++){
        if(!(data.children==='more'||Number(data.children)>index))continue;
        const date=data[`child${index}Birth`];
        if(date){const cutoff=new Date(date+'T12:00:00');cutoff.setFullYear(cutoff.getFullYear()+14);if(cutoff<=new Date())errors.push({key:`child${index}Birth`,message:'Scanned section 12 is for children under 14. Verify the separate procedure for this child.'});}
      }
      if(family(data)&&data.dependents){
        const declared=(data.dependentSpouse==='yes'?1:0)+(data.dependentChildren==='yes'?Number(data.dependentChildCount||0):0)+(data.dependentOther==='yes'?1:0);
        if(Number(data.dependents)<declared)errors.push({key:'dependents',message:'Total dependents is smaller than declared family members.'});
      }
    }
    return errors;
  }
  function gaps(data){
    const result=[];
    if(data.citizen!=='nonEU')result.push('EU / EEA / Swiss or uncertain citizenship: the yellow-kit procedure is not established for this applicant.');
    if(data.adult!=='yes')result.push('Minor applicant: current representation, signatures and procedure require verification.');
    if(data.category!=='24'||!['first','renew'].includes(data.stage)||data.title!=='permit')result.push('Current eligibility, attachment completeness and submission channel for this category / request combination are not verified end to end.');
    if(data.category==='24'&&data.studyRoute!=='standard')result.push('Student mobility / uncertain course: confirm route, academic evidence and visa exemption.');
    if(data.category==='24'&&data.stage==='renew'&&data.renewalConditions!=='yes')result.push('Study renewal conditions / exceptions need confirmation.');
    if(first(data)&&data.hasVisa!=='yes')result.push('No entry visa: establish the exemption and visa-field handling with the competent office.');
    if(first(data)&&data.hasVisa==='yes'&&data.visaEntries==='other')result.push('The form only offers single / multiple entry boxes; verify your visa notation.');
    if(data.document==='other')result.push('Uploaded tables 4 and 5 are missing: equivalent-document and issuing-authority codes remain unverified.');
    if(data.documentExpiry&&data.documentExpiry<today())result.push('Identity document has expired; verify acceptable valid documentation.');
    for(const item of activeFields(data).filter(item=>item.type==='country'))if(clean(data[item.key])&&!countries[clean(data[item.key]).toUpperCase()])result.push(`${item.label}: ${clean(data[item.key]).toUpperCase()} is outside the legible country-table excerpt; verify table 3.`);
    if(data.refugee==='yes')result.push('Refugee status: check applicable route, documentation and fee exemptions.');
    if(data.renewTravel==='yes')result.push('Travel-document renewal: check entitlement, fees and maximum duration.');
    if(data.children&&data.children!=='0')result.push('Children: the scan uses under-14 slots; current individual-permit, signature and payment requirements must be checked.');
    if(data.children==='more'||data.historyCount==='more')result.push('Original form capacity exceeded. Additional-sheet procedure is unverified; do not omit additional people / addresses.');
    if(data.spouseDetails==='yes'&&!family(data))result.push('Spouse details outside section-10 route: verify applicability.');
    if(income(data))result.push('Modulo 2 included: confirm applicable employment fields and income evidence for this arrangement.');
    if(data.paymentChecked!=='yes'||!clean(data.paymentAmount))result.push('Payment amount / exemption unconfirmed. No amount is inferred from the blank payment slip.');
    if(['03','04'].includes(data.category)&&data.stage!=='update')result.push('Update category conflicts with request type.');
    if(['11','12'].includes(data.category)&&data.stage!=='duplicate')result.push('Duplicate category conflicts with request type.');
    if(['07','23'].includes(data.category)&&data.stage!=='renew')result.push('The uploaded category is renewal-only.');
    if(data.category==='10'&&data.stage!=='conversion')result.push('Conversion category conflicts with request type.');
    if(data.category==='24'&&data.stage==='first'&&data.hasVisa==='yes'&&String(data.visaType).toUpperCase()!=='D')result.push('First university-study route with a non-D visa: confirm the route before copying.');
    return [...new Set(result)];
  }
  function pageFor(module,number){return module===2?(number<=32?1:number<=63?2:3):(number<=29?1:number<=57?2:number<=84?3:number<=104?4:number<=127?5:number<=143?6:number<=158?7:8);}
  function mappedFields(data){
    const rows=[];
    const add=(module,n,label,value,note='')=>rows.push({module,n,label,value,note,source:`permeso${module}.pdf#page=${pageFor(module,Number(n))}`});
    for(const item of activeFields(data)){
      if(!item.module)continue;
      const raw=clean(data[item.key]);
      if(item.mapping){for(const number of Object.values(item.mapping))add(item.module,number,item.label,item.mapping[raw]===number?'X':'Leave unmarked');}
      else{
        let value=raw;
        if(!value)value=item.required?'MISSING - DO NOT COPY':'Leave blank if not applicable';
        else if(item.format)value=item.format(value);
        else if(item.type==='date')value=value.split('-').reverse().join('/');
        else if(item.type==='money')value=Number(value.replace(',','.')).toFixed(2).replace('.',',');
        else if(item.type!=='email')value=value.toUpperCase();
        if(item.key==='streetNumber'&&data.streetLetter)value+=' / '+clean(data.streetLetter).toUpperCase();
        if(item.key==='mailNumber'&&data.mailLetter)value+=' / '+clean(data.mailLetter).toUpperCase();
        add(item.module,item.n,item.label,value,item.help||'');
      }
    }
    add(1,16,'Requested category code',data.category||'MISSING','Table 2; conversion-code usage requires confirmation.');
    add(1,17,'Photo update',data.stage==='update'&&data.updateReason==='photo'&&card(data)?'X':'Leave unmarked');
    add(1,22,'Number of completed modules',income(data)?'02':'01','Confirm against actual enclosed modules.');
    add(1,23,'Modulo 1','X');add(1,24,'Modulo 2',income(data)?'X':'Leave unmarked');
    add(1,26,'Children declared in section 12',data.children==='more'?'VERIFY - exceeds capacity':String(data.children||'0').padStart(2,'0'));
    add(1,29,'Signature','Sign the ORIGINAL kit by hand');
    add(1,66,'Contact province',clean(data.province).toUpperCase());add(1,67,'Contact comune',clean(data.city).toUpperCase());
    if(employee(data)){add(2,34,'Residence contract signed',['signed','both'].includes(data.residenceContract)?'X':'Leave unmarked');add(2,37,'Residence contract sent',['sent','both'].includes(data.residenceContract)?'X':'Leave unmarked');}
    return rows.sort((left,right)=>left.module-right.module||Number(left.n)-Number(right.n));
  }
  function checklist(data){
    const page=categories[data.category]?.[1]||1;
    const list=[{text:'Original kit, signed applicable modules and A4 supporting copies.',page:1},{text:'Valid identity document and required copies. Category sheets generally request the whole passport; verify any exception for your category.',page}];
    const add=text=>list.push({text,page});
    if(!first(data))add('Copy of the previous / reference permit, as applicable.');
    if(['24','31','32','33'].includes(data.category)){
      add('Insurance covering illness / accident in Italy for the requested permit period.');
      if(first(data))add(data.studyRoute==='mobility'?'Academic evidence from the other EU state confirming the complementary study programme, plus financial resources.':'Course certificate / relevant training agreement endorsed by the Italian diplomatic or consular representation when issuing the visa.');
      if(data.stage==='renew'){add('Evidence of adequate financial resources for the permit period.');add(data.category==='24'?`Exam certificate: ${data.renewalNumber==='1'?'at least one exam for first renewal':'at least two exams for later renewals'}, subject to documented force-majeure exceptions.`:'Evidence of course / training continuation, where renewal is allowed.');}
    }else{
      const extras={
        '02':'Foster-care decree; verify current guardian signatures and stamp exemption.',
        '03':'Selected update evidence: new passport, child entry documents or consular same-person declaration for changed identity details, as applicable.',
        '04':'Selected update evidence: new passport, child entry documents or consular same-person declaration for changed identity details, as applicable.',
        '05':'Employment-centre declaration / registration or applicable INPS income-support communication.',
        '06':'Evidence that citizenship grant / recognition proceedings have begun.',
        '07':'Copy of full travel document, if held; concurrent travel renewal requires section 6 and separate payment review.',
        '09':'Income evidence, criminal-record / pending-proceedings certificates and applicable family / housing evidence. Check current long-term residence and language requirements.',
        '10':'Conversion destination determines attachments. Family conversion notes cover relationship, sponsor income and housing, with exceptions; other conversions need current instructions.',
        '11':'Police report of loss / theft.','12':'Police report of loss / theft.',
        '13':first(data)?'Uploaded first-family-issue instructions direct Modulo 1 completion through Sportello Unico after reunification clearance.':'Sponsor maintenance / support declaration for renewal.',
        '14':'Parent permit reference; verify current minor / family procedure and signatures.',
        '15':first(data)?'Consular certification of self-employment requirements used for the visa.':'Professional authorisation / register, C.C.I.A.A. and tax return as applicable; partner cases need additional company evidence.',
        '16':first(data)?'Scan directs first-issue modules to Sportello Unico at residence-contract signing.':'Income and applicable residence-contract / registered-mail evidence; confirm current requirements.',
        '17':'Selected art. 27 case: review notes pages 7–13 for clearance, contracts and competent office; no universal checklist is inferred.',
        '18':first(data)?'First-issue modules through Sportello Unico at seasonal residence-contract signing, per scan.':'Seasonal residence contract and registered-mail receipt, per scan; verify current route.',
        '19':'For renewal: current assignment declaration from the relevant administration / organisation.',
        '20':'Religious authority declaration of assignment and support with relevant endorsement; health / accident insurance.',
        '21':'Evidence of adequate resources from lawful non-work sources / recognised pension or annuity.',
        '23':'Copy of stateless-status recognition application; identity document if held.',
        '25':'Regional-endorsed training project, accredited-course evidence or employer-posting documents according to the selected route.',
        '27':'Research hosting agreement. Scan directs first-issue modules to Sportello Unico.',
        '28':'Research completion evidence, resources, insurance and employment-centre declaration.',
        '29':'Valid research permit from another EU state, hosting agreement, resources / insurance where not in the agreement; Sportello Unico per scan.',
        '30':'Qualifying degree / qualification evidence, resources, insurance and employment-centre declaration.'
      };
      add(extras[data.category]||'Confirm category-specific documentation.');
      if(data.category==='17'){
        const casePages={a:7,b:7,c:8,d:8,e:9,i:10,l:11,m:11,n:12,o:12,p:12,q:13,r:13,rbis:13};
        const caseNotes={a:'Manager / specialist transfer: verify employer-group relationship and temporary-transfer conditions.',b:'University lecturer: institute request and qualifications; autonomous work follows a separate route.',c:'Academic appointment: institute request and qualifications; distinguish this old art. 27 case from researcher code 27.',d:'Translator / interpreter: qualification or professional attestation; autonomous work follows a separate route.',e:'Transferred domestic worker: authenticated foreign employment contract and qualifying prior employment.',i:'Posted worker: verify foreign employer, contractual arrangement and temporary posting conditions.',l:'Circus / touring performance: special clearance and duration rules; short autonomous performance has separate conditions.',m:'Performance staff renewal: extended clearance, residence contract and registered-mail return receipt.',n:'Artists / musicians: performance clearance and any short autonomous-work exception.',o:'Cultural / TV / film staff renewal: extended clearance, residence contract and registered-mail return receipt.',p:'Professional sport: CONI assent, including autonomous performance; autonomous renewal includes tax evidence.',q:'Accredited journalist: Ministry of Foreign Affairs accreditation identifying the assignment for first issue and renewal. Category sheet lists Modulo 1.',r:'Youth exchange / au pair: relevant international agreement; renewal evidence of the assignment.',rbis:'Nurse: specific qualification recognised by the Ministry of Health.'};
        list.push({text:caseNotes[data.workCase]||'Unidentified art. 27 subcase: obtain specific instructions.',page:casePages[data.workCase]||7});
      }
      if(data.category==='25'){
        const training={internship:'Scan lists Modulo 1 and region-endorsed training project.',course:'Scan lists Modulo 1, enrolment evidence and attendance evidence for renewal.',posting:'Scan lists Moduli 1 and 2, initial completion at Sportello Unico, contract / registered-mail evidence for renewal.'};
        add(training[data.trainingCase]||'Confirm the training route before choosing modules and attachments.');
      }
    }
    add('Confirm current payment, stamp and exemptions; retain payment receipts.');
    return list;
  }
  const api={categories,provinces,countries,sections,fields,activeFields,validation,gaps,mappedFields,checklist,income,today,pageFor,
    sources:{study:'https://www.portaleimmigrazione.it/ITA/soggMotiviStudio39.html',process:'https://www.portaleimmigrazione.it/ITA/nuovaProcedura.html'},verifiedOn:'2026-11-06'};
  root.MY_PERMESSO=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
