// Marigold — Curated Clinical Drug Catalog, Active Ingredient Map,
// Verified Drug-Drug / Duplicate-Therapy / Food-Timing Interaction Rules & Multilingual Translations

export const DRUG_CATALOG = [
  { id: 'warfarin',       name: 'Warfarin',         brand: 'Coumadin',     ingredient: 'warfarin',        class: 'Anticoagulant (Blood Thinner)',  timing: 'evening',  withFood: 'consistent', note: 'Keep vitamin K intake (leafy greens) steady every day.' },
  { id: 'ibuprofen',      name: 'Ibuprofen',        brand: 'Advil / Motrin', ingredient: 'ibuprofen',     class: 'NSAID Pain Reliever',            timing: 'midday',   withFood: 'with_food',  note: 'Take with food or milk to protect your stomach lining.' },
  { id: 'advil',          name: 'Advil',            brand: 'Advil',        ingredient: 'ibuprofen',       class: 'NSAID Pain Reliever',            timing: 'midday',   withFood: 'with_food',  note: 'Active ingredient is ibuprofen (NSAID).' },
  { id: 'aspirin',        name: 'Aspirin',          brand: 'Bayer',        ingredient: 'aspirin',         class: 'NSAID / Antiplatelet',           timing: 'morning',  withFood: 'with_food',  note: 'Thins blood platelets; avoid stacking with other NSAIDs.' },
  { id: 'naproxen',       name: 'Naproxen',         brand: 'Aleve',        ingredient: 'naproxen',        class: 'NSAID Pain Reliever',            timing: 'morning',  withFood: 'with_food',  note: 'Long-acting NSAID; do not combine with ibuprofen.' },
  { id: 'acetaminophen',  name: 'Acetaminophen',    brand: 'Tylenol',      ingredient: 'acetaminophen',   class: 'Analgesic / Fever Reducer',      timing: 'midday',   withFood: 'any',        note: 'Never exceed 3,000–4,000 mg/day from all sources combined.' },
  { id: 'nyquil',         name: 'NyQuil Cold & Flu',brand: 'NyQuil',       ingredient: 'acetaminophen',   class: 'Multi-Symptom Cold Medicine',    timing: 'bedtime',  withFood: 'any',        note: 'Contains hidden acetaminophen (650 mg/dose) + doxylamine.' },
  { id: 'lisinopril',     name: 'Lisinopril',       brand: 'Zestril',      ingredient: 'lisinopril',      class: 'ACE Inhibitor (Blood Pressure)', timing: 'morning',  withFood: 'any',        note: 'Can raise blood potassium levels; avoid potassium salt substitutes.' },
  { id: 'potassium',      name: 'Potassium Chloride',brand: 'Klor-Con',    ingredient: 'potassium',       class: 'Electrolyte Supplement',         timing: 'midday',   withFood: 'with_food',  note: 'Take with a full glass of water and a meal.' },
  { id: 'atorvastatin',   name: 'Atorvastatin',     brand: 'Lipitor',      ingredient: 'atorvastatin',    class: 'Statin (Cholesterol)',           timing: 'bedtime',  withFood: 'any',        note: 'Avoid large amounts of grapefruit or grapefruit juice.' },
  { id: 'clarithromycin', name: 'Clarithromycin',   brand: 'Biaxin',       ingredient: 'clarithromycin',  class: 'Macrolide Antibiotic',           timing: 'morning',  withFood: 'any',        note: 'Strong CYP3A4 inhibitor — interacts with statins and blood thinners.' },
  { id: 'levothyroxine',  name: 'Levothyroxine',    brand: 'Synthroid',    ingredient: 'levothyroxine',   class: 'Thyroid Hormone',                timing: 'empty_am', withFood: 'empty',      note: 'Take first thing in the morning on an empty stomach, 30–60 min before breakfast.' },
  { id: 'calcium',        name: 'Calcium Carbonate',brand: 'Tums / Caltrate', ingredient: 'calcium',      class: 'Mineral / Antacid',              timing: 'midday',   withFood: 'with_food',  note: 'Binds thyroid meds and certain antibiotics in the gut — space 4 hours apart.' },
  { id: 'omeprazole',     name: 'Omeprazole',       brand: 'Prilosec',     ingredient: 'omeprazole',      class: 'Proton Pump Inhibitor (Acid)',   timing: 'morning',  withFood: 'before_meal',note: 'Take 30 minutes before a meal; can reduce clopidogrel activation.' },
  { id: 'clopidogrel',    name: 'Clopidogrel',      brand: 'Plavix',       ingredient: 'clopidogrel',     class: 'Antiplatelet (Blood Thinner)',   timing: 'morning',  withFood: 'any',        note: 'Needs CYP2C19 enzyme activation; omeprazole can blunt its effect.' },
  { id: 'sertraline',     name: 'Sertraline',       brand: 'Zoloft',       ingredient: 'sertraline',      class: 'SSRI Antidepressant',            timing: 'morning',  withFood: 'any',        note: 'Avoid stacking with other serotonergic drugs or St. John’s Wort.' },
  { id: 'stjohnswort',    name: "St. John's Wort",  brand: 'Herbal Supplement', ingredient: 'stjohnswort',class: 'Herbal Mood Supplement',         timing: 'morning',  withFood: 'any',        note: 'Triggers serotonin syndrome with SSRIs and weakens blood thinners.' },
  { id: 'metformin',      name: 'Metformin',        brand: 'Glucophage',   ingredient: 'metformin',       class: 'Type 2 Diabetes Medication',     timing: 'evening',  withFood: 'with_food',  note: 'Take with meals to reduce stomach upset; limit heavy alcohol.' },
  { id: 'ciprofloxacin',  name: 'Ciprofloxacin',    brand: 'Cipro',        ingredient: 'ciprofloxacin',   class: 'Fluoroquinolone Antibiotic',     timing: 'morning',  withFood: 'any',        note: 'Do not take within 2–4 hours of calcium, iron, or dairy.' },
  { id: 'diphenhydramine',name: 'Diphenhydramine',  brand: 'Benadryl',     ingredient: 'diphenhydramine', class: 'Sedating Antihistamine',         timing: 'bedtime',  withFood: 'any',        note: 'Causes drowsiness; avoid combining with alcohol or sleep aids.' },
  { id: 'gabapentin',     name: 'Gabapentin',       brand: 'Neurontin',    ingredient: 'gabapentin',      class: 'Nerve Pain / Anticonvulsant',    timing: 'bedtime',  withFood: 'any',        note: 'Additive drowsiness with sedating antihistamines or opioids.' },
  { id: 'metoprolol',     name: 'Metoprolol',       brand: 'Lopressor',    ingredient: 'metoprolol',      class: 'Beta-Blocker (Heart / BP)',      timing: 'morning',  withFood: 'with_food',  note: 'Take consistently with or right after a meal.' },
  { id: 'amlodipine',     name: 'Amlodipine',       brand: 'Norvasc',      ingredient: 'amlodipine',      class: 'Calcium Channel Blocker (BP)',   timing: 'morning',  withFood: 'any',        note: 'Avoid excessive grapefruit juice.' },
  { id: 'prednisone',     name: 'Prednisone',       brand: 'Deltasone',    ingredient: 'prednisone',      class: 'Corticosteroid',                 timing: 'morning',  withFood: 'with_food',  note: 'Take in the morning with food; increases stomach ulcer risk with NSAIDs.' },
  { id: 'cetirizine',     name: 'Cetirizine',       brand: 'Zyrtec',       ingredient: 'cetirizine',      class: 'Non-Drowsy Antihistamine',       timing: 'morning',  withFood: 'any',        note: 'Less sedating allergy option than diphenhydramine (Benadryl).' },
  { id: 'famotidine',     name: 'Famotidine',       brand: 'Pepcid',       ingredient: 'famotidine',      class: 'H2 Acid Reducer',                timing: 'evening',  withFood: 'before_meal',note: 'Preferred stomach-acid option when taking clopidogrel (Plavix).' },
  { id: 'amoxicillin',    name: 'Amoxicillin',      brand: 'Amoxil',       ingredient: 'amoxicillin',     class: 'Penicillin Antibiotic',          timing: 'morning',  withFood: 'with_food',  note: 'Finish the full prescribed course; monitor INR closely if on warfarin.' },
  { id: 'simvastatin',    name: 'Simvastatin',      brand: 'Zocor',        ingredient: 'simvastatin',     class: 'Statin (Cholesterol)',           timing: 'bedtime',  withFood: 'any',        note: 'Take in the evening; strictly avoid grapefruit and macrolide antibiotics.' },
  { id: 'tramadol',       name: 'Tramadol',         brand: 'Ultram',       ingredient: 'tramadol',        class: 'Opioid Pain Reliever',           timing: 'midday',   withFood: 'any',        note: 'Raises serotonin and sedation risk when combined with SSRIs or gabapentin.' },
  { id: 'sildenafil',     name: 'Sildenafil',       brand: 'Viagra / Revatio', ingredient: 'sildenafil',  class: 'PDE5 Inhibitor',                 timing: 'evening',  withFood: 'any',        note: 'Never combine with nitroglycerin or any nitrate heart medication.' },
  { id: 'nitroglycerin',  name: 'Nitroglycerin',    brand: 'Nitrostat',    ingredient: 'nitroglycerin',   class: 'Nitrate (Chest Pain / Angina)',  timing: 'evening',  withFood: 'any',        note: 'Emergency angina medication; life-threatening blood pressure drop with sildenafil.' },
  { id: 'albuterol',      name: 'Albuterol',        brand: 'ProAir / Ventolin', ingredient: 'albuterol',  class: 'Rescue Inhaler (Bronchodilator)',timing: 'morning',  withFood: 'any',        note: 'Beta-blockers like metoprolol can partially blunt rescue inhaler effect.' },
];

// Verified Clinical Interaction Matrix (by normalized active ingredient pair)
export const INTERACTION_RULES = [
  {
    pair: ['warfarin', 'ibuprofen'],
    severity: 'major',
    shortTag: 'GI bleeding',
    organs: ['Stomach / GI', 'Blood clotting'],
    watchFor: 'Unusual bruising, dark or tarry stools, stomach pain, dizziness, or bleeding that will not stop.',
    title: 'Severe Internal & GI Bleeding Risk',
    mechanism: 'NSAIDs irritate the stomach lining and impair platelet clotting while warfarin blocks clotting factors.',
    plain: {
      en: 'Mixing Warfarin with Ibuprofen sharply raises the risk of dangerous stomach or internal bleeding. Ask a pharmacist about safer pain options.',
      es: 'Combinar Warfarina con Ibuprofeno aumenta gravemente el riesgo de sangrado estomacal o interno. Consulta a tu farmacéutico por alternativas más seguras.',
      zh: '华法林与布洛芬同服会显著增加严重胃出血或内出血风险。请向药师咨询更安全的止痛替代方案。',
    },
    action: 'Avoid combining unless explicitly prescribed and closely monitored with INR blood tests.',
  },
  {
    pair: ['warfarin', 'aspirin'],
    severity: 'major',
    shortTag: 'Dual bleeding',
    organs: ['Blood clotting', 'Stomach / GI'],
    watchFor: 'Pink or dark urine, nosebleeds lasting over 10 minutes, new bruising, or coughing up blood.',
    title: 'Major Dual-Antithrombotic Bleeding Hazard',
    mechanism: 'Additive anticoagulation and antiplatelet inhibition significantly elevate hemorrhage risk.',
    plain: {
      en: 'Warfarin and Aspirin both thin the blood in different ways. Taking them together can cause severe bruising or internal bleeding.',
      es: 'La Warfarina y la Aspirina diluyen la sangre de formas distintas. Tomarlas juntas puede causar sangrado interno grave.',
      zh: '华法林和阿司匹林都会抗凝，合用容易引起严重淤青或内出血，必须由医生严格评估。',
    },
    action: 'Only take together if your cardiologist specifically prescribed low-dose aspirin alongside warfarin.',
  },
  {
    pair: ['ibuprofen', 'aspirin'],
    severity: 'moderate',
    shortTag: 'Ulcer & heart',
    organs: ['Stomach lining', 'Platelets'],
    watchFor: 'Burning upper stomach pain, heartburn that worsens, or dark stools.',
    title: 'Stomach Ulcer Risk & Blunted Heart Protection',
    mechanism: 'Ibuprofen competes with aspirin at the COX-1 platelet binding site and doubles GI irritation.',
    plain: {
      en: 'Taking Ibuprofen alongside Aspirin doubles stomach ulcer risk and can block low-dose Aspirin from protecting your heart.',
      es: 'Tomar Ibuprofeno con Aspirina duplica el riesgo de úlceras estomacales y puede reducir el efecto protector de la Aspirina.',
      zh: '布洛芬与阿司匹林同服会增加胃溃疡风险，并可能削弱小剂量阿司匹林的心血管保护作用。',
    },
    action: 'Avoid stacking NSAIDs; if low-dose aspirin is prescribed, take ibuprofen at least 8 hours before or 30+ minutes after.',
  },
  {
    pair: ['ibuprofen', 'naproxen'],
    severity: 'major',
    shortTag: 'Double NSAID',
    organs: ['Stomach / GI', 'Kidneys'],
    watchFor: 'Stomach cramps, nausea, ankle swelling, or reduced urination.',
    title: 'Duplicate NSAID Stacking',
    mechanism: 'Both drugs inhibit COX-1/COX-2, compounding GI bleeding and acute kidney injury risk without extra pain relief.',
    plain: {
      en: 'Ibuprofen and Naproxen belong to the same NSAID family. Taking both increases stomach bleeding and kidney strain.',
      es: 'Ibuprofeno y Naproxeno son de la misma familia. Tomar ambos aumenta el riesgo de sangrado gástrico y daño renal.',
      zh: '布洛芬与萘普生同属非甾体抗炎药，叠加服用会增加胃出血和肾脏负担。',
    },
    action: 'Use only one NSAID at a time.',
  },
  {
    pair: ['lisinopril', 'ibuprofen'],
    severity: 'moderate',
    shortTag: 'Kidney strain',
    organs: ['Kidneys', 'Blood pressure'],
    watchFor: 'Higher blood pressure readings, ankle swelling, fatigue, or lower urine output.',
    title: 'Kidney Strain & Reduced Blood Pressure Control',
    mechanism: 'NSAIDs constrict renal afferent arterioles while ACE inhibitors dilate efferent arterioles, lowering kidney filtration.',
    plain: {
      en: 'Ibuprofen can make Lisinopril less effective for blood pressure and put sudden stress on your kidneys, especially if dehydrated.',
      es: 'El Ibuprofeno puede reducir el efecto del Lisinopril y forzar los riñones, especialmente si estás deshidratado.',
      zh: '布洛芬会削弱赖诺普利的降压效果，并可能加重肾脏负担，脱水时风险更高。',
    },
    action: 'Limit NSAID use and check with your doctor or pharmacist for kidney-safe pain relief.',
  },
  {
    pair: ['lisinopril', 'potassium'],
    severity: 'major',
    shortTag: 'High potassium',
    organs: ['Heart rhythm', 'Kidneys'],
    watchFor: 'Muscle weakness, tingling, nausea, or irregular / skipped heartbeats.',
    title: 'Dangerous High Blood Potassium (Hyperkalemia)',
    mechanism: 'ACE inhibitors reduce aldosterone-mediated potassium excretion; added potassium can trigger cardiac arrhythmias.',
    plain: {
      en: 'Lisinopril already holds potassium in your body. Adding a potassium supplement can push levels dangerously high and affect heart rhythm.',
      es: 'El Lisinopril ya retiene potasio en el cuerpo. Añadir suplementos de potasio puede elevarlo a niveles peligrosos para el corazón.',
      zh: '赖诺普利会使体内钾滞留，再补充钾剂可能导致高钾血症，影响心脏节律。',
    },
    action: 'Do not take potassium supplements or potassium salt substitutes with Lisinopril without lab monitoring.',
  },
  {
    pair: ['atorvastatin', 'clarithromycin'],
    severity: 'major',
    shortTag: 'Muscle injury',
    organs: ['Muscles', 'Liver / Kidneys'],
    watchFor: 'Unexplained muscle aches, tenderness, weakness, or dark tea-colored urine.',
    title: 'High Risk of Severe Muscle Breakdown (Rhabdomyolysis)',
    mechanism: 'Clarithromycin strongly inhibits CYP3A4, multiplying blood atorvastatin concentrations several-fold.',
    plain: {
      en: 'Clarithromycin blocks how your liver clears Atorvastatin, causing statin levels to spike and risking serious muscle and kidney damage.',
      es: 'La Claritromicina bloquea la eliminación de Atorvastatina, elevando sus niveles y causando riesgo grave de daño muscular.',
      zh: '克拉霉素会抑制肝脏代谢阿托伐他汀，导致血药浓度骤升，有严重肌肉溶解风险。',
    },
    action: 'Ask your prescriber about temporarily pausing atorvastatin or switching to a non-interacting antibiotic.',
  },
  {
    pair: ['levothyroxine', 'calcium'],
    severity: 'moderate',
    shortTag: 'Space 4h+',
    organs: ['Thyroid absorption'],
    watchFor: 'Returning fatigue, feeling cold, weight gain, or elevated TSH on lab tests.',
    title: 'Blocked Thyroid Medication Absorption',
    mechanism: 'Calcium binds levothyroxine in the GI tract, forming an insoluble complex that prevents absorption.',
    plain: {
      en: 'Calcium blocks your body from absorbing Levothyroxine if taken at the same time, leaving thyroid hormone levels too low.',
      es: 'El Calcio impide que tu cuerpo absorba la Levotiroxina si se toman juntos.',
      zh: '钙片与左甲状腺素同服会在肠道结合，严重降低甲状腺素的吸收。',
    },
    action: 'Space Levothyroxine and Calcium at least 4 hours apart (Marigold automatically separates them in your schedule).',
    spacingHours: 4,
  },
  {
    pair: ['ciprofloxacin', 'calcium'],
    severity: 'moderate',
    shortTag: 'Space 4h+',
    organs: ['Antibiotic efficacy'],
    watchFor: 'Infection symptoms failing to improve after 48–72 hours of treatment.',
    title: 'Antibiotic Inactivation by Calcium Chelation',
    mechanism: 'Divalent calcium ions chelate ciprofloxacin in the gut, cutting antibiotic absorption by over 50%.',
    plain: {
      en: 'Calcium supplements or antacids trap Ciprofloxacin in your stomach so the antibiotic cannot properly fight your infection.',
      es: 'El Calcio atrapa la Ciprofloxacina en el estómago e impide que el antibiótico funcione bien.',
      zh: '钙剂会与环丙沙星发生螯合，使抗生素吸收减少一半以上，影响抗感染疗效。',
    },
    action: 'Take Ciprofloxacin at least 2 hours before or 6 hours after calcium, antacids, or iron.',
    spacingHours: 4,
  },
  {
    pair: ['omeprazole', 'clopidogrel'],
    severity: 'major',
    shortTag: 'Clot risk',
    organs: ['Heart / Platelets'],
    watchFor: 'Chest tightness, shortness of breath, or sudden numbness (seek emergency care).',
    title: 'Reduced Blood-Thinner Protection (CYP2C19 Block)',
    mechanism: 'Omeprazole inhibits CYP2C19, preventing clopidogrel from converting into its active antiplatelet form.',
    plain: {
      en: 'Omeprazole can stop Clopidogrel from activating properly, weakening protection against blood clots and heart attack.',
      es: 'El Omeprazol puede impedir que el Clopidogrel se active correctamente, reduciendo su protección contra coágulos.',
      zh: '奥美拉唑会抑制氯吡格雷在体内活化，削弱预防血栓的保护作用。',
    },
    action: 'Ask your doctor about switching omeprazole to pantoprazole or famotidine, which do not strongly block CYP2C19.',
  },
  {
    pair: ['sertraline', 'stjohnswort'],
    severity: 'major',
    shortTag: 'Serotonin risk',
    organs: ['Nervous system', 'Heart rate'],
    watchFor: 'Sudden agitation, heavy sweating, rapid heartbeat, shivering, or muscle stiffness.',
    title: 'Serotonin Syndrome Warning',
    mechanism: 'Additive serotonergic stimulation can cause agitation, rapid heart rate, high fever, and muscle rigidity.',
    plain: {
      en: 'Combining Sertraline with St. John’s Wort can overload serotonin levels in the brain, causing a medical emergency called serotonin syndrome.',
      es: 'Combinar Sertralina con Hierba de San Juan puede causar síndrome serotoninérgico, una emergencia médica grave.',
      zh: '舍曲林与圣约翰草同服可能引发危险的5-羟色胺综合征，切勿同时使用。',
    },
    action: 'Do not combine St. John’s Wort with any SSRI antidepressant.',
  },
  {
    pair: ['prednisone', 'ibuprofen'],
    severity: 'moderate',
    shortTag: 'Ulcer risk',
    organs: ['Stomach lining'],
    watchFor: 'Sharp stomach pain, persistent heartburn, or dark stools.',
    title: 'Compounded Stomach Ulcer & GI Bleeding Risk',
    mechanism: 'Corticosteroids plus NSAIDs synergistically damage gastric mucosa.',
    plain: {
      en: 'Taking Prednisone together with Ibuprofen significantly increases the chance of painful stomach ulcers or bleeding.',
      es: 'Tomar Prednisona junto con Ibuprofeno aumenta notablemente el riesgo de úlceras o sangrado estomacal.',
      zh: '泼尼松与布洛芬合用会明显增加胃溃疡和消化道出血风险。',
    },
    action: 'Avoid NSAIDs while on oral steroids unless your doctor prescribes stomach protection.',
  },
  {
    pair: ['diphenhydramine', 'gabapentin'],
    severity: 'moderate',
    shortTag: 'Fall risk',
    organs: ['Alertness / Balance'],
    watchFor: 'Heavy drowsiness, confusion, unsteady walking, or dizziness when standing.',
    title: 'Additive Sedation & Fall Risk',
    mechanism: 'Combined CNS depression increases dizziness, confusion, and fall hazard, especially in older adults.',
    plain: {
      en: 'Both Benadryl and Gabapentin cause drowsiness. Together they can cause heavy grogginess, dizziness, or falls.',
      es: 'Tanto Benadryl como Gabapentina causan somnolencia. Juntos pueden provocar mareos fuertes o caídas.',
      zh: '苯海拉明与加巴喷丁均会引起嗜睡，合用会加重头晕与跌倒风险，老年人尤需注意。',
    },
    action: 'Avoid driving and ask a pharmacist about non-drowsy allergy alternatives like Cetirizine (Zyrtec).',
  },
  {
    pair: ['sildenafil', 'nitroglycerin'],
    severity: 'major',
    shortTag: 'BP collapse',
    organs: ['Heart / Blood pressure'],
    watchFor: 'Sudden severe dizziness, fainting, chest pain, or cold sweats — call 911 immediately.',
    title: 'Life-Threatening Blood Pressure Drop',
    mechanism: 'Synergistic nitric oxide / cGMP vasodilation causes profound, potentially fatal hypotension.',
    plain: {
      en: 'Combining Sildenafil with Nitroglycerin can cause blood pressure to plummet dangerously fast, risking fainting or heart attack.',
      es: 'Combinar Sildenafilo con Nitroglicerina puede desplomar la presión arterial peligrosamente.',
      zh: '西地那非与硝酸甘油严禁同服，可能导致致命性血压骤降与休克。',
    },
    action: 'Never combine nitrates with sildenafil; tell emergency responders immediately if both were taken.',
  },
  {
    pair: ['sertraline', 'tramadol'],
    severity: 'major',
    shortTag: 'Serotonin risk',
    organs: ['Nervous system', 'Seizure threshold'],
    watchFor: 'Agitation, racing heartbeat, heavy sweating, tremors, confusion, or muscle twitching.',
    title: 'Serotonin Syndrome & Seizure Risk',
    mechanism: 'Both tramadol and SSRIs increase synaptic serotonin and lower the seizure threshold.',
    plain: {
      en: 'Taking Tramadol alongside Sertraline raises serotonin to unsafe levels and increases seizure risk.',
      es: 'Tomar Tramadol con Sertralina puede causar síndrome serotoninérgico y aumentar el riesgo de convulsiones.',
      zh: '曲马多与舍曲林合用可能引发5-羟色胺综合征并降低癫痫发作阈值。',
    },
    action: 'Ask your prescriber about a non-serotonergic pain relief option.',
  },
  {
    pair: ['simvastatin', 'clarithromycin'],
    severity: 'major',
    shortTag: 'Muscle injury',
    organs: ['Muscles', 'Kidneys'],
    watchFor: 'Severe muscle pain, weakness, tenderness, or dark tea-colored urine.',
    title: 'Severe Statin Toxicity (Contraindicated)',
    mechanism: 'Clarithromycin blocks CYP3A4 metabolism of simvastatin, spiking plasma levels over 10-fold.',
    plain: {
      en: 'Clarithromycin traps Simvastatin in the bloodstream, creating a high risk of severe muscle and kidney breakdown.',
      es: 'La Claritromicina eleva drásticamente la Simvastatina en sangre con alto riesgo de daño muscular grave.',
      zh: '克拉霉素与辛伐他汀严禁合用，会引发严重横纹肌溶解与肾损伤风险。',
    },
    action: 'Never take together; ask your doctor to pause simvastatin or switch antibiotics.',
  },
  {
    pair: ['warfarin', 'amoxicillin'],
    severity: 'moderate',
    shortTag: 'INR spike',
    organs: ['Blood clotting'],
    watchFor: 'New bruising, bleeding gums, or nosebleeds during or shortly after the antibiotic course.',
    title: 'Elevated Bleeding Risk During Antibiotic Course',
    mechanism: 'Broad-spectrum antibiotics reduce vitamin-K-producing gut flora, amplifying warfarin anticoagulation.',
    plain: {
      en: 'Amoxicillin can make Warfarin thin your blood more than usual during an antibiotic course.',
      es: 'La Amoxicilina puede potenciar el efecto anticoagulante de la Warfarina durante el tratamiento.',
      zh: '阿莫西林可能增强华法林的抗凝作用，服药期间需留意淤青或出血迹象。',
    },
    action: 'Notify your anticoagulation clinic when starting antibiotics; an extra INR blood check may be needed.',
  },
];

// Food / Alcohol / Lifestyle Warnings by ingredient
export const FOOD_WARNINGS = {
  warfarin:       'Avoid sudden large changes in leafy greens (vitamin K) and limit alcohol.',
  acetaminophen:  'Avoid heavy alcohol (3+ drinks/day) — severe liver toxicity risk.',
  atorvastatin:   'Avoid grapefruit and grapefruit juice (raises statin blood levels).',
  amlodipine:     'Limit large amounts of grapefruit juice.',
  metformin:      'Limit alcohol to avoid rare lactic acidosis and low blood sugar.',
  diphenhydramine:'Avoid alcohol — intensifies drowsiness and slows breathing.',
  levothyroxine:  'Avoid coffee, milk, calcium, and iron within 60 minutes of your morning dose.',
};

// 3 Realistic One-Click Family Medicine-Cabinet Test Scenarios
export const SAMPLE_CABINETS = [
  {
    id: 'bleeding_triad',
    title: 'Grandparent Blood-Thinner Cabinet',
    subtitle: 'Warfarin + Ibuprofen + Aspirin',
    drugs: ['warfarin', 'ibuprofen', 'aspirin'],
  },
  {
    id: 'kidney_trap',
    title: 'Hidden OTC Kidney & Potassium Trap',
    subtitle: 'Lisinopril + Ibuprofen + Potassium Chloride',
    drugs: ['lisinopril', 'ibuprofen', 'potassium'],
  },
  {
    id: 'daily_mix',
    title: 'Thyroid, Cholesterol & Cold Medicine Mix',
    subtitle: 'Levothyroxine + Calcium + Atorvastatin + Clarithromycin',
    drugs: ['levothyroxine', 'calcium', 'atorvastatin', 'clarithromycin'],
  },
];

export function findDrugByQuery(query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    DRUG_CATALOG.find(d => d.name.toLowerCase() === q || d.brand.toLowerCase() === q) ||
    DRUG_CATALOG.find(d => d.name.toLowerCase().startsWith(q) || d.brand.toLowerCase().startsWith(q)) ||
    DRUG_CATALOG.find(d => d.name.toLowerCase().includes(q) || d.brand.toLowerCase().includes(q) || d.ingredient.includes(q)) ||
    null
  );
}

// Run full pairwise interaction + duplicate-ingredient + food/timing audit
export function analyzeMedList(drugs, lang = 'en') {
  const interactions = [];
  const duplicates = [];
  const foodAlerts = [];

  // 1. Check duplicate active ingredients (e.g. Tylenol + NyQuil or Advil + Ibuprofen!)
  const byIngredient = new Map();
  for (const d of drugs) {
    const key = d.ingredient.toLowerCase();
    if (!byIngredient.has(key)) byIngredient.set(key, []);
    byIngredient.get(key).push(d);
  }
  for (const [ing, list] of byIngredient.entries()) {
    if (list.length > 1) {
      duplicates.push({
        severity: 'major',
        title: `Duplicate Active Ingredient: ${ing.toUpperCase()}`,
        drugs: list.map(x => x.name),
        summary: `${list.map(x => x.name).join(' and ')} both contain ${ing}. Stacking them can accidentally double your safe daily limit.`,
        action: 'Do not take both together without confirming total daily milligrams with a pharmacist.',
      });
    }
  }

  // 2. Pairwise clinical interaction check
  const seenPairs = new Set();
  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const a = drugs[i];
      const b = drugs[j];
      const ingA = a.ingredient.toLowerCase();
      const ingB = b.ingredient.toLowerCase();
      if (ingA === ingB) continue;
      const pairKey = [ingA, ingB].sort().join('|');
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      const rule = INTERACTION_RULES.find(
        r => (r.pair[0] === ingA && r.pair[1] === ingB) || (r.pair[0] === ingB && r.pair[1] === ingA)
      );
      if (rule) {
        interactions.push({
          ...rule,
          drugA: a.name,
          drugB: b.name,
          summary: rule.plain[lang] || rule.plain.en,
        });
      }
    }
  }

  // 3. Food / Alcohol warnings
  const seenFood = new Set();
  for (const d of drugs) {
    const ing = d.ingredient.toLowerCase();
    if (FOOD_WARNINGS[ing] && !seenFood.has(ing)) {
      seenFood.add(ing);
      foodAlerts.push({ drug: d.name, warning: FOOD_WARNINGS[ing] });
    }
  }

  // Sort Major before Moderate
  interactions.sort((a, b) => (a.severity === 'major' ? -1 : 1) - (b.severity === 'major' ? -1 : 1));

  // Overall Safety Level
  const majorCount = interactions.filter(x => x.severity === 'major').length + duplicates.length;
  const modCount = interactions.filter(x => x.severity === 'moderate').length;
  let status = 'clear';
  if (majorCount > 0) status = 'major';
  else if (modCount > 0) status = 'moderate';

  // Build Smart Conflict-Free Daily Schedule (4 slots: 7 AM Empty, 8 AM Breakfast, 1 PM Lunch, 9 PM Evening/Bedtime)
  const schedule = {
    early:   { label: '7:00 AM · Empty Stomach', items: [] },
    morning: { label: '8:00 AM · With Breakfast', items: [] },
    midday:  { label: '1:00 PM · Lunch (Spaced 4h+)', items: [] },
    evening: { label: '9:00 PM · Evening / Bedtime', items: [] },
  };
  const hasSpacingConflict = interactions.some(x => x.spacingHours);

  for (const d of drugs) {
    if (d.timing === 'empty_am') {
      schedule.early.items.push({ name: d.name, note: 'Empty stomach, 60 min before food or calcium' });
    } else if (hasSpacingConflict && d.ingredient === 'calcium') {
      schedule.midday.items.push({ name: d.name, note: 'Auto-shifted 4+ hrs after thyroid/antibiotic dose' });
    } else if (d.timing === 'morning') {
      schedule.morning.items.push({ name: d.name, note: d.withFood === 'with_food' ? 'Take with breakfast' : 'Morning dose' });
    } else if (d.timing === 'midday') {
      schedule.midday.items.push({ name: d.name, note: d.withFood === 'with_food' ? 'Take with lunch' : 'Midday dose' });
    } else {
      schedule.evening.items.push({ name: d.name, note: d.withFood === 'with_food' ? 'Take with dinner' : 'Evening / bedtime dose' });
    }
  }

  return { status, majorCount, modCount, interactions, duplicates, foodAlerts, schedule };
}
