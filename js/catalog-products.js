import { getSupabase, escapeHtml, formatPrice, whatsappLink } from './supabase-client.js';

const list = document.querySelector('.shop-list');
if (list) {
  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('products')
        .select('id,name,description,category,price,payment_terms,stock,image_url,image_urls,is_published,sort_order')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }).order('created_at', { ascending: false });
      if (error) throw error;
      list.innerHTML = data.length ? data.map((product, index) => {
        const available = product.stock > 0;
        const images = product.image_urls?.length ? product.image_urls : [product.image_url || '../imagens/bolsa3.png'];
        return `<article class="shop-card">
          <div class="shop-gallery">
            <div class="shop-photo" data-product-index="${index}"><img class="gallery-main" src="${escapeHtml(images[0])}" alt="${escapeHtml(product.name)} — foto 1 de ${images.length}" loading="lazy"><span class="status ${available ? 'status-check' : 'status-unavailable'}">${available ? 'Disponível para consulta' : 'Indisponível no momento'}</span>${images.length > 1 ? `<button class="gallery-arrow gallery-prev" type="button" aria-label="Foto anterior">‹</button><button class="gallery-arrow gallery-next" type="button" aria-label="Próxima foto">›</button><span class="gallery-count">1 / ${images.length}</span><div class="gallery-thumbs">${images.map((url, photoIndex) => `<button type="button" class="gallery-thumb${photoIndex === 0 ? ' active' : ''}" data-photo-index="${photoIndex}" aria-label="Ver foto ${photoIndex + 1}"><img src="${escapeHtml(url)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>
          </div>
          <div class="shop-details"><p class="item-label">${escapeHtml(product.category)} · ${String(index + 1).padStart(2, '0')}</p><h2>${escapeHtml(product.name)}</h2><p>${escapeHtml(product.description || 'Peça artesanal feita com carinho.')}</p><div class="shop-price">${formatPrice(product.price)}</div>${product.payment_terms ? `<p class="payment-terms">${escapeHtml(product.payment_terms)}</p>` : ''}${available ? `<a class="shop-button" href="${whatsappLink(product.name)}" target="_blank" rel="noopener">Consultar e comprar <span>↗</span></a>` : '<span class="shop-button disabled" aria-disabled="true">Indisponível</span>'}</div>
        </article>`;
      }).join('') : '<div class="catalog-empty"><h2>Estamos preparando a coleção.</h2><p>Em breve você verá as bolsas disponíveis por aqui.</p></div>';
      list.querySelectorAll('.shop-photo[data-product-index]').forEach((gallery) => {
        const product = data[Number(gallery.dataset.productIndex)];
        const images = product.image_urls?.length ? product.image_urls : [product.image_url || '../imagens/bolsa3.png'];
        const mainImage = gallery.querySelector('.gallery-main');
        const counter = gallery.querySelector('.gallery-count');
        const thumbnails = [...gallery.querySelectorAll('.gallery-thumb')];
        let current = 0;
        const showImage = (nextIndex) => {
          current = (nextIndex + images.length) % images.length;
          mainImage.src = images[current];
          mainImage.alt = `${product.name} — foto ${current + 1} de ${images.length}`;
          if (counter) counter.textContent = `${current + 1} / ${images.length}`;
          thumbnails.forEach((thumb, thumbIndex) => {
            thumb.classList.toggle('active', thumbIndex === current);
            thumb.setAttribute('aria-pressed', String(thumbIndex === current));
          });
        };
        gallery.querySelector('.gallery-prev')?.addEventListener('click', () => showImage(current - 1));
        gallery.querySelector('.gallery-next')?.addEventListener('click', () => showImage(current + 1));
        thumbnails.forEach((thumb) => thumb.addEventListener('click', () => showImage(Number(thumb.dataset.photoIndex))));
      });
    }
  } catch (error) {
    console.error('Não foi possível carregar o catálogo.', error);
    list.innerHTML = '<div class="catalog-empty"><h2>Catálogo temporariamente indisponível.</h2><p>Tente novamente em instantes ou fale com a artesã pelo WhatsApp.</p></div>';
  }
}
