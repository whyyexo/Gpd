export type ServicePage = {
  slug: string;
  fr: {
    title: string;
    lead: string;
    intro?: string;
    steps: { title: string; text: string }[];
  };
  en: {
    title: string;
    lead: string;
    intro?: string;
    steps: { title: string; text: string }[];
  };
  image: string;
  processImages: string[];
};

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: "ppf",
    image: "/services/ppf/hero.jpg",
    processImages: [
      "/services/ppf/gabarit.jpg",
      "/services/ppf/installation-humide.jpg",
      "/services/ppf/positionnement.jpg",
      "/services/ppf/finition-bords.jpg",
    ],
    fr: {
      title: "Pellicule Pare-Pierre PPF",
      lead: "Protégez votre peinture des éclats de roche et des bosses avec nos pellicules de protection de peinture avancées. Offrant un lustre incroyable et une facilité d'entretien simplifié, notre film protecteur assure un nettoyage sans effort et réduit considérablement l'apparition des égratignures de surface.",
      intro:
        "Il n'est jamais trop tard pour protéger votre véhicule, mais le plus tôt possible est crucial afin de préserver son aspect neuf, ou presque neuf. Notre film PPF est une pellicule du type plastique en polyuréthane (TPU) de 8 millièmes qui comprend de multiples couches afin d'offrir une protection capable d'absorber bon nombre d'impacts et une finition lustrée avec des avantages hydrophobiques, d'autoguérison et auto-nettoyant.",
      steps: [
        { title: "Gabarit", text: "Devant partiel, devant complet ou véhicule complet. Le film est découpé précisément à l'aide de notre logiciel numérique selon la marque et le modèle de votre voiture." },
        { title: "Préparation", text: "Préparation intense. La peinture est lavée et décontaminée en multiples étapes, puis inspectée et corrigée selon les plus hauts standards avant la pose du film." },
        { title: "Installation", text: "En retirant l'eau et l'air de sous la pellicule à l'aide de techniques avancées, le film est installé avec précision pour une protection maximale." },
        { title: "Finalisation", text: "Rebords de films cachés sous les panneaux partout où c'est possible, pour une finition pratiquement invisible et show-room." },
      ],
    },
    en: {
      title: "Paint protection film (PPF)",
      lead: "Protect your paint from rock chips and dents with our advanced paint protection films. With an incredible gloss and simplified upkeep, our protective film makes cleaning effortless and considerably reduces the appearance of surface scratches.",
      intro:
        "It is never too late to protect your vehicle, but the sooner the better to preserve its new, or nearly new, appearance. Our PPF is an 8 mil polyurethane plastic (TPU) film made of multiple layers, built to absorb a good number of impacts with a glossy finish plus hydrophobic, self-healing and self-cleaning benefits.",
      steps: [
        { title: "Pattern", text: "Partial front, full front or full vehicle. The film is precisely cut with our digital software for your car's make and model." },
        { title: "Preparation", text: "Intense preparation. The paint is washed and decontaminated in multiple steps, then inspected and corrected to the highest standards before the film goes on." },
        { title: "Installation", text: "By removing the water and air from under the film with advanced techniques, the film is installed with precision for maximum protection." },
        { title: "Finishing", text: "Film edges are hidden under the panels wherever possible, for a practically invisible, showroom finish." },
      ],
    },
  },
  {
    slug: "nano-ceramique",
    image: "/services/nano-ceramique/hero.jpg",
    processImages: [
      "/services/nano-ceramique/preparation.jpg",
      "/services/nano-ceramique/application.jpg",
      "/services/nano-ceramique/nivelage.jpg",
      "/services/nano-ceramique/certification.jpg",
    ],
    fr: {
      title: "Nano-Céramique",
      lead: "Revêtements FIREBALL à haute teneur en SiO2, de l'Aegis (2 ans) au Dok Do (10 ans). Plus de lustre, et un lavage beaucoup plus simple.",
      steps: [
        { title: "Préparation", text: "Lavage, décontamination chimique et mécanique, correction au besoin. Chaque panneau est dégraissé avant la pose." },
        { title: "Application", text: "Le revêtement est appliqué panneau par panneau à l'applicateur, en passes croisées pour une couche uniforme." },
        { title: "Nivelage", text: "Chaque panneau est nivelé à la microfibre au bon moment, sans trace ni surépaisseur." },
        { title: "Cure et garantie", text: "Le temps de cure est respecté, le certificat Fireball est apposé et on vous explique comment laver ensuite." },
      ],
    },
    en: {
      title: "Ceramic coating",
      lead: "High-SiO2 FIREBALL coatings, from Aegis (2 years) to Dok Do (10 years). More gloss, and much easier washing.",
      steps: [
        { title: "Prep", text: "Wash, chemical and mechanical decontamination, correction if needed. Every panel is wiped down before coating." },
        { title: "Application", text: "The coating goes on panel by panel with an applicator, in cross-hatch passes for an even layer." },
        { title: "Levelling", text: "Each panel is levelled with a microfibre at the right moment, with no high spots or streaks." },
        { title: "Cure and warranty", text: "Cure time is respected, the Fireball certificate goes on, and you leave knowing how to wash it." },
      ],
    },
  },
  {
    slug: "polissage",
    image: "/services/polissage/hero.jpg",
    processImages: [
      "/services/polissage/inspection.jpg",
      "/services/polissage/correction.jpg",
      "/services/polissage/finition.jpg",
      "/services/polissage/resultat.jpg",
    ],
    fr: {
      title: "Correction de Peinture",
      lead: "Rehaussement, correction 2 étapes ou remise à neuf complète. On retire tourbillons, rayures et hologrammes pour un fini miroir.",
      steps: [
        { title: "Inspection", text: "Peinture lavée, décontaminée et inspectée sous éclairage LED : tourbillons, rayures, oxydation, hologrammes." },
        { title: "Correction", text: "Machine, tampon et compound choisis selon la peinture. Les rayures plus profondes peuvent demander un sablage à l'eau." },
        { title: "Finition", text: "Un polissage de finition retire le voile et les hologrammes laissés par la coupe." },
        { title: "Protection", text: "Une fois corrigée, la peinture est protégée par un scellant nano-céramique Fireball ou une céramique complète." },
      ],
    },
    en: {
      title: "Paint correction",
      lead: "Enhancement, 2-step correction or full restoration. Swirls, scratches and holograms come out for a mirror finish.",
      steps: [
        { title: "Inspection", text: "Paint washed, decontaminated and inspected under LED lighting: swirls, scratches, oxidation, holograms." },
        { title: "Correction", text: "Machine, pad and compound are matched to the paint. Deeper scratches may need wet sanding." },
        { title: "Finishing", text: "A finishing polish removes the haze and holograms left by the cutting stage." },
        { title: "Protection", text: "Once corrected, the paint is locked in with a Fireball nano-ceramic sealant or a full ceramic coating." },
      ],
    },
  },
  {
    slug: "nettoyage-detailing",
    image: "/services/nettoyage-detailing/hero.jpg",
    processImages: [
      "/services/nettoyage-detailing/exterieur.jpg",
      "/services/nettoyage-detailing/extraction.jpg",
      "/services/nettoyage-detailing/interieur.jpg",
      "/services/nettoyage-detailing/resultat.jpg",
    ],
    fr: {
      title: 'Nettoyage "Detailing"',
      lead: "Intérieur et extérieur. Chaque surface est nettoyée selon son matériau, avec les bons produits et les bons outils.",
      steps: [
        { title: "Extérieur", text: "Prélavage à la mousse, lavage à la main, jantes et passages de roue, décontamination de la peinture." },
        { title: "Extraction", text: "Tapis et tissus shampouinés puis extraits pour retirer les taches et la saleté incrustée." },
        { title: "Intérieur", text: "Plastiques, cuirs, console et recoins nettoyés au pinceau et à la microfibre, puis protégés." },
        { title: "Finition", text: "Vitres, seuils de porte et détails vérifiés un par un avant de vous rendre le véhicule." },
      ],
    },
    en: {
      title: "Detailing clean",
      lead: "Interior and exterior. Every surface is cleaned for what it is made of, with the right products and tools.",
      steps: [
        { title: "Exterior", text: "Foam pre-wash, hand wash, wheels and wheel wells, paint decontamination." },
        { title: "Extraction", text: "Carpets and fabrics are shampooed and extracted to lift stains and ground-in dirt." },
        { title: "Interior", text: "Plastics, leather, console and tight spots cleaned with brushes and microfibre, then protected." },
        { title: "Finish", text: "Glass, door sills and details are checked one by one before the car goes back to you." },
      ],
    },
  },
  {
    slug: "restauration-de-phare",
    image: "/services/restauration-de-phare/hero.jpg",
    processImages: [
      "/services/restauration-de-phare/etat.jpg",
      "/services/restauration-de-phare/masquage.jpg",
      "/services/restauration-de-phare/polissage.jpg",
      "/services/restauration-de-phare/resultat.jpg",
    ],
    fr: {
      title: "Restauration de Phare",
      lead: "Phares jaunis ou voilés : on retire l'oxydation pour retrouver la clarté et la visibilité de nuit.",
      steps: [
        { title: "État", text: "On évalue l'oxydation et les micro-rayures de la lentille pour choisir par quel grain commencer." },
        { title: "Masquage et ponçage", text: "Le pourtour est masqué pour protéger la peinture, puis la lentille est poncée à l'eau, du grain le plus gros au plus fin." },
        { title: "Polissage", text: "Polissage à la machine pour effacer les marques de ponçage et rendre la lentille transparente." },
        { title: "Protection", text: "Un scellant céramique ou une pellicule PPF protège la lentille des UV et ralentit le retour du jaunissement." },
      ],
    },
    en: {
      title: "Headlight restoration",
      lead: "Yellowed or hazy lamps: we remove the oxidation to bring back clarity and night visibility.",
      steps: [
        { title: "Condition", text: "We check the oxidation and micro-scratches on the lens to decide which grit to start with." },
        { title: "Masking and sanding", text: "The surrounding paint is masked off, then the lens is wet sanded from coarse to fine grit." },
        { title: "Polishing", text: "Machine polishing removes the sanding marks and brings the lens back to clear." },
        { title: "Protection", text: "A ceramic sealant or PPF shields the lens from UV and slows the yellowing coming back." },
      ],
    },
  },
  {
    slug: "dsp",
    image: "/services/dsp/hero.jpg",
    processImages: [
      "/services/dsp/evaluation.jpg",
      "/services/dsp/lecture.jpg",
      "/services/dsp/remise-en-forme.jpg",
      "/services/dsp/controle.jpg",
    ],
    fr: {
      title: "Débosselage Sans Peinture",
      lead: "Débosselage sans peinture (DSP) : un moyen économique et efficace de retirer les bosses tout en préservant la peinture d'origine de votre voiture.",
      steps: [
        { title: "Évaluation", text: "Taille, position et accès de chaque bosse. Si la peinture est fissurée, le DSP n'est pas la bonne solution." },
        { title: "Lecture", text: "Un éclairage à lignes fait ressortir le creux et ses bords, pour savoir exactement où travailler." },
        { title: "Remise en forme", text: "Le métal est repoussé par petites pressions avec des tiges par l'arrière du panneau, ou tiré à la colle sans accès." },
        { title: "Contrôle", text: "Le reflet est vérifié sous la lumière. Aucun mastic, aucune repeinture : la peinture d'usine est conservée." },
      ],
    },
    en: {
      title: "Paintless Dent Repair",
      lead: "Paintless dent repair (DSP): an affordable, effective way to remove dents while preserving your car's factory paint.",
      steps: [
        { title: "Assessment", text: "Size, location and access for each dent. If the paint is cracked, PDR is not the right fix." },
        { title: "Reading", text: "A line light brings out the low spot and its edges, so we know exactly where to work." },
        { title: "Reshaping", text: "The metal is pushed out in small presses with rods from behind the panel, or glue-pulled where there is no access." },
        { title: "Check", text: "The reflection is checked under light. No filler, no repaint: the factory paint is kept." },
      ],
    },
  },
  {
    slug: "vitres-teintees",
    image: "/services/vitres-teintees/hero.jpg",
    processImages: [
      "/services/vitres-teintees/preparation.jpg",
      "/services/vitres-teintees/gabarit.jpg",
      "/services/vitres-teintees/pose.jpg",
      "/services/vitres-teintees/finition.jpg",
    ],
    fr: {
      title: "Vitre Teintée",
      lead: "Pellicules céramiques XPEL : 99 % des UV bloqués, jusqu'à 98 % de la chaleur infrarouge rejetée, garantie à vie.",
      steps: [
        { title: "Préparation", text: "Vitres nettoyées à fond, joints et intérieur protégés. La moindre poussière resterait prise sous le film." },
        { title: "Gabarit", text: "Le film est coupé et thermoformé à la chaleur sur l'extérieur de la vitre pour épouser sa courbe." },
        { title: "Pose", text: "Le film est posé à l'intérieur avec une solution de glissement, puis marouflé pour chasser l'eau et l'air." },
        { title: "Finition", text: "Chaque vitre est inspectée. On garde les vitres fermées quelques jours, le temps que le film sèche." },
      ],
    },
    en: {
      title: "Window tint",
      lead: "XPEL ceramic films: 99% of UV blocked, up to 98% of infrared heat rejected, lifetime warranty.",
      steps: [
        { title: "Prep", text: "Glass deep-cleaned, seals and cabin protected. Any speck of dust would stay trapped under the film." },
        { title: "Pattern", text: "The film is cut and heat-shrunk on the outside of the glass to match its curve." },
        { title: "Install", text: "The film goes on the inside with a slip solution, then is squeegeed to push out water and air." },
        { title: "Finish", text: "Every window is inspected. Keep the windows up for a few days while the film cures." },
      ],
    },
  },
  {
    slug: "traitement-ozone",
    image: "/services/traitement-ozone/hero.jpg",
    processImages: [
      "/services/traitement-ozone/source.jpg",
      "/services/traitement-ozone/nettoyage.jpg",
      "/services/traitement-ozone/ozone.jpg",
      "/services/traitement-ozone/aeration.jpg",
    ],
    fr: {
      title: "Traitement D'Ozone",
      lead: "L'ozone neutralise les odeurs (fumée, animaux, humidité) au lieu de les masquer avec un parfum.",
      steps: [
        { title: "Source", text: "On trouve et on retire ce qui cause l'odeur : saleté, déversements, tapis humides, filtre d'habitacle." },
        { title: "Nettoyage", text: "Aspiration et nettoyage de l'habitacle. Sans ça, l'odeur revient après le traitement." },
        { title: "Ozone", text: "Un générateur d'ozone tourne dans l'habitacle fermé, ventilation en recirculation pour atteindre tissus et conduits." },
        { title: "Aération", text: "L'habitacle est aéré à fond pour évacuer l'ozone avant de vous rendre le véhicule." },
      ],
    },
    en: {
      title: "Ozone treatment",
      lead: "Ozone neutralizes odors (smoke, pets, damp) instead of covering them with a fragrance.",
      steps: [
        { title: "Source", text: "We find and remove what causes the smell: dirt, spills, damp carpets, the cabin filter." },
        { title: "Cleaning", text: "The cabin is vacuumed and cleaned. Skip this and the smell comes back after treatment." },
        { title: "Ozone", text: "An ozone generator runs in the closed cabin, with the HVAC on recirculation to reach fabrics and ducts." },
        { title: "Air out", text: "The cabin is fully aired out to clear the ozone before the car is handed back." },
      ],
    },
  },
];

export function getServicePage(slug: string) {
  return SERVICE_PAGES.find((page) => page.slug === slug) ?? null;
}
