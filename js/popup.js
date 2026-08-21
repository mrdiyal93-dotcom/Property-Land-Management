function getPopupContent(feature, layerName){
  let props = feature.properties;
  let html = `<b style="font-size:14px;">${layerName}</b><hr style="margin:4px 0;">`;
  html += `<b>village_na:</b> ${props.village_na || props.village || layerName}<br>`;
  html += `<b>owner_name:</b> ${props.owner_name || 'Unknown'}<br>`;
  html += `<b>tax_status:</b> ${props.tax_status || 'N/A'}<br>`;
  html += `<b>property_i:</b> ${props.property_i || props.id || 'N/A'}<br>`;
  return html;
}
