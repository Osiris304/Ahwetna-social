
console.log("AHWETNA JS LOADED");

alert("JavaScript شغال!");

const btn = document.getElementById("loginOpenBtn");
const modal = document.getElementById("loginModal");

btn.addEventListener("click", () => {
    modal.hidden = false;
    alert("زر الدخول شغال!");
});
