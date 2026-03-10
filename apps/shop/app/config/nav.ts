/**
 * Navigation config for the shop mega-menu.
 * Sections define top-level nav items and optional dropdown columns.
 * categorySlug links a section to a ProductCategory for "Our Favs" featured products.
 */
export type NavLink = { label: string; href: string };

export type NavColumn = {
  heading: string;
  links: NavLink[];
};

export type NavSection = {
  id: string;
  label: string;
  href: string;
  /** Dropdown columns (e.g. "By Occasion", "Our Favs"). Omit for a single link with no dropdown. */
  columns?: NavColumn[];
  /** Category slug to use for featured products in the mega-menu (e.g. "flowers"). */
  categorySlug?: string;
};

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'flowers',
    label: 'Flowers',
    href: '/products/flowers',
    categorySlug: 'flowers',
    columns: [
      {
        heading: 'By Occasion',
        links: [
          { label: 'Romantic Flowers', href: '/products/flowers?occasion=romantic' },
          { label: 'New Born Baby Flowers', href: '/products/flowers?occasion=baby' },
          { label: 'Condolence Flowers', href: '/products/flowers?occasion=condolence' },
          { label: 'Get Well Soon Flowers', href: '/products/flowers?occasion=get-well' },
          { label: 'Celebrations Flowers', href: '/products/flowers?occasion=celebration' },
          { label: 'Thank You Flowers', href: '/products/flowers?occasion=thank-you' },
          { label: 'View All', href: '/products/flowers' },
        ],
      },
      {
        heading: 'Subscription Flowers',
        links: [
          { label: 'Subscription For You', href: '/products/flowers?occasion=subscription' },
          { label: 'Gift a Subscription', href: '/products/flowers?occasion=subscription-gift' },
        ],
      },
    ],
  },
  {
    id: 'gift-hampers',
    label: 'Gift Hampers',
    href: '/products/gift-hampers',
    categorySlug: 'gift-hampers',
    columns: [
      {
        heading: "Who's it for?",
        links: [
          { label: 'Hampers For Her', href: '/products/gift-hampers?recipient=her' },
          { label: 'Hampers For Him', href: '/products/gift-hampers?recipient=him' },
          { label: 'New mum & baby', href: '/products/gift-hampers?recipient=new-mum' },
          { label: 'Corporate', href: '/products/gift-hampers?recipient=corporate' },
          { label: 'View All', href: '/products/gift-hampers' },
        ],
      },
      {
        heading: 'Type',
        links: [
          { label: 'Wine Gift Hampers', href: '/products/gift-hampers?occasion=wine' },
          { label: 'Whisky Gift Hampers', href: '/products/gift-hampers?occasion=whisky' },
          { label: 'Tea & Coffee Gift Hampers', href: '/products/gift-hampers?occasion=tea-coffee' },
        ],
      },
    ],
  },
  {
    id: 'her',
    label: 'Her',
    href: '/products/for-her',
    categorySlug: 'for-her',
    columns: [
      {
        heading: 'Recipient',
        links: [
          { label: 'Gifts for mum', href: '/products?recipient=mum' },
          { label: 'Gifts for girlfriends', href: '/products?recipient=girlfriend' },
          { label: 'Gifts for wives', href: '/products?recipient=wife' },
          { label: 'Gifts for sisters', href: '/products?recipient=sister' },
          { label: 'Gifts for friends', href: '/products?recipient=friend' },
          { label: 'View All', href: '/products?recipient=her' },
        ],
      },
      {
        heading: 'Occasion',
        links: [
          { label: 'New Baby Gifts', href: '/products?occasion=baby' },
          { label: 'Anniversary gifts for her', href: '/products?occasion=anniversary' },
          { label: 'Wedding gifts for her', href: '/products?occasion=wedding' },
          { label: 'Graduation gifts for her', href: '/products?occasion=graduation' },
        ],
      },
    ],
  },
  {
    id: 'him',
    label: 'Him',
    href: '/products/for-him',
    categorySlug: 'for-him',
    columns: [
      {
        heading: 'Recipient',
        links: [
          { label: 'Gifts for boyfriends', href: '/products?recipient=boyfriend' },
          { label: 'Gifts for husbands', href: '/products?recipient=husband' },
          { label: 'Gifts for dads', href: '/products?recipient=dad' },
          { label: 'Gifts for grandpa', href: '/products?recipient=grandpa' },
          { label: 'View All', href: '/products?recipient=him' },
        ],
      },
      {
        heading: 'Occasion',
        links: [
          { label: 'Gift hampers for him', href: '/products/gift-hampers?recipient=him' },
          { label: 'Anniversary gifts for him', href: '/products?occasion=anniversary' },
          { label: 'Wedding gifts', href: '/products?occasion=wedding' },
          { label: 'Graduation gifts for him', href: '/products?occasion=graduation' },
        ],
      },
    ],
  },
  {
    id: 'more-gift-ideas',
    label: 'More Gift Ideas',
    href: '/products',
    columns: [
      {
        heading: 'Gifts by Occasion',
        links: [
          { label: 'Celebrations', href: '/products?occasion=celebration' },
          { label: 'Romantic Gifts', href: '/products?occasion=romantic' },
          { label: 'Graduation gifts', href: '/products?occasion=graduation' },
          { label: 'Anniversary gifts', href: '/products?occasion=anniversary' },
          { label: 'Wedding gifts', href: '/products?occasion=wedding' },
          { label: 'New baby gifts', href: '/products?occasion=baby' },
          { label: 'Get well soon gifts', href: '/products?occasion=get-well' },
          { label: 'Just because gifts', href: '/products' },
        ],
      },
      {
        heading: 'Shop',
        links: [
          { label: 'Flowers', href: '/products/flowers' },
          { label: 'Gift Hampers', href: '/products/gift-hampers' },
          { label: 'Gift Cards', href: '/products/gift-cards' },
          { label: 'Scented Candles', href: '/products/scented-candles' },
          { label: 'Chocolates', href: '/products/chocolates' },
          { label: 'View All', href: '/products' },
        ],
      },
    ],
  },
  {
    id: 'cards',
    label: 'Cards',
    href: '/products/cards',
    categorySlug: 'cards',
    columns: [
      {
        heading: 'Celebrations',
        links: [
          { label: 'Graduation Cards', href: '/products/cards?occasion=graduation' },
          { label: 'Anniversary Cards', href: '/products/cards?occasion=anniversary' },
          { label: 'New Baby Cards', href: '/products/cards?occasion=baby' },
        ],
      },
      {
        heading: 'Recipient',
        links: [
          { label: 'Cards For Mum', href: '/products/cards?recipient=mum' },
          { label: 'Cards For Dad', href: '/products/cards?recipient=dad' },
        ],
      },
      {
        heading: 'Sentiment',
        links: [
          { label: 'Romantic Cards', href: '/products/cards?occasion=romantic' },
          { label: 'Thank You Cards', href: '/products/cards?occasion=thank-you' },
          { label: 'Sympathy Cards', href: '/products/cards?occasion=sympathy' },
          { label: 'View All', href: '/products/cards' },
        ],
      },
    ],
  },
  {
    id: 'corporate-gifts',
    label: 'Corporate Gifts',
    href: '/contact',
    // No columns = single link, no dropdown
  },
];
