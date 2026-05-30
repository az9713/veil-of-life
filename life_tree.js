/* =============================================================================
   THE VEIL OF LIFE — life tree data model
   -----------------------------------------------------------------------------
   Core idea: a random draw across every living thing that has ever existed on
   Earth is dominated so completely by bacteria that all other life is a
   rounding error. This file encodes the nested conditional lotteries at each
   taxonomic level, culminating in window.VEIL_MODEL (Mollick's Veil of History).

   Hard constraint: the Homo sapiens leaf node IS window.VEIL_MODEL.
   It does not re-estimate human history. It references Mollick's data directly.
   life_tree.js must be loaded AFTER model.js.

   Sources:
   - Bar-On, Phillips & Milo (2018) PNAS — global biomass census
   - Whitman, Coleman & Wiebe (1998) — prokaryote census
   - van den Hoogen et al. (2019) Nature — global soil nematode abundance
   - Irigoien et al. (2014) Nature Communications — mesopelagic fish biomass
   - Kallmeyer et al. (2012) — global sediment bacteria
   - Smetacek (1999); Tréguer et al. (2018) — diatom abundance
   All life-count figures are order-of-magnitude estimates; uncertainty spans
   1–3 orders of magnitude for microbial levels, less for macro-organisms.
============================================================================= */
(function (root) {
  "use strict";

  /* ---- analogy text per cumulative-odds exponent ---- */
  const ANALOGIES = {
    0:  "You exist. Start here.",
    1:  "Rarer than tails on a coin.",
    2:  "Rarer than rolling two sixes.",
    3:  "Rarer than picking a specific day in three years.",
    5:  "Rarer than finding a specific person in a city.",
    7:  "Rarer than winning a national lottery.",
    10: "Rarer than being a specific person among all living humans today.",
    14: "Rarer than a specific grain of sand on a large beach.",
    18: "Rarer than a specific second in the age of the universe.",
    22: "Rarer than a specific star in 1,000 observable universes.",
    26: "Rarer than a specific atom in a drop of water.",
    29: "Rarer than a specific atom in a tablespoon of salt.",
    32: "Rarer than a specific atom in all Earth's oceans.",
    38: "Rarer than a specific atom in the entire Earth.",
  };

  function getAnalogy(exp) {
    const keys = Object.keys(ANALOGIES).map(Number).sort((a,b)=>a-b);
    let best = keys[0];
    for (const k of keys) { if (k <= exp) best = k; }
    return ANALOGIES[best];
  }

  /* ---- LIFE TREE ---- */
  /* totalLives: cumulative individual organism-lives ever, order-of-magnitude
     shareOfParent: fraction of parent's totalLives this node represents
     topDraw: the vignette for the most probable life at this level
     conditions: analogous to Mollick's poverty/mortality/literacy metrics */

  const TREE = {
    id: "all_life",
    label: "All Life",
    sublabel: "Every living thing that has ever existed on Earth",
    totalLives: 1e41,
    totalLivesRange: [1e39, 1e42],
    totalLivesDisplay: "~10⁴¹",
    shareOfParent: 1.0,
    person: "third",

    topDraw: {
      species: "Pelagibacter ubique (SAR11 clade)",
      location: "Open subtropical ocean, surface mixed layer",
      duration: "2–7 days",
      humanComparison: "a long weekend",
      whatYouDo: "Absorbs dissolved organic carbon through its membrane. Divides once. That is the entire work of a life.",
      neverExperiences: ["movement with intent", "hunger as sensation", "light or darkness", "warmth or cold", "another organism"],
      greatestThreat: "A bacteriophage — 40% of all marine bacteria are lysed by viruses every day",
      philosophicalNote: "There is no interior here. What happens, happens to chemistry.",
      jackpotOddsToNext: "1 in ~100 of being an archaeon"
    },

    conditions: [
      { label: "Lysed by phage / day", value: "40%", note: "Daily probability of viral death" },
      { label: "Genome size", value: "1,300 kb", note: "Smallest free-living genome known" },
      { label: "Lifespan", value: "2–7 days", note: "From division to lysis, starvation, or next division" }
    ],

    children: [
      {
        id: "bacteria",
        label: "Bacteria",
        sublabel: "Prokaryotes — no nucleus, oldest domain of life",
        totalLives: 1e41,
        totalLivesRange: [1e39, 1e42],
        totalLivesDisplay: "~10⁴¹",
        shareOfParent: 0.9999,
        person: "third",

        topDraw: {
          species: "Pelagibacter ubique (SAR11 clade)",
          location: "Open subtropical ocean, surface mixed layer",
          duration: "2–7 days",
          humanComparison: "a long weekend",
          whatYouDo: "Absorbs dissolved organic carbon through its membrane. Divides once, producing two daughters identical to itself. That is the entire work of a life.",
          neverExperiences: ["movement with intent", "hunger as sensation", "light or darkness", "warmth or cold", "danger as a concept", "another organism"],
          greatestThreat: "A bacteriophage — 40% of all marine bacteria are lysed by viruses every day. The period at the end of this sentence is ~500× wider than your entire body.",
          philosophicalNote: "There is no interior here. What happens, happens to chemistry.",
          jackpotOddsToNext: "~1 in 100 of being an archaeon"
        },

        conditions: [
          { label: "Lysed by phage / day", value: "40%", note: "Primary cause of bacterial death in the ocean" },
          { label: "Genome size", value: "1,300 kb", note: "Smallest free-living genome known — ~1,350 genes" },
          { label: "Lifespan", value: "2–7 days", note: "From division (birth) to lysis, starvation, or next division" }
        ],

        children: null
      },

      {
        id: "archaea",
        label: "Archaea",
        sublabel: "Prokaryotes — as distant from bacteria as bacteria are from us",
        totalLives: 1e38,
        totalLivesRange: [1e37, 1e39],
        totalLivesDisplay: "~10³⁸",
        shareOfParent: 0.001,
        person: "third",

        topDraw: {
          species: "Marine Group I Thaumarchaeota",
          location: "200–2,000 m depth, open ocean — cold, crushing pressure, permanent darkness",
          duration: "Days to weeks",
          humanComparison: "a workweek",
          whatYouDo: "Oxidises ammonia (NH₃) to nitrite — chemolithotrophy. Extracts energy from chemistry, not light. Has never, in the 3.5-billion-year history of its lineage, encountered sunlight.",
          neverExperiences: ["photosynthesis", "predation", "any signal beyond a chemical gradient", "sunlight"],
          greatestThreat: "Viral lysis or engulfment by a protozoan",
          philosophicalNote: "Genetically as distant from bacteria as bacteria are from humans. Looks nearly identical. The lesson of convergence runs in reverse.",
          jackpotOddsToNext: "~1 in 10,000 of being a Chromist"
        },

        conditions: [
          { label: "Habitat", value: "Deep ocean", note: "Most abundant at 200–2,000 m depth" },
          { label: "Metabolism", value: "Chemolithotrophy", note: "Energy from ammonia oxidation, not light or organic carbon" },
          { label: "Lifespan", value: "Days–weeks", note: "Similar generation time to bacteria" }
        ],

        children: null
      },

      {
        id: "chromista",
        label: "Chromista & Protozoa",
        sublabel: "Diatoms, brown algae, single-celled eukaryotes",
        totalLives: 1e37,
        totalLivesRange: [1e35, 1e38],
        totalLivesDisplay: "~10³⁷",
        shareOfParent: 0.0001,
        person: "third",

        topDraw: {
          species: "Thalassiosira weissflogii or Chaetoceros sp. (marine diatom)",
          location: "Sunlit surface ocean during a spring bloom — the most productive moment in the sea",
          duration: "1–4 days",
          humanComparison: "a long holiday weekend",
          whatYouDo: "Photosynthesises. Builds an intricate silica shell — a frustule — from dissolved silicates. Produces roughly 20% of Earth's oxygen. The entire food web of the ocean depends on the carbon it fixes.",
          neverExperiences: ["directed movement", "awareness of predation", "any response to danger more sophisticated than a chemical signal"],
          greatestThreat: "Nutrient exhaustion — the bloom crashes, it sinks as marine snow to the seafloor. Its silica shell will survive for millions of years, eventually compressed into diatomite rock.",
          philosophicalNote: "It transformed Earth's atmosphere, fed every fish that ever lived, and built structures that survived geological epochs. It did all of it without knowing.",
          jackpotOddsToNext: "~1 in 10,000,000 of being any animal"
        },

        conditions: [
          { label: "Oxygen produced", value: "~20%", note: "Of all Earth's annual photosynthesis — more than all rainforests" },
          { label: "Cell nucleus", value: "Yes", note: "First level with membrane-bound genetic archive" },
          { label: "Lifespan", value: "1–4 days", note: "Divides as fast as light and nutrients allow" }
        ],

        children: null
      },

      {
        id: "plantae",
        label: "Plantae",
        sublabel: "Land plants, red & green algae",
        totalLives: 1e24,
        totalLivesRange: [1e22, 1e26],
        totalLivesDisplay: "~10²⁴",
        shareOfParent: 1e-17,
        person: "third",

        topDraw: {
          species: "A green alga (Chlorophyta) — dominant by count among Plantae",
          location: "Ocean surface or freshwater bodies worldwide",
          duration: "Days to years depending on species",
          humanComparison: "anywhere from a weekend to a human lifetime",
          whatYouDo: "Photosynthesises. Drifts or anchors. Reproduces. Land plants (trees, grasses) are a tiny fraction of Plantae by individual count; most Plantae are microscopic green algae.",
          neverExperiences: ["directed movement", "sensation", "anything resembling experience"],
          greatestThreat: "Grazed by zooplankton, desiccation, or shade competition",
          philosophicalNote: "Plants are included here for completeness, but the 'you' the veil addresses cannot meaningfully be a plant — there is no subject to be behind the veil.",
          jackpotOddsToNext: "~1 in 1,000,000,000 of being any animal"
        },

        conditions: [
          { label: "Biomass dominance", value: "~450 Gt C", note: "Plants hold ~82% of all Earth biomass by carbon" },
          { label: "Individual count", value: "~3 trillion trees", note: "Plus vastly more microscopic green algae" },
          { label: "Experience", value: "None", note: "No nervous system; not a meaningful draw for the veil" }
        ],

        children: null
      },

      {
        id: "fungi",
        label: "Fungi",
        sublabel: "Mushrooms, yeasts, molds — the unit problem kingdom",
        totalLives: null,
        totalLivesRange: null,
        totalLivesDisplay: "???",
        shareOfParent: null,
        person: "third",
        unitProblem: true,

        topDraw: {
          species: "A soil ascomycete — the most diverse fungal group",
          location: "Forest soil, decomposing wood, or living inside plant roots (mycorrhizae)",
          duration: "Incoherent — a mycelium network can persist for thousands of years as one organism",
          humanComparison: "N/A",
          whatYouDo: "Decomposes organic matter, releasing carbon and nutrients. Forms mycorrhizal networks connecting plant roots across hectares. Produces spores in astronomical numbers.",
          neverExperiences: ["movement", "sensation", "clear individual identity"],
          greatestThreat: "Desiccation, competition from bacteria, or the death of its host plant",
          philosophicalNote: "The veil of ignorance cannot draw a 'life' from Fungi without defining what one fungal life is — a spore? A mycelium? The question is genuinely incoherent here.",
          jackpotOddsToNext: "Excluded from cumulative calculation — unit undefined"
        },

        conditions: [
          { label: "Unit problem", value: "Unresolved", note: "One mycelium = one organism, may span 10 km²" },
          { label: "Biomass", value: "~12 Gt C", note: "Third largest kingdom by biomass after plants and bacteria" },
          { label: "Lifespan", value: "Hours–millennia", note: "Spore to mycelium; Armillaria in Oregon is ~8,000 years old" }
        ],

        children: null
      },

      {
        id: "animalia",
        label: "Animalia",
        sublabel: "All animals — mostly nematodes and insects, not vertebrates",
        totalLives: 1e30,
        totalLivesRange: [1e28, 1e32],
        totalLivesDisplay: "~10³⁰",
        shareOfParent: 1e-10,
        person: "second",

        topDraw: {
          species: "A bacterivorous soil nematode (family Rhabditidae)",
          location: "5–15 cm below the surface of ordinary agricultural soil, in the water film around a soil particle",
          duration: "2–3 weeks",
          humanComparison: "a short holiday",
          whatYouDo: "You navigate soil pores using chemotaxis toward bacterial biofilms. Eat. Defecate. Reproduce. You have exactly 302 neurons — the complete wiring diagram of C. elegans has been mapped since 1986.",
          neverExperiences: ["vision", "sound", "warmth", "social interaction of any recognizable kind"],
          greatestThreat: "Predatory mites, carnivorous fungi that lasso passing nematodes with hyphal loops, or desiccation if the soil dries",
          philosophicalNote: "With 302 neurons you already experience something. No one knows what.",
          jackpotOddsToNext: "~1 in 1,000 of being an insect"
        },

        conditions: [
          { label: "% dying in first week", value: "50–80%", note: "High early mortality across nematode species" },
          { label: "Neuron count", value: "302", note: "C. elegans connectome — simplest fully mapped nervous system" },
          { label: "Sensory modalities", value: "3", note: "Touch, temperature, chemical gradients" }
        ],

        children: [
          {
            id: "nematoda",
            label: "Nematodes",
            sublabel: "Roundworms — the most numerous animals on Earth",
            totalLives: 1e29,
            totalLivesRange: [1e28, 1e30],
            totalLivesDisplay: "~10²⁹",
            shareOfParent: 0.90,
            person: "second",

            topDraw: {
              species: "Bacterivorous soil nematode (family Rhabditidae)",
              location: "5–15 cm underground in agricultural or forest soil, in the water film around a soil particle. The particle is the size of a small boulder to you.",
              duration: "2–3 weeks",
              humanComparison: "a short holiday",
              whatYouDo: "You navigate soil pores using chemotaxis toward bacterial biofilms. You eat bacteria by the thousands. You defecate. You reproduce if conditions allow. You have exactly 302 neurons — the complete wiring diagram of C. elegans, the simplest animal whose connectome is fully mapped.",
              neverExperiences: ["vision — you have no eyes", "sound", "social interaction", "warmth", "hunger as feeling rather than molecular gradient"],
              greatestThreat: "Predatory mites. Carnivorous fungi that throw lasso-loops of hyphae to catch you as you pass. Desiccation if the soil dries above your threshold.",
              philosophicalNote: "With 302 neurons you already experience something — sensation, aversion, attraction. No one knows what it is like.",
              jackpotOddsToNext: "~1 in 1,000 of being an insect"
            },

            conditions: [
              { label: "% dying in first week", value: "50–80%", note: "Most nematodes never reach reproductive age" },
              { label: "Neuron count", value: "302", note: "Fully mapped in C. elegans — simplest nervous system known" },
              { label: "Global abundance", value: "4.4 × 10²⁰", note: "Four of every five animals alive is a nematode (van den Hoogen 2019)" }
            ],

            children: null
          },

          {
            id: "insecta",
            label: "Insects",
            sublabel: "~10 quintillion alive today — mostly ants by count",
            totalLives: 1e28,
            totalLivesRange: [1e27, 1e29],
            totalLivesDisplay: "~10²⁸",
            shareOfParent: 0.09,
            person: "second",

            topDraw: {
              species: "Worker ant — Lasius niger (black garden ant) or a tropical Solenopsis species",
              location: "Underground tunnel network, 5–30 cm depth, temperate forest edge or tropical rainforest floor",
              duration: "~1 year",
              humanComparison: "one school year",
              whatYouDo: "You carry larvae. You tend the queen. You forage for food. You defend the nest. You will never reproduce — your reproductive system was suppressed by the colony's chemistry before you emerged. You are one of 100,000 to 500,000 sterile sisters. You are the peasant serf of the insect world: your labour, your body, your life in service of a collective that does not register you as an individual.",
              neverExperiences: ["individual reproduction", "choosing your role", "leaving the colony voluntarily", "seeing the night sky"],
              greatestThreat: "A spider, a ground beetle, or a boot",
              philosophicalNote: "You are the most socially complex organism below the vertebrates. You will spend your life as an anonymous unit in a collective whose purpose you serve but cannot know.",
              jackpotOddsToNext: "~1 in 10,000,000 of being a vertebrate"
            },

            conditions: [
              { label: "% sterile (workers)", value: "~95%", note: "Almost all individuals in eusocial colonies never reproduce" },
              { label: "Neuron count", value: "~1 million", note: "Enough for landmark navigation and colony coordination" },
              { label: "Colony size", value: "100k–500k", note: "Ant workers — effectively cells in a superorganism" }
            ],

            children: null
          },

          {
            id: "marine_invertebrate",
            label: "Marine Invertebrates",
            sublabel: "Copepods, krill, worms — the ocean's engine room",
            totalLives: 1e26,
            totalLivesRange: [1e25, 1e27],
            totalLivesDisplay: "~10²⁶",
            shareOfParent: 0.009,
            person: "second",

            topDraw: {
              species: "Copepod — Calanus finmarchicus (North Atlantic) or Acartia sp. (tropics)",
              location: "Open ocean — surface at night, 200–500 m depth by day",
              duration: "1–12 months",
              humanComparison: "a season",
              whatYouDo: "You filter-feed on diatoms near the surface each night. At dawn you descend hundreds of times your body length to escape visual predators. You rise again at dusk. This migration — up at night, down at dawn — you perform every single day of your life without variation or choice. You are transparent, 1–3 mm long, with six pairs of legs and antennae longer than your body.",
              neverExperiences: ["stillness", "warmth", "a surface", "darkness — you migrate toward light and away from it ceaselessly"],
              greatestThreat: "A herring, mackerel, or whale. Every major marine food web runs through you.",
              philosophicalNote: "Every whale that has ever lived ate something that ate you.",
              jackpotOddsToNext: "~1 in 1,000 of being a vertebrate"
            },

            conditions: [
              { label: "Daily vertical migration", value: "200–500 m", note: "Repeated every day of life without exception" },
              { label: "Global abundance", value: "~10¹⁸", note: "Possibly the most numerous multicellular animals on Earth" },
              { label: "Lifespan", value: "1–12 months", note: "Varies by species and temperature" }
            ],

            children: null
          },

          {
            id: "vertebrata",
            label: "Vertebrates",
            sublabel: "Fish, amphibians, reptiles, birds, mammals",
            totalLives: 1e22,
            totalLivesRange: [1e21, 1e23],
            totalLivesDisplay: "~10²²",
            shareOfParent: 0.00001,
            person: "second",

            topDraw: {
              species: "Bristlemouth fish (Cyclothone sp.) — probably the most numerous vertebrate on Earth",
              location: "200–1,000 m depth, mesopelagic zone — the twilight zone of the open ocean",
              duration: "1–2 years",
              humanComparison: "a gap year",
              whatYouDo: "You ascend toward the surface each night to feed on copepods. At dawn you descend back into cold darkness to avoid tuna, dolphins, and seabirds. Along your belly you carry a row of bioluminescent photophores that match the faint blue light from above — counterillumination, a camouflage against predators looking up. You are 2–5 cm long, smaller than a finger. You will live and die without a human ever seeing you in your natural habitat.",
              neverExperiences: ["direct sunlight", "surface air", "warmth above 10°C", "fresh water", "being seen"],
              greatestThreat: "A squid, a tuna, or a seabird on your nightly surface foray",
              philosophicalNote: "The most common vertebrate on Earth is a 3 cm fish that no human has ever seen alive in its natural habitat.",
              jackpotOddsToNext: "~1 in 10,000 of being a mammal"
            },

            conditions: [
              { label: "Depth", value: "200–1,000 m", note: "Mesopelagic zone — no direct sunlight, high pressure" },
              { label: "Body length", value: "2–5 cm", note: "Smaller than most people's thumbs" },
              { label: "Lifespan", value: "1–2 years", note: "Short life of vertical migration and predator evasion" }
            ],

            children: [
              {
                id: "fish",
                label: "Fish",
                sublabel: "90% of vertebrate lives — mostly in the deep ocean",
                totalLives: 1e21,
                totalLivesRange: [1e20, 1e22],
                totalLivesDisplay: "~10²¹",
                shareOfParent: 0.90,
                person: "second",

                topDraw: {
                  species: "Bristlemouth (Cyclothone sp.) or lanternfish (Myctophidae)",
                  location: "Mesopelagic zone, 200–1,000 m depth — the twilight zone, perpetually cold (4–10°C)",
                  duration: "1–2 years",
                  humanComparison: "a gap year",
                  whatYouDo: "You ascend to the surface nightly to feed on copepods. At dawn you descend into cold darkness. Your bioluminescent belly matches the faint blue from above — counterillumination against predators. You are 2–5 cm, invisible to humans, and almost certainly the most numerous vertebrate on Earth.",
                  neverExperiences: ["direct sunlight", "surface air", "warmth above 10°C", "being observed by any human ever"],
                  greatestThreat: "A squid, a tuna, or a seabird on your nightly ascent",
                  philosophicalNote: "Mesopelagic fish may contain more total biomass than all surface-caught fish combined — an invisible majority of vertebrate life.",
                  jackpotOddsToNext: "~1 in 10,000 of being a mammal"
                },

                conditions: [
                  { label: "Depth", value: "200–1,000 m", note: "Twilight zone — no direct sunlight" },
                  { label: "Body length", value: "2–5 cm", note: "Smaller than a human thumb" },
                  { label: "Lifespan", value: "1–2 years", note: "Irigoien et al. 2014 established vast undercount of mesopelagic fish" }
                ],

                children: null
              },

              {
                id: "aves",
                label: "Birds",
                sublabel: "~300 billion individuals — technically dinosaurs",
                totalLives: 1e20,
                totalLivesRange: [1e19, 1e21],
                totalLivesDisplay: "~10²⁰",
                shareOfParent: 0.08,
                person: "second",

                topDraw: {
                  species: "A small passerine — house sparrow (Passer domesticus) or a warbler",
                  location: "Temperate forest edge, agricultural margin, or urban area",
                  duration: "1–3 years in the wild",
                  humanComparison: "early childhood",
                  whatYouDo: "You forage for seeds, insects, and berries. You migrate if your species does. You build a nest, raise a clutch, lose most of your young to predators and cold. You are warm-blooded, highly social, and capable of song.",
                  neverExperiences: ["old age — almost no wild passerines reach senescence", "a full breeding season without loss", "life expectancy close to your captive lifespan"],
                  greatestThreat: "A cat, a hawk, or a cold winter with insufficient food",
                  philosophicalNote: "Birds are the surviving dinosaurs. The most likely draw within Aves is not an eagle or a parrot, but an anonymous sparrow in a hedgerow.",
                  jackpotOddsToNext: "~1 in 10,000 of being a mammal"
                },

                conditions: [
                  { label: "Lifespan (wild)", value: "1–3 years", note: "Most passerines; captive birds live 5–15×  longer" },
                  { label: "Warm-blooded", value: "Yes", note: "High metabolic rate; food is constant necessity" },
                  { label: "Global count", value: "~300 billion", note: "Roughly 40× the human population" }
                ],

                children: null
              },

              {
                id: "reptilia",
                label: "Reptiles",
                sublabel: "Lizards, snakes, crocodilians, turtles",
                totalLives: 1e19,
                totalLivesRange: [1e18, 1e20],
                totalLivesDisplay: "~10¹⁹",
                shareOfParent: 0.01,
                person: "second",

                topDraw: {
                  species: "A small lizard — anole (Anolis sp.) or skink",
                  location: "Tropical or subtropical forest floor or canopy, Americas or tropics",
                  duration: "2–5 years in the wild",
                  humanComparison: "a few years of early life",
                  whatYouDo: "You thermoregulate by moving between sun and shade. You hunt insects with your tongue and eyes. You are ectothermic — your speed and cognition depend on ambient temperature. You hold your territory. You die young.",
                  neverExperiences: ["warm blood — you cannot generate your own heat", "parental care beyond egg-laying in most species"],
                  greatestThreat: "A snake, a bird of prey, or a mammal",
                  philosophicalNote: "Lizards are the most numerous reptiles; the small, anonymous ones are overwhelmingly more common than the large iconic ones.",
                  jackpotOddsToNext: "~1 in 10,000 of being a mammal"
                },

                conditions: [
                  { label: "Thermoregulation", value: "Behavioral", note: "Must move to regulate temperature — dependent on environment" },
                  { label: "Lifespan (wild)", value: "2–5 years", note: "Small lizards; large reptiles live decades" },
                  { label: "Parental care", value: "Minimal", note: "Most species lay eggs and abandon them" }
                ],

                children: null
              },

              {
                id: "mammalia",
                label: "Mammals",
                sublabel: "Warm blood, live birth, nursing — mostly rodents and bats",
                totalLives: 1e18,
                totalLivesRange: [1e17, 1e19],
                totalLivesDisplay: "~10¹⁸",
                shareOfParent: 0.001,
                person: "second",

                topDraw: {
                  species: "Field vole (Microtus agrestis) or house mouse (Mus musculus)",
                  location: "Grass runways beneath winter snow or dense meadow, Western Europe, North America, or Central Asia",
                  duration: "3–18 months in the wild",
                  humanComparison: "a season or two",
                  whatYouDo: "You forage for seeds and grass stems. You hide. You breed. Up to ten litters per year with four to eight pups each — because evolution has calibrated your reproduction exactly to offset your mortality rate. You are a resource transfer mechanism: plant calories → vole → predator. Your heart beats 500–700 times per minute.",
                  neverExperiences: ["old age — almost no wild voles reach senescence", "safety, even briefly", "knowing whether your offspring survive", "a full year of life"],
                  greatestThreat: "A barn owl, a kestrel, a fox, or a weasel — population cycles of voles and their predators are one of ecology's most studied dynamics",
                  philosophicalNote: "You have warm blood. You nurse your young. You feel pain and fear in a way that is not metaphorical. You will almost certainly be eaten within the year.",
                  jackpotOddsToNext: "~1 in 10,000 of being a primate"
                },

                conditions: [
                  { label: "Predation mortality", value: ">80%/year", note: "Most wild small rodents are killed within their first year" },
                  { label: "Litter size", value: "4–8 pups", note: "Up to 10 litters/year — evolution's answer to being everyone's food" },
                  { label: "Heart rate", value: "500–700 bpm", note: "Metabolic rate reflects short, high-intensity life" }
                ],

                children: [
                  {
                    id: "rodentia_chiroptera",
                    label: "Rodents & Bats",
                    sublabel: "~70% of all mammal species and individuals",
                    totalLives: 1e18,
                    totalLivesRange: [1e17, 1e19],
                    totalLivesDisplay: "~10¹⁸",
                    shareOfParent: 0.80,
                    person: "second",

                    topDraw: {
                      species: "Field vole (Microtus agrestis) or house mouse (Mus musculus)",
                      location: "Grass runways beneath winter snow or dense meadow, temperate zone",
                      duration: "3–18 months in the wild",
                      humanComparison: "a season",
                      whatYouDo: "You forage, hide, breed, and run. Your heart beats 500–700 times per minute. You will almost certainly be eaten.",
                      neverExperiences: ["old age", "safety", "a full year of life"],
                      greatestThreat: "A barn owl, kestrel, fox, or weasel",
                      philosophicalNote: "The default mammal is not a whale or a lion. It is a small, warm animal that lives in the grass and is eaten.",
                      jackpotOddsToNext: "~1 in 16 of being a primate"
                    },

                    conditions: [
                      { label: "Predation mortality", value: ">80%/year", note: "Most wild rodents killed in their first year" },
                      { label: "Litter size", value: "4–8", note: "Up to 10 litters/year in some mouse species" },
                      { label: "Species count", value: "~2,500", note: "Rodents + bats = ~70% of all mammal species" }
                    ],

                    children: null
                  },

                  {
                    id: "other_mammals",
                    label: "Other Mammals",
                    sublabel: "Ungulates, carnivores, marsupials, cetaceans",
                    totalLives: 1e17,
                    totalLivesRange: [1e16, 1e18],
                    totalLivesDisplay: "~10¹⁷",
                    shareOfParent: 0.15,
                    person: "second",

                    topDraw: {
                      species: "A deer (Cervidae) or a small antelope — the most numerous large mammal group",
                      location: "Temperate forest, savanna, or grassland",
                      duration: "3–8 years in the wild",
                      humanComparison: "early childhood to early school years",
                      whatYouDo: "You graze or browse. You flee from predators. You participate in seasonal rut. You are warm-blooded, socially organised, and capable of individual recognition.",
                      neverExperiences: ["tool use", "abstract communication", "self-recognition in a mirror"],
                      greatestThreat: "A large carnivore (wolf, lion, leopard) or disease",
                      philosophicalNote: "Even the 'other' mammals are improbably complex — warm blood, individual identity, emotional bonds — and yet they are the consolation prize of the mammal lottery.",
                      jackpotOddsToNext: "~1 in 80 of being a primate"
                    },

                    conditions: [
                      { label: "Lifespan (wild)", value: "3–15 years", note: "Varies greatly; large carnivores live longer" },
                      { label: "Social structure", value: "Variable", note: "From solitary (many cats) to large herds (ungulates)" },
                      { label: "Parental care", value: "Months–years", note: "Extended compared to reptiles; shorter than primates" }
                    ],

                    children: null
                  },

                  {
                    id: "primates",
                    label: "Primates",
                    sublabel: "~500 species — grasping hands, social complexity, long childhoods",
                    totalLives: 1e16,
                    totalLivesRange: [1e15, 1e17],
                    totalLivesDisplay: "~10¹⁶",
                    shareOfParent: 0.05,
                    person: "second",

                    topDraw: {
                      species: "Rhesus macaque (Macaca mulatta) — among the most numerous non-human primates",
                      location: "Forest edge, temple grounds, or agricultural margin — the boundary zones between human settlements and wildland, across India, China, Thailand, Nepal",
                      duration: "8–15 years in the wild",
                      humanComparison: "childhood and early adolescence",
                      whatYouDo: "You spend roughly six hours per day foraging; the remainder managing social relationships: grooming, alliance-forming, dominance displays, counter-alliances, reconciliation after conflict. Your rank in the troop hierarchy — determined almost entirely by your mother's rank — governs your access to food, your chronic cortisol levels, and your lifespan. Low-ranking macaques have measurably worse health outcomes and shorter lives. This is Mollick's finding in miniature: the luck of birth placement determines outcomes, one level up from the human lottery.",
                      neverExperiences: ["abstract language — you have calls, but not syntax", "the ability to wonder about your own death as a concept", "writing", "fire"],
                      greatestThreat: "A leopard, a python, or — increasingly — a human expanding into the margin where you live",
                      philosophicalNote: "You already have politics, hierarchy, grief, and the luck of birth rank. You just cannot talk about it, which means you cannot build the thing talking about it makes possible: culture.",
                      jackpotOddsToNext: "~1 in 1,000 of being human"
                    },

                    conditions: [
                      { label: "Dominance rank", value: "Inherited", note: "Rank determined by mother's rank — birth lottery within lottery" },
                      { label: "Low-rank lifespan", value: "Shorter", note: "Chronic stress, higher cortisol, greater disease burden" },
                      { label: "Emotional repertoire", value: "Rich", note: "Grief, friendship, political scheming, fear of death (behaviorally)" }
                    ],

                    children: [
                      {
                        id: "non_human_primates",
                        label: "Non-Human Primates",
                        sublabel: "~500 species, ~1 billion individuals",
                        totalLives: 1e16,
                        totalLivesRange: [1e15, 1e17],
                        totalLivesDisplay: "~10¹⁶",
                        shareOfParent: 0.999,
                        person: "second",

                        topDraw: {
                          species: "Rhesus macaque (Macaca mulatta)",
                          location: "Forest edge or agricultural margin, South or Southeast Asia",
                          duration: "8–15 years in the wild",
                          humanComparison: "childhood to adolescence",
                          whatYouDo: "You manage a complex social life in a troop of 20–200, navigate a dominance hierarchy you were born into, forage for 6 hours a day, and groom your allies. You feel grief. You experience political betrayal. You play. Your rank shapes your entire life.",
                          neverExperiences: ["abstract language", "cumulative culture", "self-aware mortality", "fire"],
                          greatestThreat: "Leopard, python, or habitat loss to humans",
                          philosophicalNote: "The gap between this and human is 1 in 1,000 in probability — but it feels, from the inside, like an infinity.",
                          jackpotOddsToNext: "~1 in 1,000 of being human"
                        },

                        conditions: [
                          { label: "Troop size", value: "20–200", note: "Social group; dominance hierarchy within" },
                          { label: "Rank mobility", value: "Low", note: "Determined by birth (mother's rank); rarely changes" },
                          { label: "Theory of mind", value: "Partial", note: "Knows others have beliefs; limited recursive modeling" }
                        ],

                        children: null
                      },

                      {
                        id: "homo_sapiens",
                        label: "Homo sapiens",
                        sublabel: "117 billion births — the final level. Mollick's data takes over here.",
                        totalLives: null,   // set at runtime from window.VEIL_MODEL.TOTAL_BIRTHS * 1e9
                        totalLivesDisplay: "~117 billion",
                        shareOfParent: 0.001,
                        person: "second",
                        isMollickNode: true,  // hard constraint: delegate to window.VEIL_MODEL

                        topDraw: {
                          species: "A subsistence farmer — Neolithic or Classical era, South or East Asia",
                          location: "A mud-brick village on the Ganges or Yellow River plains",
                          duration: "~30–35 years (life expectancy at birth)",
                          humanComparison: "the median human life",
                          whatYouDo: "You farm. You pay tribute. You bury children — roughly half will not reach age 15. You work the same fields your grandparents worked and your grandchildren will work. You have language, memory, love, grief, song, and the ability to wonder. You are conscious. You have already won something extraordinary.",
                          neverExperiences: ["literacy", "travel beyond your village", "modern medicine", "electricity", "a world map"],
                          greatestThreat: "Childhood disease (50% chance before age 15), famine, or war",
                          philosophicalNote: "Even here, at the baseline of Mollick's distribution, you have won a lottery of ~10³¹ against the full history of life. The suffering is real. The context does not erase it. But the context changes what it means.",
                          mollickLink: "https://veil-of-history.netlify.app",
                          jackpotOddsToNext: null  // this is the final leaf — Mollick's data explores inside it
                        },

                        conditions: null,  // sourced from window.VEIL_MODEL.CONDITION at runtime

                        children: null
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  /* ---- compute cumulative odds at every node (depth-first) ---- */
  function walkTree(node, cumulativeOdds) {
    node.cumulativeOdds = cumulativeOdds;
    node.cumulativeExponent = node.shareOfParent == null ? null
      : Math.round(-Math.log10(Math.max(cumulativeOdds, 1e-45)));
    node.analogy = node.cumulativeExponent == null ? null : getAnalogy(node.cumulativeExponent);
    if (node.children) {
      node.children.forEach(child => {
        const childShare = child.shareOfParent == null ? 0 : child.shareOfParent;
        walkTree(child, cumulativeOdds * childShare);
      });
    }
  }
  walkTree(TREE, 1.0);

  /* ---- set Homo sapiens totalLives from Mollick model if available ---- */
  function initMollickNode() {
    if (typeof root.VEIL_MODEL !== "undefined") {
      const hsNode = findNode("homo_sapiens");
      if (hsNode) {
        const tb = root.VEIL_MODEL.TOTAL_BIRTHS;
        hsNode.totalLives = (typeof tb === "number" ? tb : 117.02) * 1e9;
      }
    }
  }

  function findNode(id, node) {
    node = node || TREE;
    if (node.id === id) return node;
    if (node.children) {
      for (const child of node.children) {
        const found = findNode(id, child);
        if (found) return found;
      }
    }
    return null;
  }

  initMollickNode();

  root.LIFE_TREE = TREE;
  root.LIFE_TREE_findNode = findNode;
  root.LIFE_TREE_getAnalogy = getAnalogy;

})(typeof window !== "undefined" ? window : globalThis);
