import { CorrectionItem, NewsArticle } from '../types/news';

export const INITIAL_ARTICLES: NewsArticle[] = [
  {
    id: 'regional-rail-electrification',
    title: 'Regional Rail Authority Approves $1.8 Billion Corridor Electrification Plan',
    deck: 'The five-year modernization program aims to cut peak commuter travel times by twenty-two minutes and phase out diesel locomotives across twelve suburban stations.',
    category: 'World',
    author: 'Eleanor Vance',
    authorTitle: 'Transit & Infrastructure Correspondent',
    publishedAt: 'December 8, 2026',
    readTime: '5 min read',
    verdict: 'Metro & Transit Desk',
    imageUrl: '/src/assets/images/real_transit_rail_1796747563510.jpg',
    imageCaption: 'Morning commuters board an electric regional train at Central Terminal Platform 4 on Tuesday.',
    tier: 'lead',
    pullQuote: '“Electrifying the outer commuter loop gives riders reliable ten-minute headways without adding a single lane of highway asphalt.”',
    paragraphs: [
      'Regional transit commissioners voted 7-to-2 Tuesday morning to greenlight the most extensive rail modernization package in three decades, committing $1.8 billion in federal matching grants and municipal bonds to electrify forty-six miles of commuter track.',
      'Under the phased schedule released by the authority, overhead catenary installation will begin along the northern corridor in April, allowing battery-electric and overhead-powered trainsets to replace aging diesel units by late 2029.',
      'Transit planners projected that faster acceleration and upgraded signaling blocks will trim average door-to-door commutes from outlying suburbs into the downtown core by twenty-two minutes during peak morning hours.',
      'Business groups and municipal mayors along the corridor broadly backed the vote, noting that reliable rail frequency has become a decisive factor in attracting both employers and middle-income housing development near station plazas.'
    ],
    plausibilityCount: 418
  },
  {
    id: 'grid-battery-storage-milestone',
    title: 'Utility-Scale Battery Farms Cut Evening Peak Fuel Demand Across Western Grid',
    deck: 'New four-hour lithium-iron-phosphate installations absorbed surplus midday solar power and stabilized wholesale electricity prices through autumn.',
    category: 'Tech',
    author: 'Julian Mercer',
    authorTitle: 'Energy & Climate Reporter',
    publishedAt: 'December 8, 2026',
    readTime: '4 min read',
    verdict: 'Energy Desk',
    imageUrl: '/src/assets/images/real_grid_energy_1796747563190.jpg',
    imageCaption: 'Modular battery storage enclosures alongside a 240-megawatt solar array outside Bakersfield.',
    tier: 'secondary',
    pullQuote: '“Storage has moved from pilot projects to the workhorse balancing the grid every evening between five and nine o’clock.”',
    paragraphs: [
      'Grid operators reported Monday that newly commissioned utility-scale battery banks supplied nearly eighteen percent of evening ramp demand during the past quarter, sharply reducing reliance on fast-start natural gas peaker plants.',
      'Once constrained by high cell costs and interconnection backlogs, large-scale storage deployments doubled year over year as standardized modular enclosures accelerated substation hookups.',
      'Energy analysts cautioned that multi-day winter wind lulls will still require diversified transmission links and long-duration storage chemistry, even as four-hour batteries reshape daily wholesale markets.'
    ],
    plausibilityCount: 289
  },
  {
    id: 'semiconductor-packaging-expansion',
    title: 'Chipmakers Shift Capital Toward Advanced Packaging as Optical Interconnects Scale',
    deck: 'Foundry engineers say squeezing more compute into server racks now depends as much on glass substrates and wafer bonding as on smaller transistors.',
    category: 'Tech',
    author: 'Clara Chen',
    authorTitle: 'Semiconductors & Hardware Desk',
    publishedAt: 'December 8, 2026',
    readTime: '4 min read',
    verdict: 'Technology Desk',
    imageUrl: '/src/assets/images/real_semiconductor_lab_1796747563350.jpg',
    imageCaption: 'A process engineer inspects a 300-millimeter silicon wafer inside a cleanroom metrology bay.',
    tier: 'secondary',
    pullQuote: '“The bottleneck is no longer just how small you can etch a gate—it is how fast you can move data between neighboring dies.”',
    paragraphs: [
      'Major semiconductor manufacturers are directing record capital budgets toward advanced chiplet packaging facilities, betting that tighter three-dimensional die stacking will drive the next wave of data-center efficiency gains.',
      'In cleanroom briefings this week, engineering leads highlighted rapid progress in co-packaged optics and glass-core substrates designed to withstand higher thermal loads without warping.',
      'Supply-chain economists noted that regional assembly and test hubs are expanding alongside front-end fabs, creating specialized technician roles across metrology, thermal modeling, and automated inspection.'
    ],
    plausibilityCount: 312
  },
  {
    id: 'maritime-port-automation-trade',
    title: 'Container Ports Expand Shore-Power Berths as Global Freight Schedules Normalize',
    deck: 'Port authorities report turnaround times have returned to pre-2020 baselines while new high-voltage dockside hookups curb harbor emissions.',
    category: 'World',
    author: 'Henrik Lindqvist',
    authorTitle: 'Global Trade Bureau',
    publishedAt: 'December 7, 2026',
    readTime: '4 min read',
    verdict: 'Global Trade',
    imageUrl: '/src/assets/images/real_harbor_port_1796747563876.jpg',
    imageCaption: 'Gantry cranes unload container vessels at dawn as shore-side electrical hookups power auxiliary ship systems.',
    tier: 'secondary',
    pullQuote: '“Predictable berth windows matter more to manufacturers than record-low spot rates.”',
    paragraphs: [
      'Container terminals across major Atlantic and Pacific gateways recorded their steadier vessel turnaround times in six years this autumn, aided by upgraded rail drayage links and digital berth scheduling.',
      'At the same time, port commissions have accelerated installation of high-voltage shore-power substations, enabling docked cargo vessels to shut down auxiliary diesel engines while cranes work the bays.',
      'Maritime carriers said cleaner port calls are increasingly written into long-term retail and automotive shipping contracts as corporations audit scope-three logistics emissions.'
    ],
    plausibilityCount: 254
  },
  {
    id: 'civic-museum-attendance-rebound',
    title: 'Municipal Museums Report Highest Autumn Attendance Since 2019 After Late-Hour Openings',
    deck: 'Thursday evening programming and free neighborhood admission passes helped draw younger visitors and families back to downtown cultural institutions.',
    category: 'Culture',
    author: 'Margaux Delacroix',
    authorTitle: 'Arts & Culture Desk',
    publishedAt: 'December 7, 2026',
    readTime: '3 min read',
    verdict: 'Culture Desk',
    tier: 'dispatch',
    paragraphs: [
      'Six major civic museums reported a fourteen percent rise in autumn foot traffic compared with last year, led by strong turnout for extended Thursday evening gallery hours.',
      'Curators credited partnerships with public libraries and neighborhood transit passes for lowering barriers to entry, turning midweek evenings into social anchor points for downtown districts.'
    ],
    plausibilityCount: 173
  },
  {
    id: 'independent-bookstores-print-growth',
    title: 'Independent Bookstores Expand Neighborhood Footprints Despite Rising Commercial Rents',
    deck: 'Bookshop owners point to curated staff picks, author salons, and steady print demand among readers under thirty-five.',
    category: 'Culture',
    author: 'Nadia Patel',
    authorTitle: 'Books & Publishing Reporter',
    publishedAt: 'December 6, 2026',
    readTime: '3 min read',
    verdict: 'Culture Desk',
    tier: 'dispatch',
    paragraphs: [
      'Independent booksellers opened twenty-eight new storefronts across regional metro neighborhoods this year, building on sustained interest in physical hardcovers and community reading clubs.',
      'Store owners said hosting weekly author Q&As and partnering with local coffee roasters has turned modest retail footprints into resilient neighborhood gathering places.'
    ],
    plausibilityCount: 196
  },
  {
    id: 'zoning-reform-infill-housing',
    title: 'Mid-Sized Cities Test Single-Staircase Building Codes to Unlock Infill Apartments',
    deck: 'Urban planners argue allowing compact four-to-six-story residential buildings on narrow lots makes family-sized two- and three-bedroom units viable.',
    category: 'Opinion',
    author: 'Arthur Pendelton',
    authorTitle: 'Urban Policy Columnist',
    publishedAt: 'December 6, 2026',
    readTime: '4 min read',
    verdict: 'Editorial Opinion',
    tier: 'dispatch',
    paragraphs: [
      'Walk through almost any historic streetcar neighborhood and you will spot graceful four-story brick apartment buildings tucked between corner shops and tree-lined side streets.',
      'Modernizing building codes to permit modern sprinklered single-stair designs on small urban parcels offers a practical path toward gentle density and brighter, cross-ventilated family apartments.'
    ],
    plausibilityCount: 342
  },
  {
    id: 'opinion-public-libraries-civic-infrastructure',
    title: 'Opinion: Public Libraries Remain Our Most Underappreciated Civic Infrastructure',
    deck: 'From cooling centers during summer heat waves to quiet study halls and small-business workshops, branch libraries deliver outsized civic returns.',
    category: 'Opinion',
    author: 'Editorial Board',
    authorTitle: 'The Metro Chronicle',
    publishedAt: 'December 5, 2026',
    readTime: '3 min read',
    verdict: 'Editorial Board',
    tier: 'dispatch',
    paragraphs: [
      'Few municipal institutions serve as many distinct needs under a single roof as a neighborhood library branch. On any weekday afternoon, retirees reading morning papers sit beside students preparing college applications and founders researching patent filings.',
      'As city councils weigh tight capital budgets for the coming fiscal year, preserving full seven-day branch hours should rank alongside street paving and water maintenance as essential infrastructure.'
    ],
    plausibilityCount: 410
  }
];

export const CORRECTIONS: CorrectionItem[] = [
  {
    id: 'c1',
    date: 'Dec 8',
    text: 'An earlier version of the transit report misstated the length of the northern commuter loop; the corridor covers 46 miles, not 42 miles.'
  },
  {
    id: 'c2',
    date: 'Dec 7',
    text: 'A caption in Monday’s energy section misspelled the name of the Bakersfield substation operator. It is Kern Valley Transmission.'
  },
  {
    id: 'c3',
    date: 'Dec 5',
    text: 'Thursday’s culture brief listed an incorrect closing hour for the Civic Art Pavilion; galleries remain open until 9:00 p.m. on Thursdays.'
  }
];
