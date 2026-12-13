"""
Send one test alert to the backend, like the SBC would.
Uses only the Python standard library (urllib), so no install is needed.

Usage:  python send_test_event.py            (server on http://127.0.0.1:5000)
        python send_test_event.py http://192.168.1.5:5000
"""

import json
import sys
import urllib.request
from datetime import datetime

# Server address (can be changed from the command line)
SERVER = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5000"

# Same JSON fields that the SBC script sends
event = {
    "event_id": "PC-TEST-" + datetime.now().strftime("%H%M%S"),
    "source": "send_test_event.py",
    "zone": "Home",
    "type": "MOTION",
    "sbc_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    "test": "1",
}

request = urllib.request.Request(
    SERVER + "/alert",
    data=json.dumps(event).encode("utf-8"),
    headers={"Content-Type": "application/json"},
    method="POST",
)

with urllib.request.urlopen(request, timeout=5) as response:
    print("Status:", response.status)
    print("Reply :", response.read().decode("utf-8"))
