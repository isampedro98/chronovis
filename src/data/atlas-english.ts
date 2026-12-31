/** Display-only translations keyed by stable editorial IDs. Source data stays unchanged. */
export const englishEvents: Record<string, [title: string, shortTitle: string | null, summary: string]> = {
  "ww1": ["First World War", "World War I", "Large-scale industrialized warfare accelerated command, logistics, artillery coordination and communications across the continent."],
  "military-radio": ["Expansion of military radio during the First World War", "Military radio", "Wireless radio evolved from a specialist resource into a standard military capability for field coordination, naval signals and command networks."],
  "military-aviation-ww1": ["Military aviation and aerial reconnaissance during the First World War", "Military aviation", "The First World War transformed aviation into a tool for reconnaissance, fire adjustment, aerial combat and bombing, accelerating military aviation development."],
  "tanks-mechanized-ww1": ["Tanks and mechanized warfare during the First World War", "Tanks", "The emergence of the tank introduced armored mobility, protection and firepower to the battlefield, anticipating twentieth-century mechanized warfare."],
  "broadcast-radio-era": ["Expansion of mass radio broadcasting", "Mass radio", "Radio became a mass medium during the interwar period, creating national and international networks of information, propaganda and culture."],
  "civil-aviation-interwar": ["Expansion of interwar civil aviation", "Civil aviation", "Civil aviation and air infrastructure grew steadily between the wars, transferring military innovations into transport, mail and international connectivity."],
  "ww2": ["Second World War", "World War II", "A global-scale total war closely linking industrial production, science, intelligence and new operational technologies."],
  "radar": ["Development of radar during the Second World War", "Radar", "Radar matured into a decisive surveillance and air-defense technology, transforming interception, naval warfare and early-warning systems."],
  "jet-propulsion-ww2": ["Jet engines and jet aviation during the Second World War", "Jet engines", "The war accelerated the transition from propeller aircraft to jet propulsion, opening a new era in speed, altitude and aircraft design."],
  "v2-rocketry": ["V-2 rockets and ballistic missiles", "V-2 rockets", "The V-2 demonstrated the military potential of long-range rocketry and connected total war with the future space and missile races."],
  "manhattan-project": ["Nuclear technology and the Manhattan Project", "Manhattan Project", "Large-scale military research integrated physics, engineering and industry, establishing a model for postwar strategic technology programs."],
  "colossus": ["Colossus and wartime cryptographic computing", "Colossus", "Programmable electronic computing emerged in wartime cryptanalysis and showed that information processing could offer a strategic advantage."],
  "eniac": ["ENIAC", null, "ENIAC demonstrated large-scale general electronic computing and served as a bridge between wartime calculation and postwar computer systems."],
  "cold-war": ["Cold War", "Cold War", "Global rivalry between the United States and the Soviet Union following the Second World War, marked by containment, espionage, proxy conflicts, the nuclear race and technological competition without direct war between the superpowers."],
  "transistor": ["Transistor", null, "Created at Bell Labs to overcome the limitations of vacuum tubes, the transistor enabled electronic miniaturization and became the physical foundation of modern computing, telecommunications and electronics."],
  "korean-war": ["Korean War", null, "One of the first major armed conflicts of the Cold War, showing how rivalry between superpowers could be fought in regional settings."],
  "sputnik-crisis": ["Space race", "Space race", "The space race was a prolonged geopolitical, technological and symbolic competition between superpowers, closely tied to Cold War strategy."],
  "sputnik": ["Sputnik", null, "The first artificial satellite marked the operational beginning of the space age and reinforced the connection between rockets and security strategy."],
  "apollo-program": ["Apollo program", "Apollo program", "The Apollo program embodied Cold War space competition and drove advances in rocketry, guidance, materials, telecommunications and mission systems."],
  "integrated-circuit": ["Integrated circuit", null, "Integrating multiple components on one chip made electronic circuits scalable and accelerated miniaturization for guidance, communications, computing and later microprocessor development."],
  "cuban-missile-crisis": ["Cuban Missile Crisis", null, "A brief but acute nuclear confrontation that exposed the pressures of command and control in the thermonuclear era."],
  "vietnam-war": ["Vietnam War", null, "A prolonged proxy conflict that expanded surveillance, air mobility and data-supported military planning under Cold War conditions."],
  "arpanet": ["ARPANET", null, "ARPANET demonstrated packet switching and became a foundational milestone for the future internet."],
  "gps-origins": ["Origins of the GPS program", "GPS program", "The Navstar GPS program established satellite navigation as a strategic system for timing, guidance, precision and mobility."],
  "personal-computing": ["Era of personal computing", "Personal computing", "Microprocessors and consumer hardware extended digital capabilities beyond the state and large institutions, broadening the social base of computing."],
  "soviet-afghan-war": ["Soviet–Afghan War", null, "A late Cold War proxy conflict demonstrating the geopolitical effects of prolonged insurgencies with external support."],
  "berlin-wall-fall": ["Fall of the Berlin Wall", null, "The opening of the Berlin Wall became a symbolic milestone in the collapse of the Soviet bloc and the final phase of the Cold War."],
  "world-wide-web": ["World Wide Web", "Web", "The web made networked information widely accessible and transformed the internet into a mass communication medium."],
  "gulf-war": ["Gulf War", null, "A brief conflict often cited for precision operations, satellite navigation and real-time media visibility."],
  "gps-civilian": ["Civilian expansion of GPS", "Civilian GPS", "Full GPS operation and the removal of Selective Availability brought satellite navigation into logistics, transport and everyday life."],
  "war-on-terror": ["War on Terror", "War on Terror", "A prolonged period of transnational conflict that normalized remote surveillance, persistent targeting and cross-border counterterrorism operations."],
  "drone-warfare": ["Rise of drone warfare", "Drone warfare", "Operational adoption of armed drones made them central to persistent surveillance and precision operations during the War on Terror."],
  "stuxnet": ["Stuxnet and the visibility of cyberwarfare", "Stuxnet", "Stuxnet made it publicly apparent that malware could sabotage industrial systems and produce physical effects, establishing cyberwarfare as a strategic and infrastructure issue."],
  "hybrid-conflict-era": ["Modern era of hybrid and cyber conflict", "Hybrid conflict", "Conflicts increasingly combine conventional force, cyber operations, disinformation, sanctions and pressure on infrastructure."],
  "russo-ukrainian-war": ["Russo-Ukrainian War", "Russo-Ukrainian War", "The conflict combines conventional attrition, drones, satellite connectivity, cyber operations and open-source intelligence."],
  "ai-autonomy": ["AI and autonomous systems in warfare", "AI in warfare", "Machine learning, autonomy and decision-support systems increasingly influence intelligence, targeting, logistics and defense planning."],
  "generative-ai": ["Era of generative AI", "Generative AI", "Generative models accelerated synthetic media, automation of cognitive work and debate over how AI transforms defense, intelligence and information operations."]
};
export const englishCategories: Record<string, string> = {
  "world-war": "World war", "cold-war": "Cold War", "proxy-war": "Proxy war", "hybrid-war": "Hybrid warfare",
  computing: "Computing", telecommunications: "Telecommunications", aerospace: "Aerospace", navigation: "Mobility / navigation", "cyber-ai": "Cyber / AI"
};
export const englishGroups: Record<string, string> = { wars: "Wars / Geopolitics", technology: "Technology / Science" };
export const englishPeriods: Record<string, {title: string; description: string; contextNote?: string}> = {
  "world-wars": {title: "1914–1945 · World wars", description: "The first period focuses on the world wars and the first large-scale technological accelerations.", contextNote: "The relative gap between 1918 and 1935 is intentional: it represents a transition between wars, with less direct global conflict and military technological acceleration less comparable to the major wartime peaks."},
  "cold-war": {title: "1946–1991 · Cold War", description: "The second period covers bipolar rivalry, the space race, proxy conflicts and postwar technological infrastructure.", contextNote: "The Cold War is shown as a contextual band so its duration does not visually obscure the other developments of this period."},
  modernity: {title: "1992–2026 · Modern era", description: "The third period focuses on digital globalization, satellite navigation, networked warfare, cyber conflict and artificial intelligence."}
};
export const englishSourceKinds: Record<string, string> = {
  museo: "Museum", enciclopedia: "Encyclopedia", archivo: "Archive", "organismo-estatal": "Government agency", "think-tank": "Think tank", "alianza-intergubernamental": "Intergovernmental alliance", "agencia-espacial": "Space agency", academia: "Academia / university", industria: "Industry / laboratory", "agencia-defensa": "Defense agency"
};
