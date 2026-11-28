/**
 * KRONOS × ATELIER — Complete 50-Piece Haute Horlogerie Collection
 * Modeled after Jacob & Co. signature watch architectures:
 * Astronomia (10), Bugatti Chiron & Twin Turbo (10), Epic X (10),
 * Billionaire & Caviar Haute Joaillerie (8), Casino Roulette & Five Time Zone (12).
 */

export const KRONOS_CATALOG = {
  basePrice: 38500,

  complications: {
    astronomia:  { label: 'Astronomia Celestial Carousel', price: 185000 },
    bugatti:     { label: 'W16 Hypercar Engine + Twin Tourbillon', price: 240000 },
    epicx:       { label: 'Epic X Architectural Bridges', price: 12000 },
    casino:      { label: 'Casino Working Roulette Wheel', price: 195000 },
    billionaire: { label: 'Billionaire Baguette Joaillerie', price: 420000 },
    fivetime:    { label: 'Five Time Zone World Dial', price: 8500 },
    tourbillon:  { label: 'Calibre K-01 Flying Tourbillon', price: 0 }
  },

  metals: {
    roseGold:        { label: '18K Imperial Rose Gold',   short: '18K Rose Gold',     price: 12000 },
    yellowGold:      { label: '18K Royal Yellow Gold',    short: '18K Yellow Gold',   price: 11500 },
    titanium:        { label: 'Grade 5 Brushed Titanium', short: 'Grade 5 Titanium',  price: 0 },
    forgedCarbon:    { label: 'Stealth Forged Carbon',    short: 'Forged Carbon',     price: 16500 },
    blackDLC:        { label: 'Black DLC Titanium',       short: 'Black DLC',         price: 6500 },
    platinum:        { label: 'Platinum 950 Ice',         short: 'Platinum 950',      price: 28000 },
    sapphireClear:   { label: 'Full Clear Sapphire Case', short: 'Sapphire Crystal',  price: 95000 },
    emeraldSapphire: { label: 'Green Emerald Sapphire',   short: 'Emerald Sapphire',  price: 115000 }
  },

  bezels: {
    octagonal:       { label: 'Royal Octagonal (8 Bolts)',  short: 'Octagonal',        price: 0 },
    fluted:          { label: 'Fluted Geneva Dress',        short: 'Fluted',           price: 1800 },
    tachymeter:      { label: 'Ceramic Tachymeter Scale',   short: 'Tachymeter',       price: 2400 },
    smooth:          { label: 'Mirror-Polished Classic',    short: 'Smooth',           price: 600 },
    baguetteDiamond: { label: 'Baguette White Diamonds',    short: 'Baguette Diamond', price: 48000 },
    baguetteRainbow: { label: 'Rainbow Baguette Sapphires', short: 'Rainbow Baguette', price: 62000 },
    baguetteRuby:    { label: 'Baguette Pigeon-Blood Ruby', short: 'Baguette Ruby',    price: 54000 },
    baguetteEmerald: { label: 'Baguette Colombian Emerald', short: 'Baguette Emerald', price: 58000 }
  },

  dials: {
    black:      { label: 'Obsidian Sunburst',    price: 0 },
    navy:       { label: 'Royal Navy Guilloché', price: 1200 },
    aventurine: { label: 'Midnight Aventurine',  price: 4500 },
    emerald:    { label: 'Geneva Emerald',       price: 1800 },
    crimson:    { label: 'Burgundy Ruby Sunburst',price: 2200 },
    silver:     { label: 'Ice Silver Satin',     price: 900 },
    champagne:  { label: 'Champagne Imperial',   price: 1600 },
    skeleton:   { label: 'Openworked Skeleton',  price: 4200 }
  },

  handStyles: {
    dauphine: { label: 'Faceted Dauphine', sub: 'Diamond-Cut Ridge', price: 0 },
    sword:    { label: 'Sport Sword',      sub: 'Broad Lume Profile', price: 400 },
    feuille:  { label: 'Classic Feuille',  sub: 'Leaf Silhouette',    price: 650 }
  },

  straps: {
    leather:  { label: 'Cognac Alligator',        price: 0 },
    black:    { label: 'Noir Matte Alligator',    price: 0 },
    blue:     { label: 'Midnight Navy Alligator', price: 350 },
    green:    { label: 'Emerald Alligator',       price: 450 },
    red:      { label: 'Crimson Alligator',       price: 450 },
    bracelet: { label: 'Integrated Link Bracelet',price: 3800 },
    rubber:   { label: 'Perforated FKM Sport',    price: 800 },
    orange:   { label: 'Racing Orange Sport',     price: 950 }
  },

  lumes: {
    '#00f3c8': { label: 'Electric Cyan' },
    '#39ff14': { label: 'Swiss Emerald' },
    '#ffaa00': { label: 'Vintage Amber' },
    '#e0f2fe': { label: 'Glacier White' }
  },

  presets: (() => {
    const raw = [
      // 1-10: ASTRONOMIA SERIES
      ['astro-01', 'Astronomia Celestial Rose', 'astronomia', 'Astronomia', 'roseGold', 'smooth', 'aventurine', 'feuille', 'leather', '#38bdf8', '#00f3c8', '47.0 mm', '17.2 mm'],
      ['astro-02', 'Astronomia Sky Aventurine', 'astronomia', 'Astronomia', 'titanium', 'smooth', 'aventurine', 'feuille', 'blue', '#60a5fa', '#00f3c8', '47.0 mm', '17.2 mm'],
      ['astro-03', 'Astronomia Solar Platinum', 'astronomia', 'Astronomia', 'platinum', 'baguetteDiamond', 'aventurine', 'dauphine', 'black', '#f0cf65', '#e0f2fe', '44.5 mm', '16.5 mm'],
      ['astro-04', 'Astronomia Art Phoenix Gold', 'astronomia', 'Astronomia', 'yellowGold', 'smooth', 'crimson', 'feuille', 'red', '#fbbf24', '#ffaa00', '47.0 mm', '17.4 mm'],
      ['astro-05', 'Astronomia Clarity Sapphire', 'astronomia', 'Astronomia', 'sapphireClear', 'smooth', 'aventurine', 'dauphine', 'blue', '#38bdf8', '#00f3c8', '47.0 mm', '17.0 mm'],
      ['astro-06', 'Astronomia Dragon Emerald', 'astronomia', 'Astronomia', 'emeraldSapphire', 'baguetteEmerald', 'emerald', 'feuille', 'green', '#34d399', '#39ff14', '47.0 mm', '17.5 mm'],
      ['astro-07', 'Astronomia Black DLC Meteor', 'astronomia', 'Astronomia', 'blackDLC', 'smooth', 'black', 'sword', 'black', '#f59e0b', '#ffaa00', '47.0 mm', '17.0 mm'],
      ['astro-08', 'Astronomia Ruby Constellation', 'astronomia', 'Astronomia', 'roseGold', 'baguetteRuby', 'crimson', 'feuille', 'red', '#f43f5e', '#ffaa00', '47.0 mm', '17.2 mm'],
      ['astro-09', 'Astronomia Rainbow Tourbillon', 'astronomia', 'Astronomia', 'platinum', 'baguetteRainbow', 'aventurine', 'dauphine', 'black', '#ec4899', '#00f3c8', '47.0 mm', '17.5 mm'],
      ['astro-10', 'Astronomia Forged Carbon Sky', 'astronomia', 'Astronomia', 'forgedCarbon', 'octagonal', 'aventurine', 'sword', 'rubber', '#38bdf8', '#00f3c8', '47.0 mm', '16.8 mm'],

      // 11-20: BUGATTI CHIRON & TWIN TURBO SERIES
      ['bugatti-11', 'Chiron Tourbillon Racing Blue', 'bugatti', 'Bugatti Chiron', 'titanium', 'tachymeter', 'navy', 'sword', 'blue', '#2563eb', '#00f3c8', '44.0 mm', '15.2 mm'],
      ['bugatti-12', 'Chiron Baguette Sapphire Ice', 'bugatti', 'Bugatti Chiron', 'platinum', 'baguetteDiamond', 'navy', 'sword', 'blue', '#38bdf8', '#e0f2fe', '44.0 mm', '15.2 mm'],
      ['bugatti-13', 'Chiron Forged Carbon Noir', 'bugatti', 'Bugatti Chiron', 'forgedCarbon', 'tachymeter', 'black', 'sword', 'rubber', '#ef4444', '#ffaa00', '44.0 mm', '15.0 mm'],
      ['bugatti-14', 'Chiron Baguette Emerald V16', 'bugatti', 'Bugatti Chiron', 'blackDLC', 'baguetteEmerald', 'emerald', 'sword', 'green', '#10b981', '#39ff14', '44.0 mm', '15.2 mm'],
      ['bugatti-15', 'Chiron 18K Rose Gold Edition', 'bugatti', 'Bugatti Chiron', 'roseGold', 'smooth', 'champagne', 'dauphine', 'leather', '#e5a388', '#ffaa00', '44.0 mm', '15.2 mm'],
      ['bugatti-16', 'Twin Turbo Furious Carbon Red', 'bugatti', 'Bugatti Chiron', 'forgedCarbon', 'tachymeter', 'skeleton', 'sword', 'red', '#e02430', '#ffaa00', '46.0 mm', '15.8 mm'],
      ['bugatti-17', 'Twin Turbo Bugatti Orange', 'bugatti', 'Bugatti Chiron', 'blackDLC', 'tachymeter', 'black', 'sword', 'orange', '#f97316', '#ffaa00', '46.0 mm', '15.8 mm'],
      ['bugatti-18', 'Twin Turbo Titanium Silver', 'bugatti', 'Bugatti Chiron', 'titanium', 'tachymeter', 'silver', 'sword', 'rubber', '#e02430', '#00f3c8', '46.0 mm', '15.8 mm'],
      ['bugatti-19', 'Jean Bugatti Champagne Gold', 'bugatti', 'Bugatti Chiron', 'yellowGold', 'smooth', 'champagne', 'feuille', 'leather', '#d4af37', '#ffaa00', '46.0 mm', '14.5 mm'],
      ['bugatti-20', 'Chiron Clear Sapphire W16', 'bugatti', 'Bugatti Chiron', 'sapphireClear', 'smooth', 'skeleton', 'sword', 'rubber', '#38bdf8', '#00f3c8', '44.0 mm', '15.5 mm'],

      // 21-30: EPIC X & EPIC X CHRONO SERIES
      ['epicx-21', 'Epic X Titanium Red Neoralithe', 'epicx', 'Epic X', 'titanium', 'smooth', 'skeleton', 'sword', 'rubber', '#e02430', '#00f3c8', '44.0 mm', '12.3 mm'],
      ['epicx-22', 'Epic X Chrono 18K Rose Gold', 'epicx', 'Epic X', 'roseGold', 'tachymeter', 'skeleton', 'sword', 'black', '#d4af37', '#ffaa00', '44.0 mm', '14.0 mm'],
      ['epicx-23', 'Epic X Black DLC Yellow Gold', 'epicx', 'Epic X', 'blackDLC', 'smooth', 'skeleton', 'sword', 'rubber', '#eab308', '#ffaa00', '44.0 mm', '12.3 mm'],
      ['epicx-24', 'Epic X Emerald Mineral Bridge', 'epicx', 'Epic X', 'titanium', 'smooth', 'skeleton', 'sword', 'green', '#10b981', '#39ff14', '44.0 mm', '12.3 mm'],
      ['epicx-25', 'Epic X Royal Blue Racing', 'epicx', 'Epic X', 'titanium', 'tachymeter', 'skeleton', 'sword', 'blue', '#2563eb', '#00f3c8', '44.0 mm', '12.8 mm'],
      ['epicx-26', 'Epic X Baguette Diamond Ice', 'epicx', 'Epic X', 'platinum', 'baguetteDiamond', 'skeleton', 'dauphine', 'bracelet', '#60a5fa', '#e0f2fe', '44.0 mm', '12.5 mm'],
      ['epicx-27', 'Epic X Forged Carbon Stealth', 'epicx', 'Epic X', 'forgedCarbon', 'octagonal', 'skeleton', 'sword', 'rubber', '#f97316', '#ffaa00', '44.0 mm', '12.5 mm'],
      ['epicx-28', 'Epic X Brushed Bracelet', 'epicx', 'Epic X', 'titanium', 'octagonal', 'skeleton', 'dauphine', 'bracelet', '#00f3c8', '#00f3c8', '44.0 mm', '12.5 mm'],
      ['epicx-29', 'Epic X Chrono Orange Sport', 'epicx', 'Epic X', 'blackDLC', 'tachymeter', 'skeleton', 'sword', 'orange', '#f97316', '#ffaa00', '44.0 mm', '14.0 mm'],
      ['epicx-30', 'Epic X Platinum Baguette Ruby', 'epicx', 'Epic X', 'platinum', 'baguetteRuby', 'skeleton', 'dauphine', 'red', '#e11d48', '#e0f2fe', '44.0 mm', '12.6 mm'],

      // 31-38: BILLIONAIRE & HAUTE JOAILLERIE SERIES
      ['bill-31', 'Billionaire Ashoka Platinum', 'billionaire', 'Billionaire', 'platinum', 'baguetteDiamond', 'skeleton', 'dauphine', 'bracelet', '#ffffff', '#e0f2fe', '44.5 mm', '13.5 mm'],
      ['bill-32', 'Billionaire Timeless Yellow', 'billionaire', 'Billionaire', 'yellowGold', 'baguetteDiamond', 'champagne', 'dauphine', 'bracelet', '#facc15', '#ffaa00', '44.5 mm', '13.5 mm'],
      ['bill-33', 'Billionaire Emerald Cut Green', 'billionaire', 'Billionaire', 'platinum', 'baguetteEmerald', 'emerald', 'feuille', 'bracelet', '#10b981', '#39ff14', '44.5 mm', '13.5 mm'],
      ['bill-34', 'Billionaire Ruby Passion Rose', 'billionaire', 'Billionaire', 'roseGold', 'baguetteRuby', 'crimson', 'feuille', 'bracelet', '#e11d48', '#ffaa00', '44.5 mm', '13.5 mm'],
      ['bill-35', 'Caviar Tourbillon Rainbow', 'billionaire', 'Billionaire', 'platinum', 'baguetteRainbow', 'skeleton', 'dauphine', 'black', '#ec4899', '#00f3c8', '44.0 mm', '13.2 mm'],
      ['bill-36', 'Caviar Blue Sapphire Baguette', 'billionaire', 'Billionaire', 'platinum', 'baguetteDiamond', 'navy', 'dauphine', 'blue', '#3b82f6', '#e0f2fe', '44.0 mm', '13.2 mm'],
      ['bill-37', 'Mystery Baguette Rose Gold', 'billionaire', 'Billionaire', 'roseGold', 'baguetteDiamond', 'black', 'feuille', 'leather', '#f4dcc7', '#00f3c8', '44.0 mm', '13.0 mm'],
      ['bill-38', 'Arlequino Baguette Full Set', 'billionaire', 'Billionaire', 'yellowGold', 'baguetteRainbow', 'skeleton', 'dauphine', 'bracelet', '#a855f7', '#00f3c8', '44.0 mm', '13.4 mm'],

      // 39-50: CASINO, FIVE TIME ZONE & ROYAL TOURBILLON SERIES
      ['cas-39', 'Casino Tourbillon Rose Gold', 'casino', 'Casino', 'roseGold', 'smooth', 'black', 'feuille', 'black', '#d4af37', '#ffaa00', '44.0 mm', '16.3 mm'],
      ['cas-40', 'Casino Tourbillon Black DLC', 'casino', 'Casino', 'blackDLC', 'smooth', 'black', 'sword', 'black', '#e02430', '#00f3c8', '44.0 mm', '16.3 mm'],
      ['cas-41', 'Casino Baguette Emerald Edition', 'casino', 'Casino', 'roseGold', 'baguetteEmerald', 'emerald', 'feuille', 'green', '#10b981', '#39ff14', '44.0 mm', '16.3 mm'],
      ['cas-42', 'Casino Platinum Diamond Wheel', 'casino', 'Casino', 'platinum', 'baguetteDiamond', 'black', 'dauphine', 'black', '#d4af37', '#e0f2fe', '44.0 mm', '16.3 mm'],
      ['five-43', 'Five Time Zone Classic Steel', 'fivetime', 'Five Time Zone', 'titanium', 'smooth', 'black', 'dauphine', 'black', '#d4af37', '#00f3c8', '47.0 mm', '11.5 mm'],
      ['five-44', 'Five Time Zone Diamond Bezel', 'fivetime', 'Five Time Zone', 'platinum', 'baguetteDiamond', 'silver', 'dauphine', 'blue', '#1d2430', '#e0f2fe', '47.0 mm', '11.5 mm'],
      ['five-45', 'Five Time Zone Rose Champagne', 'fivetime', 'Five Time Zone', 'roseGold', 'fluted', 'champagne', 'feuille', 'leather', '#d4af37', '#ffaa00', '47.0 mm', '11.5 mm'],
      ['five-46', 'Five Time Zone Carbon Sport', 'fivetime', 'Five Time Zone', 'forgedCarbon', 'tachymeter', 'black', 'sword', 'rubber', '#e02430', '#00f3c8', '47.0 mm', '12.0 mm'],
      ['roy-47', 'Palatial Flying Tourbillon Navy', 'tourbillon', 'Royal Tourbillon', 'platinum', 'fluted', 'navy', 'feuille', 'blue', '#60a5fa', '#e0f2fe', '41.0 mm', '10.8 mm'],
      ['roy-48', 'Royal Tourbillon K-01 Obsidian', 'tourbillon', 'Royal Tourbillon', 'roseGold', 'octagonal', 'black', 'dauphine', 'leather', '#d4af37', '#00f3c8', '41.0 mm', '10.8 mm'],
      ['roy-49', 'Titan Profond Integrated Link', 'tourbillon', 'Royal Tourbillon', 'titanium', 'octagonal', 'navy', 'sword', 'bracelet', '#38bdf8', '#00f3c8', '41.5 mm', '11.2 mm'],
      ['roy-50', 'Atelier Squelette Rainbow 950', 'tourbillon', 'Royal Tourbillon', 'platinum', 'baguetteRainbow', 'skeleton', 'dauphine', 'bracelet', '#d4af37', '#00f3c8', '41.5 mm', '11.0 mm']
    ];

    return raw.map(([id, name, complication, categoryLabel, metal, bezel, dial, handStyle, strap, accentColor, lume, diameter, thickness], idx) => ({
      id,
      ref: `REF. JC-${String(idx + 1).padStart(2, '0')}`,
      name,
      complication,
      category: complication,
      categoryLabel,
      metal,
      bezel,
      dial,
      handStyle,
      strap,
      accentColor,
      lume,
      diameter,
      thickness,
      reserve: '72 Hours',
      water: complication === 'tourbillon' ? '300 Meters' : '50 Meters',
      desc: `${name} features a bespoke ${complication.toUpperCase()} architecture crafted in ${metal.replace(/([A-Z])/g, ' $1').trim()} with ${bezel.replace(/([A-Z])/g, ' $1').trim()} bezel finishing and 28,800 vph Swiss movement.`
    }));
  })(),

  calculatePrice(cfg) {
    return (
      this.basePrice +
      (this.complications[cfg.complication]?.price || 0) +
      (this.metals[cfg.metal]?.price || 0) +
      (this.bezels[cfg.bezel]?.price || 0) +
      (this.dials[cfg.dial]?.price || 0) +
      (this.handStyles[cfg.handStyle]?.price || 0) +
      (this.straps[cfg.strap]?.price || 0)
    );
  },

  formatPrice(amount) {
    return `$${amount.toLocaleString('en-US')} USD`;
  }
};

export default KRONOS_CATALOG;
