from flask import Flask, render_template
from flask_socketio import SocketIO, emit
import time, threading

app = Flask(__name__)
# Configure for PythonAnywhere - use threading mode for free accounts
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

timer_data = {
    "running": False,
    "remaining": 0,
    "initial": 0
}

def countdown():
    while timer_data["running"]:
        time.sleep(1)
        timer_data["remaining"] -= 1
        socketio.emit("update_timer", {"remaining": timer_data["remaining"]})

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/controller')
def controller():
    return render_template('controller.html')

@socketio.on('connect')
def handle_connect():
    print("Client connected")
    emit("update_timer", {"remaining": timer_data["remaining"]})

@socketio.on('set_timer')
def set_timer(data):
    print(f"Received set_timer event with data: {data}")
    seconds = int(data["seconds"])
    print(f"Setting timer to {seconds} seconds")
    timer_data["remaining"] = seconds
    timer_data["initial"] = seconds
    print(f"Emitting update_timer with remaining: {timer_data['remaining']}")
    socketio.emit("update_timer", {"remaining": timer_data["remaining"]})

@socketio.on('start_timer')
def start_timer():
    if not timer_data["running"]:
        timer_data["running"] = True
        threading.Thread(target=countdown, daemon=True).start()

@socketio.on('stop_timer')
def stop_timer():
    timer_data["running"] = False

@socketio.on('reset_timer')
def reset_timer():
    timer_data["remaining"] = timer_data["initial"]
    socketio.emit("update_timer", {"remaining": timer_data["remaining"]})

# For local development
if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, allow_unsafe_werkzeug=True)

# For PythonAnywhere - the application object
application = app