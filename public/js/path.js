const locations = [
  {
    name: "Pallet Town",
    coordinates: { x: 100, y: 150 },
  },
  {
    name: "Route 1",
    coordinates: { x: 400, y: 100 },
  },
  {
    name: "Viridian City",
    coordinates: { x: 200, y: 300 },
  },
];
//add event listeners to the map markers
const btn1 = document.getElementById("map-marker-1");
const btn2 = document.getElementById("map-marker-2");
btn1.addEventListener("click", () => {
  console.log("Pallet Town clicked");
});
btn2.addEventListener("click", () => {
  console.log("Route 1 clicked");
});
