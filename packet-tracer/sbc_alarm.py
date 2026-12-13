# SBC-Home alarm controller (Cisco Packet Tracer, SBC > Programming > Empty - Python3)
# D0 Motion Detector, D1 Siren, D3 Camera. Sends JSON alerts to the FastAPI backend.
from gpio import *
from time import *
from realhttp import *

SERVER_URL = "http://127.0.0.1:5000/alert"
MOTION_PIN = 0
SIREN_PIN = 1
ARM_PIN = 2
CAMERA_PIN = 3

http = RealHTTPClient()
eventCount = 0
alarmLatched = False

def onHTTPDone(status, data, replyHeader):
    print("Server reply status=" + str(status) + " body=" + str(data))

def sendAlert(eventId):
    data = {"event_id": eventId, "source": "SBC-Home 192.168.10.10",
            "zone": "Living Room", "type": "motion", "sbc_time": str(uptime())}
    print("ALERT " + eventId + " -> POST " + SERVER_URL)
    http.postWithHeader(SERVER_URL, data, {"Content-Type": "application/json"})

def readMotion():
    # Home devices use customRead; components use digitalRead
    raw = ""
    try:
        raw = str(customRead(MOTION_PIN)).strip()
    except Exception:
        raw = ""
    on = raw not in ("", "0", "0.0", "None", "false", "False")
    return on or (digitalRead(MOTION_PIN) != LOW), raw

def setDevice(pin, on):
    try:
        customWrite(pin, "1" if on else "0")
    except Exception:
        pass
    digitalWrite(pin, HIGH if on else LOW)

def main():
    global eventCount, alarmLatched
    pinMode(MOTION_PIN, IN)
    pinMode(SIREN_PIN, OUT)
    pinMode(CAMERA_PIN, OUT)
    http.onDone(onHTTPDone)
    lastRaw = None
    print("SBC alarm controller started - System ARMED")
    while True:
        motion, raw = readMotion()
        if raw != lastRaw:
            print("Motion sensor value: " + raw)
            lastRaw = raw
        if motion and not alarmLatched:
            alarmLatched = True
            eventCount += 1
            sendAlert("EVT-" + str(eventCount))
        setDevice(SIREN_PIN, alarmLatched)
        setDevice(CAMERA_PIN, alarmLatched)
        sleep(0.5)

if __name__ == "__main__":
    main()
