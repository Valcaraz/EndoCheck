
export const CATEGORY_META = {
  endocrine: { label: 'Disrupción endocrina', icon: '◉', color: 'orange' },
  cmr: { label: 'CMR / reprotoxicidad', icon: '◆', color: 'red' },
  allergen: { label: 'Alérgeno de fragancia', icon: '✦', color: 'amber' },
  sensitizer: { label: 'Sensibilización', icon: '≈', color: 'violet' },
  environment: { label: 'Impacto ambiental', icon: '♧', color: 'teal' },
  polymer: { label: 'Polímero / posible microplástico', icon: '⬡', color: 'blue' },
  transparency: { label: 'Transparencia', icon: '?', color: 'slate' }
};

const EU_ENDO = 'https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-products-specific-topics/endocrine-disruptors_en';
const SCCS = 'https://health.ec.europa.eu/scientific-committees/scientific-committee-consumer-safety-sccs/sccs-opinions_en';
const EU_ALLERGEN = 'https://eur-lex.europa.eu/eli/reg/2023/1545/oj/eng';
const EU_COSMETICS = 'https://single-market-economy.ec.europa.eu/sectors/cosmetics/legislation_en';
const ECHA_MICRO = 'https://echa.europa.eu/hot-topics/microplastics';
const NIEHS = 'https://www.niehs.nih.gov/health/topics/agents/endocrine';

function item(name, aliases, category, severity, evidence, note, source, deduction) {
  return { name, aliases, category, severity, evidence, note, source, deduction };
}

export const WATCHLIST = [
  // Endocrine / EU priority and commonly screened substances
  item('Benzophenone-3 / Oxybenzone',['benzophenone-3','benzophenone 3','oxybenzone','bp-3'], 'endocrine','high','UE/SCCS','Filtro UV priorizado por posible actividad endocrina.',EU_ENDO,18),
  item('4-Methylbenzylidene Camphor (4-MBC)',['4-methylbenzylidene camphor','4 mbc','4-mbc'], 'endocrine','high','UE/SCCS','Filtro UV priorizado por posible actividad endocrina.',EU_ENDO,18),
  item('Propylparaben',['propylparaben','propyl paraben','propilparabeno'], 'endocrine','medium','SCCS','Parabeno evaluado específicamente por potencial actividad endocrina.',SCCS,11),
  item('Butylparaben',['butylparaben','butyl paraben','butilparabeno'], 'endocrine','medium','SCCS','Parabeno evaluado por el SCCS, incluida la exposición infantil.',SCCS,11),
  item('Methylparaben',['methylparaben','methyl paraben','metilparabeno'], 'endocrine','low','SCCS','Está evaluado por actividad endocrina; su presencia no implica por sí sola un riesgo a cualquier concentración.',SCCS,5),
  item('Triclosan',['triclosan'], 'endocrine','medium','SCCS','Antimicrobiano evaluado por potenciales propiedades endocrinas.',SCCS,12),
  item('Triclocarban',['triclocarban'], 'endocrine','medium','SCCS','Antimicrobiano evaluado junto con triclosan por potenciales propiedades endocrinas.',SCCS,12),
  item('Resorcinol',['resorcinol','resorcin'], 'endocrine','medium','UE/SCCS','Incluido en la lista prioritaria europea de evaluación.',EU_ENDO,10),
  item('Octocrylene',['octocrylene','octocrileno'], 'endocrine','medium','UE/SCCS','Filtro UV incluido en la lista europea de sustancias a evaluar.',EU_ENDO,9),
  item('Homosalate',['homosalate','homosalato'], 'endocrine','medium','UE/SCCS','Filtro UV evaluado por el SCCS por posibles propiedades endocrinas.',SCCS,10),
  item('Ethylhexyl Methoxycinnamate / Octinoxate',['ethylhexyl methoxycinnamate','octyl methoxycinnamate','octinoxate','ehmc','omc'], 'endocrine','medium','SCCS','Filtro UV priorizado por posible actividad endocrina.',SCCS,11),
  item('Benzophenone-1',['benzophenone-1','benzophenone 1','bp-1'], 'endocrine','medium','SCCS','Benzofenona evaluada por potenciales propiedades endocrinas.',SCCS,10),
  item('Benzophenone-2',['benzophenone-2','benzophenone 2','bp-2'], 'endocrine','medium','SCCS','Benzofenona evaluada por potenciales propiedades endocrinas.',SCCS,10),
  item('Benzophenone-4',['benzophenone-4','benzophenone 4','bp-4'], 'endocrine','low','SCCS','Incluida entre las sustancias objeto de evaluación.',SCCS,6),
  item('Benzophenone-5',['benzophenone-5','benzophenone 5','bp-5'], 'endocrine','low','SCCS','Incluida entre las sustancias objeto de evaluación.',SCCS,6),
  item('Benzophenone',['benzophenone','benzofenona'], 'endocrine','medium','UE','Incluida en la lista prioritaria europea.',EU_ENDO,9),
  item('Benzyl Salicylate',['benzyl salicylate','salicilato de bencilo'], 'endocrine','medium','UE/SCCS','Fragancia evaluada por posible actividad endocrina.',SCCS,9),
  item('BHT',['butylated hydroxytoluene','bht'], 'endocrine','medium','UE/SCCS','Antioxidante evaluado por el SCCS en el contexto de potencial actividad endocrina.',SCCS,8),
  item('BHA',['butylated hydroxyanisole','butylhydroxyanisole','bha'], 'endocrine','medium','UE/SCCS','Antioxidante incluido entre las sustancias evaluadas.',SCCS,8),
  item('Cyclopentasiloxane (D5)',['cyclopentasiloxane','decamethylcyclopentasiloxane'], 'endocrine','low','UE','Incluido en la segunda serie de sustancias prioritarias europeas.',EU_ENDO,5),
  item('Cyclomethicone',['cyclomethicone','ciclometicona'], 'endocrine','low','UE','Incluida entre las sustancias prioritarias europeas.',EU_ENDO,5),
  item('Salicylic Acid',['salicylic acid','acido salicilico'], 'endocrine','low','UE/SCCS','Evaluado por el SCCS; el contexto, uso y concentración importan.',SCCS,4),
  item('Triphenyl Phosphate',['triphenyl phosphate','trifenil fosfato','tpp'], 'endocrine','medium','UE/SCCS','Sustancia priorizada y evaluada por el SCCS.',SCCS,10),
  item('Genistein',['genistein','genisteina'], 'endocrine','medium','SCCS','Fitoestrógeno evaluado por el SCCS.',SCCS,8),
  item('Daidzein',['daidzein','daidzeina'], 'endocrine','medium','SCCS','Fitoestrógeno evaluado por el SCCS.',SCCS,8),
  item('Kojic Acid',['kojic acid','acido kojico'], 'endocrine','low','UE/SCCS','Incluido en la lista prioritaria de evaluación.',EU_ENDO,5),
  item('Deltamethrin',['deltamethrin','deltametrina'], 'endocrine','medium','UE','Incluida en la segunda serie de sustancias prioritarias.',EU_ENDO,10),
  item('Bisphenol A (BPA)',['bisphenol a','bisfenol a','bpa'], 'endocrine','high','NIEHS/ECHA','Conocido por su actividad endocrina; suele ser más relevante en materiales y envases que como ingrediente cosmético.',NIEHS,20),
  item('Ftalatos declarados',['diethyl phthalate','dibutyl phthalate','di-n-butyl phthalate','diisobutyl phthalate','diethylhexyl phthalate','bis(2-ethylhexyl) phthalate','benzyl butyl phthalate','butyl benzyl phthalate','phthalate','ftalato','ftalatos'], 'endocrine','high','NIEHS/ECHA','Familia con varios compuestos de preocupación endocrina y/o reproductiva; conviene revisar el ftalato concreto.',NIEHS,20),

  // CMR / reprotoxic or banned/high-concern markers
  item('Butylphenyl Methylpropional (Lilial / BMHCA)',['butylphenyl methylpropional','bmhca','lilial'], 'cmr','high','UE','Fragancia con clasificación de toxicidad reproductiva; no debe interpretarse como ingrediente aceptable en cosméticos actuales de la UE.',EU_COSMETICS,25),
  item('Formaldehyde',['formaldehyde','formaldehido','formaldehído'], 'cmr','high','UE','Sustancia de elevada preocupación; su presencia directa requiere revisar el tipo de producto y el marco regulatorio aplicable.',EU_COSMETICS,25),
  item('Boric Acid / Borates',['boric acid','borax','sodium borate','disodium tetraborate','boric acid'], 'cmr','high','UE/CLP','Los boratos pueden tener clasificación reproductiva; el contexto y la concentración son determinantes.',EU_COSMETICS,20),

  // Formaldehyde releasers / sensitizers
  item('DMDM Hydantoin',['dmdm hydantoin'], 'sensitizer','medium','Dermatología/regulación','Conservante liberador de formaldehído; puede ser relevante para personas sensibilizadas.',EU_COSMETICS,7),
  item('Imidazolidinyl Urea',['imidazolidinyl urea'], 'sensitizer','medium','Dermatología/regulación','Conservante liberador de formaldehído.',EU_COSMETICS,7),
  item('Diazolidinyl Urea',['diazolidinyl urea'], 'sensitizer','medium','Dermatología/regulación','Conservante liberador de formaldehído.',EU_COSMETICS,7),
  item('Quaternium-15',['quaternium-15','quaternium 15'], 'sensitizer','high','Dermatología/regulación','Conservante liberador de formaldehído y sensibilizante conocido.',EU_COSMETICS,10),
  item('Bronopol',['2-bromo-2-nitropropane-1,3-diol','bronopol'], 'sensitizer','medium','Dermatología/regulación','Conservante que puede ser problemático en personas sensibilizadas.',EU_COSMETICS,7),
  item('Methylisothiazolinone (MI)',['methylisothiazolinone','methyl isothiazolinone','mi'], 'sensitizer','high','UE','Conservante con alto potencial sensibilizante; su uso cosmético está fuertemente restringido.',EU_COSMETICS,12),
  item('Methylchloroisothiazolinone (MCI)',['methylchloroisothiazolinone','methyl chloroisothiazolinone','mci'], 'sensitizer','high','UE','Conservante sensibilizante con restricciones específicas.',EU_COSMETICS,12),

  // Classic + common EU fragrance allergens
  ...[
    ['Amyl Cinnamal',['amyl cinnamal']],
    ['Amylcinnamyl Alcohol',['amylcinnamyl alcohol']],
    ['Anisyl Alcohol',['anisyl alcohol']],
    ['Benzyl Alcohol',['benzyl alcohol']],
    ['Benzyl Benzoate',['benzyl benzoate']],
    ['Benzyl Cinnamate',['benzyl cinnamate']],
    ['Cinnamal',['cinnamal','cinnamaldehyde']],
    ['Cinnamyl Alcohol',['cinnamyl alcohol']],
    ['Citral',['citral']],
    ['Citronellol',['citronellol']],
    ['Coumarin',['coumarin']],
    ['Eugenol',['eugenol']],
    ['Farnesol',['farnesol']],
    ['Geraniol',['geraniol']],
    ['Hexyl Cinnamal',['hexyl cinnamal']],
    ['Hydroxycitronellal',['hydroxycitronellal']],
    ['Isoeugenol',['isoeugenol']],
    ['Limonene',['limonene','d-limonene']],
    ['Linalool',['linalool']],
    ['Oak Moss Extract',['evernia prunastri extract','oak moss']],
    ['Tree Moss Extract',['evernia furfuracea extract','tree moss']],
    ['Alpha-Isomethyl Ionone',['alpha-isomethyl ionone','alpha isomethyl ionone']],
    ['Methyl 2-Octynoate',['methyl 2-octynoate']],
    ['Benzyl Salicylate',['benzyl salicylate']]
  ].map(([n,a]) => item(n,a,'allergen','medium','UE 2023/1545','Alérgeno de fragancia que puede requerir declaración individual según el tipo de producto y concentración.',EU_ALLERGEN,4)),

  // Additional fragrance allergens from the expanded EU labelling framework (selected high-frequency names)
  ...[
    ['Menthol',['menthol']],
    ['Vanillin',['vanillin']],
    ['Camphor',['camphor']],
    ['Eucalyptus Globulus Oil',['eucalyptus globulus leaf oil','eucalyptus globulus oil']],
    ['Lavandula Oil / Lavender',['lavandula angustifolia oil','lavender oil']],
    ['Citrus Limon Peel Oil',['citrus limon peel oil','lemon peel oil']],
    ['Citrus Aurantium Peel Oil',['citrus aurantium peel oil','orange peel oil']],
    ['Citrus Bergamia Peel Oil',['citrus aurantium bergamia peel oil','bergamot peel oil']],
    ['Pinene',['alpha-pinene','beta-pinene','pinene']],
    ['Terpineol',['terpineol']],
    ['Carvone',['carvone']],
    ['Linalyl Acetate',['linalyl acetate']],
    ['Geranyl Acetate',['geranyl acetate']]
  ].map(([n,a]) => item(n,a,'allergen','low','UE 2023/1545','Incluido en el marco ampliado de etiquetado de alérgenos de fragancia de la UE.',EU_ALLERGEN,3)),

  // Environmental persistence / siloxanes
  item('Cyclotetrasiloxane (D4)',['cyclotetrasiloxane','octamethylcyclotetrasiloxane','d4'], 'environment','high','ECHA','Siloxano cíclico asociado a preocupaciones de persistencia/bioacumulación.',ECHA_MICRO,9),
  item('Cyclopentasiloxane (D5) — medioambiente',['cyclopentasiloxane','decamethylcyclopentasiloxane'], 'environment','medium','ECHA','Siloxano cíclico sujeto a medidas regulatorias ambientales en determinados usos.',ECHA_MICRO,7),
  item('Cyclohexasiloxane (D6)',['cyclohexasiloxane','dodecamethylcyclohexasiloxane','d6'], 'environment','medium','ECHA','Siloxano cíclico de interés por persistencia/bioacumulación.',ECHA_MICRO,7),
  item('Triclosan — medioambiente',['triclosan'], 'environment','medium','ECHA/SCCS','Además de otras preocupaciones, puede ser relevante por su impacto ambiental.',SCCS,6),

  // Possible synthetic polymers / microplastics: legal status cannot be determined from INCI name alone.
  ...[
    ['Polyethylene',['polyethylene','pe']],
    ['Polypropylene',['polypropylene','pp']],
    ['Polymethyl Methacrylate',['polymethyl methacrylate','pmma']],
    ['Nylon-12',['nylon-12','nylon 12']],
    ['Nylon-6',['nylon-6','nylon 6']],
    ['Polyethylene Terephthalate',['polyethylene terephthalate','pet']],
    ['Polyurethane',['polyurethane']],
    ['Acrylates Copolymer',['acrylates copolymer']],
    ['Acrylates Crosspolymer',['acrylates crosspolymer']],
    ['Styrene/Acrylates Copolymer',['styrene/acrylates copolymer','styrene acrylates copolymer']]
  ].map(([n,a]) => item(n,a,'polymer','low','REACH','Polímero sintético. El nombre INCI por sí solo no permite determinar si cumple la definición legal de microplástico ni si está restringido.',ECHA_MICRO,3)),

  // Transparency
  item('Parfum / Fragrance',['parfum','fragrance','perfume'], 'transparency','low','Etiquetado','Indica una mezcla aromática; la etiqueta no siempre permite conocer todos sus componentes. No es por sí mismo un disruptor endocrino.',EU_ALLERGEN,3)
];

export const DEFAULT_FILTERS = {
  endocrine: true, cmr: true, allergen: true, sensitizer: true,
  environment: true, polymer: true, transparency: true
};

export const SCORE_INFO = {
  title: 'Índice de composición EndoCheck',
  disclaimer: 'Es un índice de cribado y transparencia, no una medida médica de toxicidad ni una evaluación de riesgo.'
};
