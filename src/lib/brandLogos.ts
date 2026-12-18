import media from "@/lib/media.generated.json";

/* Logo otomatis dari isi folder public/logos/ (lihat scripts/generate-media-manifest.mjs) */
const autoBrandLogos: Record<string, string> = media.brandLogos;

/* ─── Brand Logo Map (cadangan untuk nama file yang tidak sama dengan nama brand) ─── */
const brandLogos: Record<string, string> = {
  "Amigo": "/logos/amigo.png",
  "Animal & Co": "/logos/animal-co.png",
  "Beauty": "/logos/beauty.png",
  "Dog Choize": "/logos/dog-choize.png",
  "Bio": "/logos/bio.png",
  "Bisgo": "/logos/bisgo.png",
  "Bolt Cat": "/logos/bolt.png",
  "Bolt Dog": "/logos/boltdog.png",
  "BossCat": "/logos/bosscat.png",
  "Bis Go": "/logos/bisgo.png",
  "Canibite": "/logos/canibite.png",
  "Cat Choize": "/logos/cat-choize.png",
  "Cattie Care": "/logos/cattie-care.png",
  "Chester": "/logos/chester.png",
  "Cici": "/logos/cici.png",
  "Cleo": "/logos/cleo.png",
  "Coucou": "/logos/coucou.png",
  "Crystal Kitty": "/logos/crystal-kitty.png",
  "Cubnkit": "/logos/cubnkit.png",
  "Cuties": "/logos/cuties.png",
  "Delicia": "/logos/delicia.png",
  "Ecopet": "/logos/ecopet.png",
  "Ecosand": "/logos/ecosand.png",
  "Equilibrio": "/logos/equilibrio.png",
  "Excel": "/logos/excel.png",
  "Felibite": "/logos/felibite.png",
  "Freelac": "/logos/freelac.png",
  "Furlove": "/logos/furlove.png",
  "Growppy": "/logos/growppy.png",
  "Growssy": "/logos/growssy.png",
  "Healthy Cat": "/logos/healthy.png",
  "Ham Meal": "/logos/ham meal.png",
  "Hamsfood": "/logos/hamsfood.png",
  "PF": "/logos/pf.png",
  "Vitaplus": "/logos/vitaplus.png",
  "Diamond": "/logos/diamond.png",
  "Aromatic": "/logos/aromatic.png",
  "Captain Meow": "/logos/captainmeow.png",
  "Catmate": "/logos/catmate.png",
  "Choco": "/logos/choco.png",
  "Flinnie": "/logos/flinnie.png",
  "Holy Cuan": "/logos/holycuan.png",
  "Michio": "/logos/michio.png",
  "Momo": "/logos/momo.png",
  "Natural World": "/logos/naturalworld.png",
  "Optima Prime": "/logos/optimaprime.png",
  "Ocean": "/logos/ocean.png",
  "Life Dog": "/logos/lifedog.png",
  "Marble": "/logos/marble.png",
  "Meong": "/logos/meong.png",
  "Unicat": "/logos/unicat.png",
  "Gege": "/logos/gege.png",
  "Hepito": "/logos/hepito.png",
  "Junior": "/logos/junior.png",
  "Kitchen Flavour": "/logos/kitchen-flavour.png",
  "Lezato": "/logos/lezato.png",
  "Liebao": "/logos/liebao.png",
  "Life Cat": "/logos/lifecat.png",
  "Lightning": "/logos/lightning.png",
  "Malco": "/logos/malco.png",
  "Luna": "/logos/luna.png",
  "Markotop": "/logos/markotop.png",
  "Maxi": "/logos/maxi.png",
  "Me-O": "/logos/meo.png",
  "Maxlife": "/logos/maxlife.png",
  "Misterpuss": "/logos/misterpuss.png",
  "Nice": "/logos/nice.png",
  "Omegga": "/logos/omegga.png",
  "Propet": "/logos/propet.png",
  "Oricat": "/logos/oricat.png",
  "Pakan Koi": "/logos/pakankoi.png",
  "Petopia": "/logos/petopia.png",
  "Profat": "/logos/profat.png",
  "Pussbite": "/logos/pussbite.png",
  "Pro Plan": "/logos/proplan.png",
  "Royal Canin": "/logos/royal-canin.png",
  "Takari": "/logos/Takari.png",
  "Taro": "/logos/taro.png",
  "Toppet": "/logos/toppet.png",
  "Santap": "/logos/santap.png",
  "Whiskas": "/logos/whiskas.png",
  "Topgrowth": "/logos/topgrowth.png",
  "Top": "/logos/TOP.png",
  "Toto": "/logos/TOTO.png",
  "Supercat": "/logos/supercat.png",
  "Universal": "/logos/universal.png",
  "Vital Rabbit": "/logos/vitalrabbit.png",
  "Yummy": "/logos/yummy.png",
};

/* "Me-O" & "meo.png" → "meo"; "Kitchen Flavour" & "kitchen-flavour.png" → "kitchenflavour" */
function brandKey(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .toLowerCase();
}

export function getBrandLogo(brand: string): string | null {
  /* Logo otomatis: cukup upload file ke public/logos/ dengan nama sesuai brand */
  const auto = autoBrandLogos[brandKey(brand)];
  if (auto) return auto;

  if (brandLogos[brand]) return brandLogos[brand];
  const lower = brand.toLowerCase();
  for (const [key, val] of Object.entries(brandLogos)) {
    if (key.toLowerCase() === lower) return val;
  }
  return null;
}
