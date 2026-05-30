(() => {
  const KEY = "psc-editorial-cart";
  const money = (value) => Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = (cart) => localStorage.setItem(KEY, JSON.stringify(cart));
  const total = (cart) => cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const overlay = document.querySelector("[data-overlay]");
  const drawer = document.querySelector("[data-cart]");
  const openCart = () => { overlay?.classList.add("open"); drawer?.classList.add("open"); };
  const closeCart = () => { overlay?.classList.remove("open"); drawer?.classList.remove("open"); };

  function render() {
    const cart = read();
    document.querySelectorAll("[data-cart-count]").forEach((el) => el.textContent = cart.reduce((n, item) => n + item.qty, 0));
    document.querySelectorAll("[data-cart-total],[data-checkout-subtotal],[data-checkout-total]").forEach((el) => el.textContent = money(total(cart)));
    const cartItems = document.querySelector("[data-cart-items]");
    if (cartItems) cartItems.innerHTML = cart.length ? cart.map((item) => `<article class="cart-item"><div><strong>${item.name}</strong><small>${item.qty} unidade(s)</small></div><strong>${money(item.price * item.qty)}</strong><button type="button" data-remove="${item.id}">Remover</button></article>`).join("") : `<p class="empty">Seu carrinho está vazio.</p>`;
    const checkoutItems = document.querySelector("[data-checkout-items]");
    if (checkoutItems) checkoutItems.innerHTML = cart.length ? cart.map((item) => `<div class="checkout-item"><span>${item.name}<small>Quantidade: ${item.qty}</small></span><strong>${money(item.price * item.qty)}</strong></div>`).join("") : `<p class="empty">Nenhum produto no carrinho.</p>`;
  }

  document.querySelector("[data-menu]")?.addEventListener("click", () => document.querySelector("[data-nav]")?.classList.toggle("open"));
  document.querySelectorAll("[data-cart-open]").forEach((button) => button.addEventListener("click", openCart));
  document.querySelectorAll("[data-close], [data-overlay]").forEach((el) => el.addEventListener("click", closeCart));
  document.querySelectorAll("[data-add-cart]").forEach((button) => button.addEventListener("click", () => {
    const cart = read();
    const item = cart.find((entry) => entry.id === button.dataset.id);
    if (item) item.qty += 1;
    else cart.push({ id: button.dataset.id, name: button.dataset.name, price: Number(button.dataset.price), qty: 1 });
    write(cart); render(); openCart();
  }));
  document.querySelector("[data-cart-items]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    write(read().filter((item) => item.id !== button.dataset.remove)); render();
  });
  document.querySelector("[data-cep]")?.addEventListener("blur", async (event) => {
    const feedback = document.querySelector("[data-cep-feedback]");
    const cep = event.target.value.replace(/\D/g, "");
    if (cep.length !== 8) { feedback.textContent = "Use um CEP com 8 números."; return; }
    feedback.textContent = "Buscando endereço...";
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (data.erro) throw new Error();
      document.querySelector("[data-address]").value = data.logradouro || "";
      document.querySelector("[data-district]").value = data.bairro || "";
      document.querySelector("[data-city]").value = data.localidade || "";
      document.querySelector("[data-state]").value = data.uf || "";
      feedback.textContent = "Endereço preenchido.";
    } catch { feedback.textContent = "Não foi possível buscar o CEP. Preencha manualmente."; }
  });
  document.querySelector("[data-checkout-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!read().length) { alert("Adicione um produto ao carrinho antes de finalizar."); return; }
    localStorage.setItem("psc-editorial-last-order", JSON.stringify({ createdAt: new Date().toISOString(), items: read() }));
    localStorage.removeItem(KEY);
    location.href = "sucesso.html";
  });
  render();
})();
