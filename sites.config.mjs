// One list drives everything: the showcase cards, each site's link,
// its share preview (Open Graph / Twitter tags), favicon links and app manifest.
//
// To add a new website:
//   1. Put its folder next to the others (it needs an index.html).
//   2. Add favicon.svg, favicon-32.png, apple-touch-icon.png, icon-512.png and og.jpg (1200x630) to it.
//   3. Add an entry below. `slug` becomes its link: https://your-domain/<slug>/

export const showcase = {
  name: 'Storefronts',
  title: 'Storefronts — website ideas for restaurants, cafes and ice cream shops',
  description:
    'See what your food business could look like online. Seven example websites for burger places, bakeries, gelato and ice cream shops, poke bars and juice brands.',
  themeColor: '#f4efe6',
  // How owners reach you. Leave a field empty to hide its button.
  // whatsapp: country code + number, digits only, e.g. '919876543210'
  contact: {
    email: '',
    whatsapp: '',
  },
};

export const sites = [
  {
    slug: 'crav',
    dir: 'Burger',
    name: 'CRAV',
    category: 'For burger restaurants',
    description:
      'A loud, fun homepage that makes people hungry: big food on the first screen, your story, your locations and an Order now button that is always in reach.',
    shareDescription:
      'Artisan smashed burgers, fresh ingredients and bold flavour. Est. 1997, Navarra.',
    color: '#f91814',
    background: '#f5e3cd',
    // folders inside the site that are not used by the page and should not be deployed
    exclude: ['burger-images', 'tailwind.src.css'],
  },
  {
    slug: 'butterly',
    dir: 'Cookie-1',
    name: 'Butterly',
    category: 'For bakeries & sweet shops',
    description:
      'Sell online straight from the homepage. Customers spin your product in 3D, pick a size and quantity, and add it to the cart.',
    shareDescription:
      'Golden, buttery cookies slow baked in small batches, in an embossed cobalt tin.',
    color: '#1F5FE0',
    background: '#1F5FE0',
  },
  {
    slug: 'gelato-lab',
    dir: 'Ice-cream-1',
    name: 'Gelato Lab',
    category: 'For gelato & dessert parlours',
    description:
      'Your flavours served like a tasting counter: each one turns to the front, so visitors browse the whole menu in seconds.',
    shareDescription: 'Artisan gelato: five flavours on a marble lazy-susan.',
    color: '#8a4b4b',
    background: '#c49a9a',
  },
  {
    slug: 'melto',
    dir: 'Ice-cream-2',
    name: 'Melto',
    category: 'For ice cream shops & brands',
    description:
      'Show off every flavour in one line-up, then let people build a 3-pack deal. Made to turn browsing into orders.',
    shareDescription: 'Five frozen flavours in a crisp wrapped cone. Slow churned, fast frozen.',
    color: '#1c1c1e',
    background: '#f4c27a',
  },
  {
    slug: 'moo-moo',
    dir: 'Milk-1',
    name: 'Moo-Moo',
    category: 'For drink & dairy brands',
    description:
      'A warm, friendly brand page with a product for every flavour and a short story about what makes yours different.',
    shareDescription:
      'Creamy oat milk, no cows involved. Whole oats, no added sugar, foams like a dream.',
    color: '#1f2a3a',
    background: '#fbe39b',
  },
  {
    slug: 'poke-pal',
    dir: 'Restaurant-1',
    name: 'Poke Pal',
    category: 'For poke, salad & bowl bars',
    description:
      'Customers build their own bowl right on the page: base, toppings, sauce and a side, with the price adding up as they go.',
    shareDescription:
      'Fresh bowls, better days. Build your poke bowl, sauce it up and grab a side.',
    color: '#17666a',
    background: '#17666a',
  },
  {
    slug: 'blendy',
    dir: 'Smoothie-1',
    name: 'Blendy',
    category: 'For juice bars & smoothie shops',
    description:
      'Bright and fresh: one screen per flavour, with real fruit floating around the bottle. Swap in your own drinks and colours.',
    shareDescription: 'Real fruit smoothies: Berry, Kiwi, Banana and Strawberry. No added sugar.',
    color: '#d6577a',
    background: '#f2afc0',
  },
];
