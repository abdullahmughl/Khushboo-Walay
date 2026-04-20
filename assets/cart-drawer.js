(function () {
  var routes = window.kwRoutes || {};

  function formatMoney(cents, currency) {
    if (typeof cents !== 'number') return '';
    var amount = cents / 100;
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD' }).format(amount);
    } catch (e) {
      return (currency || '') + ' ' + amount.toFixed(2);
    }
  }

  function qs(root, sel) {
    return (root || document).querySelector(sel);
  }

  function qsa(root, sel) {
    return [].slice.call((root || document).querySelectorAll(sel));
  }

  function getCartDrawerEls() {
    var root = document.getElementById('CartDrawer');
    if (!root) return null;
    return {
      root: root,
      overlay: root.querySelector('.cart-drawer__overlay'),
      panel: root.querySelector('.cart-drawer__panel'),
      lines: document.getElementById('CartDrawerLines'),
      footer: root.querySelector('[data-cart-footer]'),
      subtotal: root.querySelector('[data-cart-subtotal]'),
      checkout: root.querySelector('[data-cart-checkout]'),
      counts: document.querySelectorAll('[data-cart-count]'),
    };
  }

  function setCartCount(n) {
    qsa(document, '[data-cart-count]').forEach(function (el) {
      el.textContent = n;
    });
  }

  function openDrawer() {
    var els = getCartDrawerEls();
    if (!els) return;
    els.root.setAttribute('aria-hidden', 'false');
    els.overlay.classList.add('is-visible');
    els.panel.classList.add('is-visible');
    document.documentElement.style.overflow = 'hidden';
    refreshCartDrawer();
  }

  function closeDrawer() {
    var els = getCartDrawerEls();
    if (!els) return;
    els.root.setAttribute('aria-hidden', 'true');
    els.overlay.classList.remove('is-visible');
    els.panel.classList.remove('is-visible');
    document.documentElement.style.overflow = '';
  }

  function renderLines(cart) {
    var els = getCartDrawerEls();
    if (!els || !els.lines) return;

    if (!cart.items || cart.items.length === 0) {
      els.lines.innerHTML =
        '<div class="cart-drawer__empty" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;"><p style="color:hsl(var(--muted-foreground));font-size:0.875rem;">Your shopping bag is empty</p></div>';
      if (els.footer) els.footer.style.display = 'none';
      setCartCount(0);
      return;
    }

    var html = cart.items
      .map(function (item) {
        var img = item.image
          ? '<img src="' + item.image + '" alt="" width="80" height="96" style="width:5rem;height:6rem;object-fit:cover;">'
          : '<div style="width:5rem;height:6rem;background:hsl(var(--muted)/0.1);"></div>';
        var opts = (item.options_with_values || [])
          .filter(function (o) {
            return o.value && o.value !== 'Default Title';
          })
          .map(function (o) {
            return o.value;
          })
          .join(' · ');
        var optLine = opts ? '<p style="font-size:0.75rem;color:hsl(var(--muted-foreground));margin:0 0 0.5rem;">' + opts + '</p>' : '';
        return (
          '<div class="kw-cart-line" style="display:flex;gap:1rem;margin-bottom:1.5rem;" data-line-key="' +
          item.key +
          '" data-qty="' +
          item.quantity +
          '">' +
          '<div style="flex-shrink:0;">' +
          img +
          '</div>' +
          '<div style="flex:1;min-width:0;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.25rem;">' +
          '<h3 style="font-size:0.875rem;font-weight:500;margin:0;overflow:hidden;text-overflow:ellipsis;padding-right:0.5rem;">' +
          item.product_title +
          '</h3>' +
          '<button type="button" class="kw-icon-btn" data-remove-line="' +
          item.key +
          '" aria-label="Remove">&times;</button>' +
          '</div>' +
          optLine +
          '<p style="font-size:0.875rem;font-weight:300;margin:0 0 0.75rem;">' +
          formatMoney(item.final_line_price, cart.currency) +
          '</p>' +
          '<div style="display:flex;align-items:center;border:1px solid hsl(var(--border));width:fit-content;">' +
          '<button type="button" data-qty-change data-delta="-1" style="padding:0.375rem;border:none;background:transparent;cursor:pointer;">−</button>' +
          '<span style="padding:0 0.75rem;font-size:0.75rem;">' +
          item.quantity +
          '</span>' +
          '<button type="button" data-qty-change data-delta="1" style="padding:0.375rem;border:none;background:transparent;cursor:pointer;">+</button>' +
          '</div>' +
          '</div></div>'
        );
      })
      .join('');

    els.lines.innerHTML = html;
    if (els.footer) els.footer.style.display = 'block';
    if (els.subtotal) els.subtotal.textContent = formatMoney(cart.total_price, cart.currency);
    setCartCount(cart.item_count);

    qsa(els.lines, '[data-remove-line]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        changeLine(btn.getAttribute('data-remove-line'), 0);
      });
    });
    qsa(els.lines, '[data-qty-change]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lineEl = btn.closest('.kw-cart-line');
        if (!lineEl) return;
        var key = lineEl.getAttribute('data-line-key');
        var current = parseInt(lineEl.getAttribute('data-qty'), 10) || 0;
        var delta = parseInt(btn.getAttribute('data-delta'), 10);
        changeLine(key, current + delta);
      });
    });
  }

  function changeLine(key, quantity) {
    fetch(routes.cartChange || '/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: key, quantity: quantity }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (cart) {
        if (cart.status && cart.status !== 200) throw new Error(cart.message || 'Cart error');
        renderLines(cart);
      })
      .catch(function () {
        refreshCartDrawer();
      });
  }

  function refreshCartDrawer() {
    fetch(routes.cartUrl || '/cart.js')
      .then(function (r) {
        return r.json();
      })
      .then(renderLines)
      .catch(function () {});
  }

  function addVariant(variantId) {
    var id = typeof variantId === 'string' ? parseInt(variantId, 10) : variantId;
    return fetch(routes.cartAdd || '/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: id, quantity: 1 }] }),
    }).then(function (r) {
      return r.json().then(function (body) {
        if (!r.ok) throw new Error(body.description || body.message || 'Add failed');
        return body;
      });
    }).then(function () {
      return fetch(routes.cartUrl || '/cart.js').then(function (r) {
        return r.json();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var els = getCartDrawerEls();
    if (!els) return;

    qsa(document, '[data-cart-drawer-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openDrawer();
      });
    });

    qsa(document, '[data-cart-drawer-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        closeDrawer();
      });
    });

    if (els.checkout) {
      els.checkout.addEventListener('click', function () {
        window.location.href = '/checkout';
      });
    }

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add-to-cart]');
      if (!t) return;
      e.preventDefault();
      var vid = t.getAttribute('data-variant-id');
      if (!vid) return;
      t.disabled = true;
      addVariant(vid, true)
        .then(function () {
          openDrawer();
        })
        .catch(function () {})
        .finally(function () {
          t.disabled = false;
        });
    });

    document.addEventListener('submit', function (e) {
      var form = e.target.closest('form');
      if (!form || !form.closest('[data-ajax-product-form]')) return;
      e.preventDefault();
      var fd = new FormData(form);
      var id = fd.get('id');
      if (!id) return;
      var btn = form.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;
      addVariant(id, true)
        .then(function () {
          openDrawer();
        })
        .catch(function () {})
        .finally(function () {
          if (btn) btn.disabled = false;
        });
    });
  });
})();
