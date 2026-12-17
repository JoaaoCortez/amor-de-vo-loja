import { getSupabase, escapeHtml, formatPrice, whatsappLink } from './supabase-client.js';

const grid = document.querySelector('.product-grid');
if (grid) {
  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('products')
        .select('id,name,description,category,price,stock,image_url,is_published,sort_order')
        .eq('is_published', true).gt('stock', 0)
        .order('sort_order', { ascending: true }).order('created_at', { ascending: false }).limit(3);
      if (error) throw error;
      grid.innerHTML = data.length ? data.map((product, index) => `
        <article class="product ${index === 1 ? 'product-offset' : ''}">
          <div class="product-image"><img src="${escapeHtml(product.image_url || 'imagens/bolsa3.png')}" alt="${escapeHtml(product.name)}" loading="lazy"><span class="product-number">${String(index + 1).padStart(2, '0')}</span></div>
          <div class="product-info"><div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.category)} · ${formatPrice(product.price)}</p></div><a href="${whatsappLink(product.name)}" target="_blank" rel="noopener" aria-label="Perguntar sobre ${escapeHtml(product.name)}">↗</a></div>
        </article>`).join('') : '<p class="availability">Em breve, novas peças artesanais por aqui. Fale com a artesã pelo WhatsApp.</p>';
      const note = document.querySelector('#bolsas .availability');
      if (note) note.hidden = true;
    }
  } catch (error) {
    console.error('Não foi possível carregar os produtos da loja.', error);
    grid.innerHTML = '<p class="availability">Não foi possível carregar as bolsas agora. Tente novamente em instantes ou fale com a artesã pelo WhatsApp.</p>';
  }
}
