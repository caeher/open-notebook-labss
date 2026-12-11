import type { Reference } from "@/lib/types";

const article = (
  id: string,
  title: string,
  author: [string, string][],
  year: number,
  journal: string,
  volume: string,
  issue: string,
  page: string,
  DOI: string,
): Reference => ({
  id,
  type: "article-journal",
  title,
  author: author.map(([family, given]) => ({ family, given })),
  issued: { "date-parts": [[year]] },
  "container-title": journal,
  volume,
  issue,
  page,
  DOI,
});

/** Referencias reales; metadatos comprobados en doi.org. */
export const sampleReferences: Reference[] = [
  article("damatta2004", "Ecophysiological constraints on the production of shaded and unshaded coffee: a review", [["DaMatta", "Fábio M."]], 2004, "Field Crops Research", "86", "2-3", "99-114", "10.1016/j.fcr.2003.09.001"),
  article("damatta2007", "Ecophysiology of coffee growth and production", [["DaMatta", "Fábio M."], ["Ronchi", "Cláudio P."], ["Maestri", "Moacyr"], ["Barros", "Raimundo S."]], 2007, "Brazilian Journal of Plant Physiology", "19", "4", "485-510", "10.1590/S1677-04202007000400014"),
  article("farquhar1980", "A biochemical model of photosynthetic CO2 assimilation in leaves of C3 species", [["Farquhar", "G. D."], ["von Caemmerer", "S."], ["Berry", "J. A."]], 1980, "Planta", "149", "1", "78-90", "10.1007/BF00386231"),
  article("sharkey2007", "Fitting photosynthetic carbon dioxide response curves for C3 leaves", [["Sharkey", "Thomas D."], ["Bernacchi", "Carl J."], ["Farquhar", "Graham D."], ["Singsaas", "Eric L."]], 2007, "Plant, Cell & Environment", "30", "9", "1035-1040", "10.1111/j.1365-3040.2007.01710.x"),
  article("maxwell2000", "Chlorophyll fluorescence—a practical guide", [["Maxwell", "Kate"], ["Johnson", "Giles N."]], 2000, "Journal of Experimental Botany", "51", "345", "659-668", "10.1093/jxb/51.345.659"),
  article("genty1989", "The relationship between the quantum yield of photosynthetic electron transport and quenching of chlorophyll fluorescence", [["Genty", "Bernard"], ["Briantais", "Jean-Marie"], ["Baker", "Neil R."]], 1989, "Biochimica et Biophysica Acta (BBA) - General Subjects", "990", "1", "87-92", "10.1016/S0304-4165(89)80016-9"),
  article("baker2008", "Chlorophyll Fluorescence: A Probe of Photosynthesis In Vivo", [["Baker", "Neil R."]], 2008, "Annual Review of Plant Biology", "59", "1", "89-113", "10.1146/annurev.arplant.59.032607.092759"),
  article("wellburn1994", "The Spectral Determination of Chlorophylls a and b, as well as Total Carotenoids, Using Various Solvents with Spectrophotometers of Different Resolution", [["Wellburn", "Alan R."]], 1994, "Journal of Plant Physiology", "144", "3", "307-313", "10.1016/S0176-1617(11)81192-2"),
];
