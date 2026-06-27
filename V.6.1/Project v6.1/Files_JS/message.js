export function showMessage(message) {
  const box = document.createElement("div");

  box.textContent = message;

  box.style.position = "fixed";
  box.style.top = "20px";
  box.style.left = "50%";
  box.style.transform = "translateX(-50%)";
  box.style.background = "black";
  box.style.color = "white";
  box.style.padding = "15px 25px";
  box.style.borderRadius = "10px";
  box.style.zIndex = "9999";
  box.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  box.style.fontWeight = "bold";
  box.style.boxShadow = "0 5px 15px rgba(0, 0, 0, 0.17)";

  document.body.appendChild(box);

  setTimeout(() => {
    box.remove();
  }, 3000);
}