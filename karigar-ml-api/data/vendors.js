// Mock vendor catalog — AI uses this to match gift queries
// Add more vendors here to expand the catalog

export const vendors = [
  {
    id: "v1",
    name: "Kamla Devi",
    craft: "Terracotta Pottery",
    location: "Moradabad, UP",
    bio: "30 years of handmade terracotta — diyas, planters, matkas fired in a wood kiln.",
    priceRange: { min: 200, max: 1500 },
    tags: ["pottery", "terracotta", "handmade", "diya", "planter", "gifting", "home decor", "eco-friendly", "diwali"],
    products: [
      { name: "Terracotta diya set (6 pcs)", price: 250 },
      { name: "Custom planter",             price: 400 },
      { name: "Matka water pot",            price: 350 },
      { name: "Painted wall piece",         price: 800 },
    ],
  },
  {
    id: "v2",
    name: "Rajan Weaves",
    craft: "Handloom Sarees",
    location: "Varanasi, UP",
    bio: "Third-generation Banarasi weaver. Pure silk and cotton, 3–7 days per saree on a handloom.",
    priceRange: { min: 800, max: 6000 },
    tags: ["textiles", "saree", "handloom", "silk", "traditional", "wedding", "gifting", "banarasi"],
    products: [
      { name: "Banarasi silk saree",   price: 3500 },
      { name: "Cotton handloom saree", price:  900 },
      { name: "Hand-woven dupatta",    price:  600 },
    ],
  },
  {
    id: "v3",
    name: "Sunita's Kitchen",
    craft: "Artisan Home Food",
    location: "Pune, MH",
    bio: "Homemade pickles, murabbas, and chutneys. No preservatives. 4-generation family recipes.",
    priceRange: { min: 150, max: 600 },
    tags: ["food", "pickle", "murabba", "homemade", "gifting", "organic", "no preservatives", "kitchen", "diwali"],
    products: [
      { name: "Mango pickle (500g)",     price: 180 },
      { name: "Gift box (3 pickles)",    price: 450 },
      { name: "Amla murabba",            price: 220 },
    ],
  },
  {
    id: "v4",
    name: "Bharat Brass Co.",
    craft: "Dhokra Jewellery",
    location: "Bastar, CG",
    bio: "Ancient Dhokra lost-wax casting. Each piece is unique tribal art from Chhattisgarh.",
    priceRange: { min: 300, max: 2000 },
    tags: ["jewellery", "brass", "dhokra", "tribal", "handmade", "unique", "gifting", "art"],
    products: [
      { name: "Dhokra necklace",          price:  650 },
      { name: "Brass earrings (tribal)",  price:  320 },
      { name: "Wall hanging figurine",    price: 1200 },
    ],
  },
  {
    id: "v5",
    name: "Meena Block Prints",
    craft: "Hand Block Printing",
    location: "Jaipur, RJ",
    bio: "Traditional Bagru and Dabu block printing on cotton. Tote bags, pouches, table linen.",
    priceRange: { min: 180, max: 1200 },
    tags: ["textiles", "block print", "cotton", "tote bag", "eco-friendly", "gifting", "handmade", "jaipur"],
    products: [
      { name: "Block print tote bag",        price: 280 },
      { name: "Printed pouch set (3 pcs)",   price: 350 },
      { name: "Hand-printed table runner",   price: 550 },
    ],
  },
  {
    id: "v6",
    name: "Arjun Toys",
    craft: "Wooden Toys",
    location: "Channapatna, KA",
    bio: "Traditional Channapatna lacquered wooden toys. Safe, non-toxic. Loved by children for 200+ years.",
    priceRange: { min: 150, max: 800 },
    tags: ["toys", "wooden", "children", "kids", "safe", "non-toxic", "gifting", "baby", "channapatna"],
    products: [
      { name: "Spinning top set",          price: 200 },
      { name: "Animal figurines (5 pcs)",  price: 350 },
      { name: "Rattle & stacking set",     price: 450 },
    ],
  },
];

// Build a compact string for the AI prompt
export const buildCatalogString = () =>
  vendors
    .map(
      (v) =>
        `ID:${v.id} | ${v.name} | ${v.craft} | ${v.location} | ` +
        `₹${v.priceRange.min}–₹${v.priceRange.max} | Tags: ${v.tags.join(", ")}`
    )
    .join("\n");

export const getVendorById = (id) => vendors.find((v) => v.id === id);
