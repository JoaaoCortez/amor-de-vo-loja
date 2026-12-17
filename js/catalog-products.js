import { getSupabase, escapeHtml, formatPrice, whatsappLink } from './supabase-client.js';

const list = document.querySelector('.shop-list');
if (list) {
  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('products')
        .select('id,name,description,category,price,payment_terms,stock,image_url,is_published,sort_order')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }).order('created_at', { ascending: false });
      if (error) throw error;
      list.innerHTML = data.length ? data.map((product, index) => {
        const available = product.stock > 0;
        return `<article class="shop-card">
          <div class="shop-photo"><img src="${escapeHtml(product.image_url || '../imagens/bolsa3.png')}" alt="${escapeHtml(product.name)}" loading="lazy"><span class="status ${available ? 'status-check' : 'status-unavailable'}">${available ? 'Disponível para consulta' : 'Indisponível no momento'}</span></div>
          <div class="shop-details"><p class="item-label">${escapeHtml(product.category)} · ${String(index + 1).padStart(2, '0')}</p><h2>${escapeHtml(product.name)}</h2><p>${escapeHtml(product.description || 'Peça artesanal feita com carinho.')}</p><div class="shop-price">${formatPrice(product.price)}</div>${product.payment_terms ? `<p class="payment-terms">${escapeHtml(product.payment_terms)}</p>` : ''}${available ? `<a class="shop-button" href="${whatsappLink(product.name)}" target="_blank" rel="noopener">Consultar e comprar <span>↗</span></a>` : '<span class="shop-button disabled" aria-disabled="true">Indisponível</span>'}</div>
        </article>`;
      }).join('') : '<div class="catalog-empty"><h2>Estamos preparando a coleção.</h2><p>Em breve você verá as bolsas disponíveis por aqui.</p></div>';
    }
  } catch (error) {
    console.error('Não foi possível carregar o catálogo.', error);
    list.innerHTML = '<div class="catalog-empty"><h2>Catálogo temporariamente indisponível.</h2><p>Tente novamente em instantes ou fale com a artesã pelo WhatsApp.</p></div>';
  }
}
