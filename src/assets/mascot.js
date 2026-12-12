const mascot = document.querySelector(".mascot");
const mug = mascot.querySelector(".mascot-mug");
const status = mascot.querySelector(".mascot-feedback");
const reactions = [
  ["cheers", "Cheers! Kurimanju raises his mug."],
  ["sip", "Sip… Kurimanju takes a little drink."],
  ["sigh", "Haaah! Kurimanju lets out a satisfied sigh."],
  ["refill", "Fresh foam! Kurimanju is ready for another round."],
];
let next = 0;

mug.hidden = false;
mascot.querySelector(".mascot-hint").textContent = "Kurimanju’s corner · Tap the mug";
mug.addEventListener("click", () => {
  const [name, message] = reactions[next];
  mascot.dataset.reaction = name;
  status.textContent = message;
  next = (next + 1) % reactions.length;
});
