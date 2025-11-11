// Detect which page we're on
const isIndexPage = document.getElementById('time') !== null;
const isControllerPage = document.getElementById('hours') !== null;

// Socket.IO connection
const socket = io();

socket.on('connect', () => {
  console.log('Connected to server');
});

// Timer Display Page (index.html) functionality
if (isIndexPage) {
  const timeEl = document.getElementById("time");
  const themeToggle = document.getElementById("themeToggle");
  let darkMode = true;

  socket.on("update_timer", (data) => {
    console.log('Received update_timer:', data);
    updateDisplay(data.remaining);
  });

  function updateDisplay(seconds) {
    let absSeconds = Math.abs(seconds);
    let hours = Math.floor(absSeconds / 3600);
    let mins = Math.floor((absSeconds % 3600) / 60);
    let secs = absSeconds % 60;
    
    let formatted = `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

    if (seconds < 0) formatted = `-${formatted}`;
    timeEl.textContent = formatted;

    if (seconds <= 60) {
      timeEl.style.color = "red";
    } else if (seconds <= 300) {
      timeEl.style.color = "yellow";
    } else {
      timeEl.style.color = "lightgreen";
    }
  }

  themeToggle.addEventListener("click", () => {
    darkMode = !darkMode;
    if (darkMode) {
      document.body.style.backgroundColor = "#111";
      document.body.style.color = "white";
      themeToggle.textContent = "Light Mode";
      themeToggle.style.borderColor = "white";
      themeToggle.style.color = "white";
    } else {
      document.body.style.backgroundColor = "#f8f8f8";
      document.body.style.color = "#111";
      themeToggle.textContent = "Dark Mode";
      themeToggle.style.borderColor = "#111";
      themeToggle.style.color = "#111";
    }
  });
}

// Controller Page (controller.html) functionality
if (isControllerPage) {
  socket.on('update_timer', (data) => {
    console.log('Received update_timer:', data);
  });

  window.setTimer = function() {
    const hours = parseInt(document.getElementById('hours').value) || 0;
    const minutes = parseInt(document.getElementById('minutes').value) || 0;
    const seconds = parseInt(document.getElementById('seconds').value) || 0;
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    console.log(`Setting timer: ${hours}h ${minutes}m ${seconds}s = ${totalSeconds} total seconds`);
    socket.emit('set_timer', {seconds: totalSeconds});
  };

  window.startTimer = function() {
    console.log('Starting timer');
    socket.emit('start_timer');
  };

  window.stopTimer = function() {
    console.log('Stopping timer');
    socket.emit('stop_timer');
  };

  window.resetTimer = function() {
    console.log('Resetting timer');
    socket.emit('reset_timer');
  };
}

