// ——— EmailJS config ———
// Replace these three values with your own from https://www.emailjs.com/
var EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";
var EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
var EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";

emailjs.init(EMAILJS_PUBLIC_KEY);

function handleSubmit(e) {
  e.preventDefault();
  var qty = document.getElementById("quantity").value;
  if (parseInt(qty) < 2) {
    alert("Minimum order is 2 bentos.");
    return false;
  }

  var captcha = grecaptcha.getResponse();
  if (!captcha) {
    alert("Please complete the captcha.");
    return false;
  }

  var btn = document.querySelector(".order-form .btn");
  btn.disabled = true;
  btn.textContent = "Sending...";

  var daySelect = document.getElementById("day");
  var dayLabel = daySelect.options[daySelect.selectedIndex].textContent;

  emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    name: document.getElementById("name").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("email").value,
    address: document.getElementById("address").value,
    day: dayLabel,
    quantity: qty
  }).then(function() {
    document.querySelector(".order-form").hidden = true;
    document.getElementById("form-success").hidden = false;
  }, function(error) {
    btn.disabled = false;
    btn.textContent = "Submit Order";
    grecaptcha.reset();
    alert("Something went wrong. Please try again or contact us directly.");
    console.error("EmailJS error:", error);
  });

  return false;
}

document.querySelectorAll("a[href^='#']").forEach(function(anchor) {
  anchor.addEventListener("click", function(e) {
    e.preventDefault();
    var target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toDateString(d) {
  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

function formatDate(dateStr) {
  var d = new Date(dateStr + "T00:00:00");
  var day = DAY_NAMES[d.getDay()];
  var month = d.toLocaleDateString("en-AU", { month: "short" });
  return day + ", " + d.getDate() + " " + month;
}

fetch("menu.json")
  .then(function(res) { return res.json(); })
  .then(function(menu) {
    var today = toDateString(new Date());
    var upcoming = menu.filter(function(item) { return item.date >= today; });
    var grid = document.getElementById("menu-grid");
    var daySelect = document.getElementById("day");

    if (upcoming.length === 0) {
      grid.innerHTML = "<p class=\"menu-empty\">New menu coming soon. Check back shortly!</p>";
      return;
    }

    upcoming.forEach(function(item) {
      var isToday = item.date === today;
      var label = formatDate(item.date);

      var card = document.createElement("div");
      card.className = "menu-card" + (isToday ? " menu-card--today" : "");
      card.innerHTML =
        "<span class=\"menu-day\">" + label + "</span>" +
        "<h3 class=\"menu-item\">" + item.name + "</h3>" +
        "<p class=\"menu-desc\">" + item.description + "</p>" +
        "<span class=\"menu-price\">$" + item.price + "</span>";
      grid.appendChild(card);

      var option = document.createElement("option");
      option.value = item.date;
      option.textContent = label + " - " + item.name;
      daySelect.appendChild(option);
    });
  });
