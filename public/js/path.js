//locations for the map
const locations = [
  {
    name: "Pallet Town",
    x: 74,
    y: 22,
    completed: false, //red or green
    unlocked: true, //for progression
    visible: true, //for flying to locations
  },
  {
    name: "Route 1",
    x: 65.5,
    y: 15.5,
    completed: false,
    visible: false,
    unlocked: false,
  },
  {
    name: "Viridian City",
    x: 60,
    y: 26,
    completed: false,
    visible: false,
    unlocked: false,
  },
  {
    name: "Route 2",
    x: 1,
    y: 1,
    completed: false,
    visible: false,
    unlocked: false,
  },
  {
    name: "Viridian Forest",
    x: 1,
    y: 1,
    completed: false,
    visible: false,
    unlocked: false,
  },

















];

//player object
let player = {
  currentLocation: locations[0],
};

const playerMarker = document.getElementById("player");
playerMarker.style.top = player.currentLocation.x + "%";
playerMarker.style.left = player.currentLocation.y + "%";

//event listeners for map markers
const btn1 = document.getElementById("map-marker-1");
const btn2 = document.getElementById("map-marker-2");
const btn3 = document.getElementById("map-marker-3");

btn1.addEventListener("click", () => {
  console.log("Pallet Town clicked");
  player.currentLocation = locations[0];

  const playerMarker = document.getElementById("player");
  playerMarker.style.top = locations[0].x + "%";
  playerMarker.style.left = locations[0].y + "%";
});

btn2.addEventListener("click", () => {
  console.log("Route 1 clicked");
  player.currentLocation = locations[1];

  const playerMarker = document.getElementById("player");
  playerMarker.style.top = locations[1].x + "%";
  playerMarker.style.left = locations[1].y + "%";
});

btn3.addEventListener("click", () => {
  console.log("Viridian City clicked");
  player.currentLocation = locations[2];

  const playerMarker = document.getElementById("player");
  playerMarker.style.top = locations[2].x + "%";
  playerMarker.style.left = locations[2].y + "%";
});

//if each location is locked make it hidden, if unlocked show it, if completed make it green, if not completed make it red
//✓ 
setInterval(() => {
  for (let i = 0; i < locations.length; i++) {
    const location = locations[i];
    const marker = document.getElementById(`map-marker-${i + 1}`);
    if (!location.unlocked) {
      marker.style.display = "none";
    } else {
      marker.style.display = "block";
    }
    if (location.completed) {
      marker.style.background = "green";
      marker.innerHTML = "✓";
      //next location unlocked
      if (i + 1 < locations.length) {
        locations[i + 1].unlocked = true;
        locations[i + 1].visible = true;
      }
    } else {
      marker.style.background = "red";
      marker.innerHTML = "!";
    }
  }
}, 200);

//completion key bind
document.addEventListener("keydown", (event) => {
  if (event.key === "c") {
    player.currentLocation.completed = true;
    console.log(player.currentLocation.name + " completed");
  }
});