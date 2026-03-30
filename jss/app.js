// ბურგერი

const burgerBtn = document.querySelector("#burgerBtn");
const mobileNav = document.querySelector("#mobileNavId");

burgerBtn.addEventListener("click", () => {
  mobileNav.classList.toggle("activeMenu");
  burgerBtn.classList.toggle("activeBurger");

  burgerBtn.addEventListener("click", () => {
    mobileNav.classList.toggle("activeMenu");
    burgerBtn.classList.toggle("activeBurger");
  });
});

// ცვლადები
const from = document.querySelector("#fromId");
const to = document.querySelector("#toId");
const departureDate = document.querySelector("#departureDate");
const trainSearchBtn = document.querySelector("#trainSearchBtn");
const trainsDiv = document.querySelector("#trainsDiv");
const train = document.createElement("div");
const vagonsClassDiv = document.querySelector("#vagonsClassDiv");
const seatsDiv = document.querySelector("#seatsDiv");
const bookBtnWrapper = document.querySelector("#bookBtnWrapper");

const user = JSON.parse(localStorage.getItem("user"));

// კალენდრისთვის რომ დღევანდელის უკანა თარიღის მონიშვნა ვერ მოხდეს
let selectedSeats = [];
let today = new Date().toISOString().split("T")[0];
departureDate.setAttribute("min", today);

// ეს მინდა post sTvis
let currentTrainId = null;
let currentTrainData = null;

// სადგურების ჩატვირთვა
fetch("https://railway.stepprojects.ge/api/stations")
  .then((resp) => resp.json())
  .then((data) => showStations(data))
  .catch((error) => console.error(error));

function showStations(list) {
  list.forEach((station) => {
    const option1 = document.createElement("option");
    option1.textContent = station.name;
    option1.value = station.name;
    from.appendChild(option1);

    const option2 = document.createElement("option");
    option2.textContent = station.name;
    option2.value = station.name;
    to.appendChild(option2);
  });
}

// ძებნის ღილაკი
trainSearchBtn.addEventListener("click", (e) => {
  e.preventDefault(); //form ის გაგზავნა
  showTrains();
});

// თუ საიდან და სად ერთი და იგივეა, გამოდის SweetAlert ის შეცდომა
// თუ სხვადასხვაა API დან მოაქვს მატარებლები და ქმნის div-ებს სახელით + ღილაკით. ღილაკზე დაჭერა `showVagonClass(item.id)`-ს იძახებს.
function showTrains() {
  document.querySelector("main").style.display = "none";
  document.querySelector(".bckground").style.display = "none";
  document.querySelector(".bckground").src =
    "../fotoo/matarebeliSaatiKalendari.png";

  train.classList.add("trainCard");

  if (from.value === to.value) {
    Swal.fire({
      text: "გთხოვთ, აირჩიოთ განსხვავებული სადგურები!",
      icon: "error",
    });
    return;
  }

  fetch(
    `https://railway.stepprojects.ge/api/getdeparture?from=${from.value}&to=${to.value}&date=${departureDate.value}`,
  )
    .then((resp) => resp.json())
    .then((data) => {
      console.log(data);
      trainsDiv.innerHTML = "";
      data[0].trains.forEach((item) => {
        const train = document.createElement("div");
        train.classList.add("trainCard");
        train.innerHTML = `
          <div class="trainCard-left">
            <div class="trainCard-route">
              <span class="trainCard-city" style="color: #fff">${item.from}</span>
              <span class="trainCard-arrow"  style="color: #fff">-</span>
              <span class="trainCard-city" style="color: #fff" >${item.to}</span>
            </div>
            <div class="trainCard-name">${item.name} &nbsp;·&nbsp; #${item.number}</div>
            <div class="trainCard-day">${item.date}</div>
          </div>
          <div class="trainCard-times">
            <div class="trainCard-time">
              <span class="time-label">გამგზავრება</span>
              <span class="time-value">${item.departure}</span>
            </div>
            <span class="trainCard-icon"></span>
            <div class="trainCard-time">
              <span class="time-label">ჩამოსვლა</span>
              <span class="time-value">${item.arrive}</span>
            </div>
          </div>
          <button class="trainCard-btn">ადგილის არჩევა</button>
        `;
        train
          .querySelector(".trainCard-btn")
          .addEventListener("click", () => showVagonClass(item.id, item));
        trainsDiv.append(train);
      });
    })
    .catch((error) => console.error(error));
}

// მატარებლის id ით API დან მოაქვს ვაგონების სია
//  თითო ვაგონზე ქმნის ღილაკს, რომელზე დაჭერაც `showSeats(vagon.id)` ს იძახებს.
function showVagonClass(id, trainItem) {
  currentTrainId = id;
  currentTrainData = trainItem;

  document.getElementById("classTitle").style.display = "block";
  document.getElementById("trainTitle").style.display = "none";
  document.getElementById("trainDate").style.display = "none";
  document.querySelector("#trainsDiv").style.display = "none";

  const infoBox = document.getElementById("selectedTrainInfo");
  infoBox.style.display = "flex";
  infoBox.innerHTML = `
    <div class="sti-route">
      <span class="sti-city">${trainItem.from}</span>
      <span class="sti-arrow">-</span>
      <span class="sti-city">${trainItem.to}</span>
    </div>
    <div class="sti-details-row">
      <div class="sti-detail"><span class="sti-label">გამგზავრება</span><span class="sti-val">${trainItem.departure}</span></div>
      <div class="sti-detail"><span class="sti-label">ჩამოსვლა</span><span class="sti-val">${trainItem.arrive}</span></div>
      <div class="sti-detail"><span class="sti-label">დღე</span><span class="sti-val">${trainItem.date}</span></div>
      <div class="sti-detail"><span class="sti-label">მატარებელი</span><span class="sti-val">${trainItem.name} · #${trainItem.number}</span></div>
    </div>
  `;

  fetch(`https://railway.stepprojects.ge/api/trains/${id}`)
    .then((resp) => resp.json())
    .then((data) => {
      vagonsClassDiv.innerHTML = "";
      console.log(data);
      data.vagons.forEach((vagon) => {
        const classBtn = document.createElement("button");
        classBtn.classList.add("vagonCard");
        classBtn.textContent = vagon.name;
        classBtn.addEventListener("click", () => showSeats(vagon.id));
        vagonsClassDiv.append(classBtn);
      });
    })
    .catch((error) => console.error(error));
}

// ვაგონის id ით api დან მოაქვს ადგილების სია
function showSeats(id) {
  // document.querySelector("#vagonsClassDiv").style.display = "none";
  // selectedSeats = [];
  seatsDiv.innerHTML = "";

  fetch(`https://railway.stepprojects.ge/api/getvagon/${id}`)
    .then((resp) => resp.json())
    .then((data) => {
      console.log(data);

      data[0].seats.forEach((seat) => {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = seat.seatId;
        checkbox.style.display = "none";

        const label = document.createElement("label");
        label.htmlFor = seat.seatId;
        label.textContent = `${seat.number} / ${seat.price}`;

        if (seat.isOccupied) {
          label.classList.add("isOccupied");
          checkbox.disabled = "true";
        }

        checkbox.addEventListener("change", () => {
          if (checkbox.checked) {
            selectedSeats.push(seat.seatId);
          } else {
            selectedSeats = selectedSeats.filter((id) => id !== seat.seatId);
          }
          console.log(selectedSeats);
        });

        seatsDiv.append(checkbox, label);
      });
      showBookBtn();
    });
}

// ღილაკის ჩვენება დამალვა
function showBookBtn() {
  bookBtnWrapper.style.display = "flex";
}

function hideBookBtn() {
  bookBtnWrapper.style.display = "none";
}

// post ბილეთის დაჯავშნა — ფორმის ჩვენება
function bookTickets() {
  if (selectedSeats.length === 0) {
    Swal.fire({
      text: "გთხოვთ, აირჩიოთ სულ მცირე ერთი ადგილი!",
      icon: "warning",
    });
    return;
  }

  seatsDiv.style.display = "none";
  bookBtnWrapper.style.display = "none";
  vagonsClassDiv.style.display = "none";

  const peopleFields = selectedSeats
    .map(
      (seatId, i) => `
      <div class="person-block">
        <h3 class="person-title">მგზავრი ${i + 1}</h3>
        <input class="booking-input" placeholder="სახელი" data-seat="${seatId}" data-field="name" required />
        <input class="booking-input" placeholder="გვარი" data-seat="${seatId}" data-field="surname" required />
        <input class="booking-input" placeholder="პირადი ნომერი" data-seat="${seatId}" data-field="idNumber" required />
      </div>`,
    )
    .join("");

  const formDiv = document.getElementById("bookingFormDiv");
  formDiv.style.display = "block";
  formDiv.innerHTML = `
    <div class="booking-form">
      <h2 class="booking-form-title">საკონტაქტო ინფორმაცია</h2>
      <div class="contact-fields">
        <input class="booking-input" id="bookEmail" type="email" placeholder="ელ-ფოსტა" required />
        <input class="booking-input" id="bookPhone" type="tel" placeholder="ტელეფონი" required />
      </div>
      <h2 class="booking-form-title">მგზავრების ინფორმაცია</h2>
      ${peopleFields}
      <button class="bookBtn" onclick="submitBooking()">დაჯავშნა</button>
    </div>
  `;
}

function submitBooking() {
  const email = document.getElementById("bookEmail").value.trim();
  const phone = document.getElementById("bookPhone").value.trim();

  if (!email || !phone) {
    Swal.fire({ text: "გთხოვთ, შეავსეთ საკონტაქტო ინფო!", icon: "warning" });
    return;
  }

  const people = selectedSeats.map((seatId) => {
    const name = document
      .querySelector(`[data-seat="${seatId}"][data-field="name"]`)
      .value.trim();
    const surname = document
      .querySelector(`[data-seat="${seatId}"][data-field="surname"]`)
      .value.trim();
    const idNumber = document
      .querySelector(`[data-seat="${seatId}"][data-field="idNumber"]`)
      .value.trim();
    return {
      seatId,
      name,
      surname,
      idNumber,
      status: "active",
      payoutCompleted: false,
    };
  });

  if (people.some((p) => !p.name || !p.surname || !p.idNumber)) {
    Swal.fire({
      text: "გთხოვთ, შეავსეთ ყველა მგზავრის ინფო!",
      icon: "warning",
    });
    return;
  }

  fetch("https://railway.stepprojects.ge/api/tickets/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({
      trainId: currentTrainId,
      date: new Date().toISOString(),
      email,
      phoneNumber: phone,
      people,
    }),
  })
    .then((resp) => {
      if (!resp.ok)
        return resp.text().then((t) => {
          throw new Error(t || `HTTP ${resp.status}`);
        });
      return resp.text();
    })
    .then((text) => {
      console.log(text);
      // სერვერი აბრუნებს UUID-ს ან ტექსტს — UUID-ს ვიღებთ
      const uuidMatch = text.match(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
      );
      const ticketId = uuidMatch ? uuidMatch[0] : text.trim();
      const formDiv = document.getElementById("bookingFormDiv");
      formDiv.innerHTML = `
        <div class="booking-result">
          <div class="booking-success-icon">✓</div>
          <h2 class="booking-result-title">ბილეთი დაიჯავშნა!</h2>
          <p class="booking-result-id">ბილეთის ID: <strong>${ticketId}</strong></p>
          <p class="booking-result-sub">გსურთ დაადასტუროთ ან გააუქმოთ ჯავშანი?</p>
          <div class="booking-actions">
            <button class="cancel-booking-btn" onclick="cancelBooking('${ticketId}')">გაუქმება</button>
            <button class="confirm-booking-btn" onclick="confirmBooking('${ticketId}')">დადასტურება</button>
          </div>
        </div>
      `;
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({
        title: "შეცდომა",
        text: err.message || "სცადეთ თავიდან",
        icon: "error",
      });
    });
}

function cancelBooking(ticketId) {
  Swal.fire({
    title: "დარწმუნებული ხართ?",
    text: "ჯავშანი გაუქმდება",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e05c7a",
    cancelButtonColor: "#1a2f5e",
    confirmButtonText: "კი, გავაუქმო",
    cancelButtonText: "არა",
  }).then((result) => {
    if (!result.isConfirmed) return;
    fetch(`https://railway.stepprojects.ge/api/tickets/cancel/${ticketId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((resp) => {
        if (!resp.ok) throw new Error("გაუქმება ვერ მოხდა");
        return resp.text();
      })
      .then(() => {
        Swal.fire({
          title: "გაუქმდა!",
          text: "ჯავშანი წარმატებით გაუქმდა",
          icon: "success",
        }).then(() => location.reload());
      })
      .catch((err) =>
        Swal.fire({ title: "შეცდომა", text: err.message, icon: "error" }),
      );
  });
}

function confirmBooking(ticketId) {
  fetch(`https://railway.stepprojects.ge/api/tickets/confirm/${ticketId}`)
    .then((resp) => {
      if (!resp.ok) throw new Error("დადასტურება ვერ მოხდა");
      return fetch(
        `https://railway.stepprojects.ge/api/tickets/checkstatus/${ticketId}`,
      );
    })
    .then((resp) => {
      if (!resp.ok) throw new Error("სტატუსის წამოღება ვერ მოხდა");
      return resp.json();
    })
    .then((data) => {
      const train = data.train || {};
      const persons = data.persons || [];
      const personsRows = persons
        .map(
          (p) => `
          <div class="confirm-row"><span>${p.name} ${p.surname}</span><strong>ადგილი ${p.seat?.number || "—"} · ${p.seat?.price || "—"} ₾</strong></div>`,
        )
        .join("");

      const formDiv = document.getElementById("bookingFormDiv");
      formDiv.innerHTML = `
        <div class="booking-result">
          <div class="booking-success-icon confirmed">✓</div>
          <h2 class="booking-result-title">ჯავშანი დადასტურდა!</h2>
          <div class="confirm-details">
            <div class="confirm-row"><span>მარშრუტი</span><strong>${train.from || "—"} → ${train.to || "—"}</strong></div>
            <div class="confirm-row"><span>მატარებელი</span><strong>${train.name || "—"} · #${train.number || "—"}</strong></div>
            <div class="confirm-row"><span>გამგზავრება</span><strong>${train.departure || "—"}</strong></div>
            <div class="confirm-row"><span>ჩამოსვლა</span><strong>${train.arrive || "—"}</strong></div>
            <div class="confirm-row"><span>თარიღი</span><strong>${data.date || "—"}</strong></div>
            ${personsRows}
            <div class="confirm-row"><span>ელ-ფოსტა</span><strong>${data.email}</strong></div>
            <div class="confirm-row"><span>ტელეფონი</span><strong>${data.phone}</strong></div>
            <div class="confirm-row total-row"><span>სულ ფასი</span><strong>${data.ticketPrice} ₾</strong></div>
          </div>
          <a href="./pages/chemiBileti.html" class="bookBtn" style="text-align:center;text-decoration:none;display:block;margin-top:2rem;">ჩემი ბილეთები</a>
        </div>
      `;
    })
    .catch((err) =>
      Swal.fire({ title: "შეცდომა", text: err.message, icon: "error" }),
    );
}
