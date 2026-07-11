let cart = JSON.parse(localStorage.getItem("mycart")) || [];
let invoices = JSON.parse(localStorage.getItem("invoiceHistory")) || [];

const products = [
  { productId: "101", productName: "Samosa", price: 10 },
  { productId: "102", productName: "Burger", price: 50 },
  { productId: "103", productName: "Pizza", price: 100 },
  { productId: "104", productName: "Cold Drink", price: 20 },
];

const productFilterInput = document.getElementById("product-filter");
const productPriceInput = document.getElementById("product-price");
const productQuantityInput = document.getElementById("product-qty");
const addToCartBtn = document.getElementById("addtocart");
const tableBody = document.getElementById("cart-items-body");
const totalItems = document.getElementById("totalitems");
const subTotal = document.getElementById("subtotal");
const gst = document.getElementById("gst");
const grandTotal = document.getElementById("grandtotal");
const invoiceBtn = document.getElementById("invoiceBtn");
const historyBtn = document.getElementById("historyBtn");

function getData(val) {
  const product = products.filter((data) => data.productId === val);
  if (product.length <= 0) {
    window.alert("Invalid Product Id...");
    return;
  } else {
    productFilterInput.value = product[0].productName;
    productPriceInput.value = product[0].price;
    productQuantityInput.focus();
    return;
  }
}

function renderData() {
  tableBody.innerHTML = "";
  cart.forEach((item) => {
    const row = tableBody.insertRow();
    row.setAttribute("data-id", item.Id);

    const cell1 = row.insertCell(0);
    const cell2 = row.insertCell(1);
    const cell3 = row.insertCell(2);
    const cell4 = row.insertCell(3);
    const cell5 = row.insertCell(4);

    cell1.textContent = item.Productname;
    cell2.textContent = item.Price;
    cell3.textContent = item.Qty;
    cell4.textContent = item.Total;
    cell5.innerHTML = `<button class="delete-btn" aria-label="Delete">&#10060;</button>`;
  });
}

function billCalculate() {
  let st = 0.0;
  let tax = 0.0;
  totalItems.textContent = cart.length;
  cart.forEach((item) => (st += parseFloat(item.Total)));
  tax = 0.18 * st;
  subTotal.textContent = st.toFixed(2);
  gst.textContent = tax.toFixed(2);
  grandTotal.textContent = (st + tax).toFixed(2);
}

document.addEventListener("DOMContentLoaded", () => {
  renderData();
  billCalculate();
  productFilterInput.focus();
});

function saveCartToLocalStorage() {
  localStorage.setItem("mycart", JSON.stringify(cart));
}

function addNewRow(productName, price, qty) {
  qty = Number(qty);
  price = Number(price);

  const existingItem = cart.find((item) => item.Productname === productName);

  if (existingItem) {
    existingItem.Qty += qty;
    existingItem.Total = (existingItem.Price * existingItem.Qty).toFixed(2);

    saveCartToLocalStorage();

    tableBody.innerHTML = "";
    renderData();
    billCalculate();

    return;
  }

  const uniqueId = Date.now().toString();

  const item = {
    Id: uniqueId,
    Productname: productName,
    Price: price,
    Qty: qty,
    Total: (price * qty).toFixed(2),
  };

  cart.push(item);

  saveCartToLocalStorage();

  tableBody.innerHTML = "";
  renderData();
  billCalculate();
}

// function addNewRow(productName, price, qty){
//     const row = tableBody.insertRow(); // Automatically creates a tr
//     const uniqueId = Date.now().toString();
//     row.setAttribute('data-id', uniqueId);

//     const cell1 = row.insertCell(0); // Automatically creates a cell
//     const cell2 = row.insertCell(1);
//     const cell3 = row.insertCell(2);
//     const cell4 = row.insertCell(3);
//     const cell5 = row.insertCell(4);

//     cell1.textContent = productName;
//     cell2.textContent = price;
//     cell3.textContent = qty;
//     cell4.textContent = (price * qty).toFixed(2);
//     cell5.innerHTML = `<button class="delete-btn" aria-label="Delete">&#10060;</button>`;

//     // Adding to Cart
//     const item = {
//         Id: uniqueId,
//         Productname: productName,
//         Price: price,
//         Qty : qty,
//         Total: (price * qty).toFixed(2)
//     }
//     cart.push(item);
//     saveCartToLocalStorage();
//     billCalculate();
// }

productFilterInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.value !== "") {
    getData(event.target.value);
  }
});

addToCartBtn.addEventListener("click", (event) => {
  if (
    productFilterInput.value === "" ||
    productPriceInput.value === "" ||
    productQuantityInput.value === ""
  ) {
    window.alert("Please fill all the fields...");
    return;
  }
  addNewRow(
    productFilterInput.value,
    productPriceInput.value,
    productQuantityInput.value,
  );

  productFilterInput.value = "";
  productPriceInput.value = "";
  productQuantityInput.value = "";

  productFilterInput.focus();
});

// Remove row
tableBody.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-btn");
  if (button) {
    const row = button.closest("tr");
    const rowId = row.getAttribute("data-id");
    row.remove();

    cart = cart.filter((data) => data.Id !== rowId);
    saveCartToLocalStorage();
    billCalculate();
  }
});

function showReceipt(invoice) {
  let rows = "";

  invoice.items.forEach((item) => {
    rows += `
    ${item.Productname}
    Qty: ${item.Qty}    Total: ${item.Total}
    ------------------------------
    `;
  });

  const oldPopup = document.getElementById("receipt-popup");
  if (oldPopup) {
    oldPopup.remove();
  }

  const popup = document.createElement("div");
  popup.id = "receipt-popup";

  popup.innerHTML = `
    <div>
      <pre>
        RETAIL BILLING SYSTEM
    ------------------------------
    Invoice No : ${invoice.invoiceNo}
    Date       : ${invoice.date}
    Time       : ${invoice.time}
    ------------------------------
    Item Details
    ------------------------------
    ${rows}
    No. Items  : ${invoice.totalItems}
    GST        : ${invoice.gst}
    Grand Total: ${invoice.grandTotal}
    ------------------------------
        Thank You, Visit Again!
      </pre>

      <div class="receipt-buttons">
        <button onclick="window.print()">Print</button>
        <button onclick="document.getElementById('receipt-popup').remove()">Close</button>
      </div>
    </div>
  `;

  document.body.appendChild(popup);
}

function generateInvoice() {
  if (cart.length === 0) {
    alert("Cart is empty");
    return;
  }

  const now = new Date();

  const invoice = {
    invoiceNo: Date.now(),
    date: now.toLocaleDateString(),
    time: now.toLocaleTimeString(),
    items: [...cart],
    totalItems: cart.length,
    gst: gst.textContent,
    grandTotal: grandTotal.textContent,
  };

  invoices.push(invoice);
  localStorage.setItem("invoiceHistory", JSON.stringify(invoices));

  showReceipt(invoice);

  cart = [];
  saveCartToLocalStorage();
  renderData();
  billCalculate();
}

function showInvoiceHistory() {
  const oldPopup = document.getElementById("history-popup");
  if (oldPopup) {
    oldPopup.remove();
  }

  let history = "";

  if (invoices.length === 0) {
    history = "No invoice history found";
  } else {
    [...invoices].reverse().forEach((invoice) => {
      history += `
      Invoice No : ${invoice.invoiceNo}
      Date       : ${invoice.date}
      Time       : ${invoice.time}
      No. Items  : ${invoice.totalItems}
      GST        : ${invoice.gst}
      Grand Total: ${invoice.grandTotal}
      ------------------------------
      `;
    });
  }

  const popup = document.createElement("div");
  popup.id = "history-popup";

  popup.innerHTML = `
    <div>
      <pre>
              INVOICE HISTORY
      ------------------------------
    ${history}
    </pre>
    <div class="history-buttons">
    <button onclick="document.getElementById('history-popup').remove()">Close</button>
    </div>
    </div>
  `;

  document.body.appendChild(popup);
}

invoiceBtn.addEventListener("click", generateInvoice);
historyBtn.addEventListener("click", showInvoiceHistory);