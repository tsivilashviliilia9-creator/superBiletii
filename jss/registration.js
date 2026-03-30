// ლოგინი

const loginEmail = document.querySelector("#loginEmail");
const loginPassword = document.querySelector("#loginPassword");
const loginBtn = document.querySelector("#loginBtn");

loginBtn.addEventListener("click", (e) => {
  e.preventDefault();
  loginUser();
});

async function loginUser() {
  let loginData = {
    email: loginEmail.value,
    password: loginPassword.value,
  };

  let resp = await fetch("https://rentcar.stepprojects.ge/api/Users/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(loginData),
  });

  if (!resp.ok) {
    let msg = await resp.text();
    alert(msg);
    return;
  }

  let data = await resp.json();

  console.log(data);

  localStorage.setItem("user", JSON.stringify(data));

  alert(`${data.firstName}, წარმატებით შეხვედით სისტემაში`);

  document.location.href = "../index.html";
}










// რეგისტრაცია

const regFirstname = document.querySelector("#regFirstname");
const regLastname = document.querySelector("#regLastname");
const regEmail = document.querySelector("#regEmail");
const regPassword = document.querySelector("#regPassword");
const regNumber = document.querySelector("#regNumber");
const regReset = document.querySelector("#regReset");
const regSubmit = document.querySelector("#regSubmit");
const regForm = document.querySelector("#regForm");

regSubmit.addEventListener("click", (e) => {
  e.preventDefault();
  registerUser();
});

async function registerUser() {
  let regData = {
    phoneNumber: regNumber.value,
    password: regPassword.value,
    email: regEmail.value,
    firstName: regFirstname.value,
    lastName: regLastname.value,
    role: "user",
  };

  let resp = await fetch("https://rentcar.stepprojects.ge/api/Users/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(regData),
  });

  if (!resp.ok) {
    let msg = await resp.text();
    alert(msg);
    return;
  }

  let data = await resp.json();

  console.log(data);

  localStorage.setItem("user", JSON.stringify(data));

  alert(`${data.firstName}, თქვენ წარმატებულად გაიარეთ რეგისტრაცია!`);

  document.location.href = "logIn.html";

  regForm.reset();
  localStorage.setItem("user", JSON.stringify(data));
}
