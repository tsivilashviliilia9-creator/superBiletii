const ticketsContainer = document.getElementById("ticketsContainer");

// ყველა ბილეთის ჩატვირთვა

function loadTickets() {
  ticketsContainer.innerHTML = `<div class="loading">ბილეთები იტვირთება...</div>`;

  fetch("https://railway.stepprojects.ge/api/tickets")
    .then((resp) => {
      if (!resp.ok) throw new Error("სერვერის შეცდომა");
      return resp.json();
    })
    .then((data) => {
      console.log("ბილეთები:", data);
      renderTickets(data);
    })
    .catch((error) => {
      console.error(error);
    });
}

function renderTickets(tickets) {
  ticketsContainer.innerHTML = "";

  if (!tickets || tickets.length === 0) {
    ticketsContainer.innerHTML = `
      <div class="empty-state">
        <h2>ბილეთი არ გაქვთ</h2>
        <p>ჯერ არ გიყიდიათ ბილეთი. დაიჯავშნეთ ახლა!</p>
        <a href="../index.html">ბილეთის ძებნა</a>
      </div>`;
    return;
  }

  tickets.forEach((ticket) => {
    const train = ticket.train || {};
    const persons = ticket.persons || [];
    const isActive = ticket.confirmed !== false;
    const statusClass = isActive ? "status-active" : "status-cancelled";
    const statusText = isActive ? "აქტიური" : "გაუქმებული";

    const personsHTML = persons
      .map(
        (p) => `
      <div class="ticket-person">
        <span class="person-name">${p.name} ${p.surname}</span>
        <span class="person-detail">ადგილი: <strong>${p.seat?.number || "—"}</strong></span>
        <span class="person-detail">${p.seat?.price ? p.seat.price + " ₾" : "—"}</span>
      </div>`,
      )
      .join("");

    const card = document.createElement("div");
    card.classList.add("ticket-card");
    card.id = `ticket-${ticket.id}`;
    card.innerHTML = `
      <div class="ticket-header">
        <div class="ticket-route">
          <span class="tc-city">${train.from || "—"}</span>
          <span class="tc-arrow">→</span>
          <span class="tc-city">${train.to || "—"}</span>
        </div>
        <span class="status-badge ${statusClass}">${statusText}</span>
      </div>

      <div class="ticket-info-row">
        <div class="tc-info-item">
          <span class="tc-label">მატარებელი</span>
          <span>${train.name || "—"} · #${train.number || "—"}</span>
        </div>
        <div class="tc-info-item">
          <span class="tc-label">გამგზავრება</span>
          <span>${train.departure || "—"}</span>
        </div>
        <div class="tc-info-item">
          <span class="tc-label">ჩამოსვლა</span>
          <span>${train.arrive || "—"}</span>
        </div>
        <div class="tc-info-item">
          <span class="tc-label">თარიღი</span>
          <span>${ticket.date || "—"}</span>
        </div>
      </div>

      ${
        persons.length
          ? `
      <div class="ticket-persons-section">
        <div class="tc-section-title">მგზავრები</div>
        <div class="ticket-persons">${personsHTML}</div>
      </div>`
          : ""
      }

      <div class="ticket-footer">
        <div class="ticket-total">სულ: <strong>${ticket.ticketPrice ? ticket.ticketPrice + " ₾" : "—"}</strong></div>
        ${isActive ? `<button class="cancel-btn" onclick="cancelTicket('${ticket.id}')">გაუქმება</button>` : ""}
      </div>`;

    ticketsContainer.appendChild(card);
  });
}

// DELETE  ბილეთის გაუქმება
function cancelTicket(id) {
  Swal.fire({
    title: "დარწმუნებული ხართ?",
    text: "ბილეთის გაუქმების შემდეგ ვეღარ გააქტიურებთ",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e05c7a",
    cancelButtonColor: "#1a2f5e",
    confirmButtonText: "კი, გავაუქმო",
    cancelButtonText: "არა",
  }).then((result) => {
    if (result.isConfirmed) {
      fetch(`https://railway.stepprojects.ge/api/tickets/cancel/${id}`, {
        method: "DELETE",
      })
        .then((resp) => {
          if (!resp.ok) throw new Error("გაუქმება ვერ მოხდა");
          return resp.json().catch(() => ({}));
        })
        .then(() => {
          Swal.fire({
            title: "გაუქმდა!",
            text: "ბილეთი წარმატებით გაუქმდა",
            icon: "success",
            confirmButtonText: "კარგი",
          }).then(() => {
            loadTickets();
          });
        })
        .catch((error) => {
          console.error(error);
          Swal.fire({
            title: "შეცდომა",
            text: "სცადეთ თავიდან.",
            icon: "error",
          });
        });
    }
  });
}

// გვერდის ჩატვირთვისას
loadTickets();
