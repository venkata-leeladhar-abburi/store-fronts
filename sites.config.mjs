// One list drives everything: the showcase cards, each site's link,
// its share preview (Open Graph / Twitter tags), favicon links and app manifest.
//
// To add a new website:
//   1. Put its folder next to the others (it needs an index.html).
//   2. Add favicon.svg, favicon-32.png, apple-touch-icon.png, icon-512.png and og.jpg (1200x630) to it.
//   3. Add an entry below. `slug` becomes its link: https://your-domain/<slug>/

export const showcase = {
  name: 'Storefronts',
  title: 'Storefronts — seven food & drink websites',
  description:
    'Burgers, butter cookies, gelato, wrapped cones, oat milk, poke bowls and smoothies. Seven hand-built brand websites, each on its own shareable link.',
  themeColor: '#f4efe6',
};

export const sites = [
  {
    slug: 'crav',
    dir: 'Burger',
    name: 'CRAV',
    category: 'Smash burger restaurant',
    description:
      'Smashed burgers with peel-off stickers, a burger with eyes and a paper plane that flies a world tour as you scroll.',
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
    category: 'Butter cookie shop',
    description:
      'Small-batch butter cookies in an embossed cobalt tin that you can spin in 3D before you pick a size.',
    shareDescription:
      'Golden, buttery cookies slow baked in small batches, in an embossed cobalt tin.',
    color: '#1F5FE0',
    background: '#1F5FE0',
  },
  {
    slug: 'gelato-lab',
    dir: 'Ice-cream-1',
    name: 'Gelato Lab',
    category: 'Artisan gelato parlour',
    description:
      'Five gelato bowls on a marble lazy-susan. Turn it to bring the next flavour to the front.',
    shareDescription: 'Artisan gelato: five flavours on a marble lazy-susan.',
    color: '#8a4b4b',
    background: '#c49a9a',
  },
  {
    slug: 'melto',
    dir: 'Ice-cream-2',
    name: 'Melto',
    category: 'Wrapped ice cream cones',
    description:
      'Five frozen flavours in a crisp wrapped cone, from mango sticky rice to black sesame, with a build-your-3-pack deal.',
    shareDescription: 'Five frozen flavours in a crisp wrapped cone. Slow churned, fast frozen.',
    color: '#1c1c1e',
    background: '#f4c27a',
  },
  {
    slug: 'moo-moo',
    dir: 'Milk-1',
    name: 'Moo-Moo',
    category: 'Oat milk brand',
    description:
      'A sunny oat milk with hand-drawn fields, a carton for every flavour and a story wheel that turns as you scroll.',
    shareDescription:
      'Creamy oat milk, no cows involved. Whole oats, no added sugar, foams like a dream.',
    color: '#1f2a3a',
    background: '#fbe39b',
  },
  {
    slug: 'poke-pal',
    dir: 'Restaurant-1',
    name: 'Poke Pal',
    category: 'Poke bowl ordering',
    description:
      'Build your own poke bowl on a steel counter: grab rice, add toppings, drizzle a sauce and check out.',
    shareDescription:
      'Fresh bowls, better days. Build your poke bowl, sauce it up and grab a side.',
    color: '#17666a',
    background: '#17666a',
  },
  {
    slug: 'blendy',
    dir: 'Smoothie-1',
    name: 'Blendy',
    category: 'Real fruit smoothies',
    description:
      'One bottle per flavour, Berry, Kiwi, Banana and Strawberry, with the fruit flying around it.',
    shareDescription: 'Real fruit smoothies: Berry, Kiwi, Banana and Strawberry. No added sugar.',
    color: '#d6577a',
    background: '#f2afc0',
  },
];
