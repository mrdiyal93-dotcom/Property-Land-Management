function getLayerStyle(layerName, feature) {

  // 1. Chak_Jhumbra_Boundery - Black solid boundary
  if (layerName === "Chak_Jhumbra_Boundery") {
    return { color: "red", weight: 2.5, fillOpacity: 0 };
  }

  // 2. Railway - Red dashed (jaisa ap chahte ho)
  if (layerName === "Chak_jhunbra_Railway") {
    return { color: "black", weight: 3, fillOpacity: 0, dashArray: "10, 10" };
  }

  // 3. Road - Black solid
  if (layerName === "Rode_chak_jhumbra") {
    return { color: "black", weight: 2, fillOpacity: 0 };
  }

  // 4. Sare Gaon / Colonies - Dusri image wala Beige color
  return {
    color: "#000000",
    weight: 0.8,
    fillColor: "#d8a949", // Beige / Light Brown jo apki dusri image me hai
    fillOpacity: 0.9
  };
}