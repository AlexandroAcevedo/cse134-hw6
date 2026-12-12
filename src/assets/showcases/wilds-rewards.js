const controls = document.querySelector("#quest-controls");
const level = controls.querySelector("#quest-level");
const doubled = controls.querySelector("#double-rewards");
const format = new Intl.NumberFormat("en-US");
const context = document.querySelector("#reward-context");
const output = {
  xp: document.querySelector("#quest-xp"),
  gp: document.querySelector("#quest-gp"),
  stars: document.querySelector("#quest-stars"),
  announcement: document.querySelector("#reward-announcement"),
};

function update(announce = false) {
  const characterLevel = Number(level.value);
  const multiplier = doubled.checked ? 2 : 1;
  const mode = doubled.checked ? "Double Rewards Weekend" : "Standard rewards";
  const result = {
    xp: `${format.format(characterLevel * 200 * multiplier)} XP`,
    gp: `${format.format(characterLevel * 40 * multiplier)} GP`,
    stars: multiplier === 2 ? "2 stars" : "1 star",
  };
  context.textContent = `Level ${characterLevel} · ${mode}`;
  output.xp.textContent = result.xp;
  output.gp.textContent = result.gp;
  output.stars.textContent = result.stars;
  if (announce) output.announcement.textContent =
    `Level ${characterLevel}, ${mode}: ${result.xp}, ${result.gp}, ${result.stars} for the game master.`;
}

controls.addEventListener("change", () => update(true));
update();
controls.hidden = false;
