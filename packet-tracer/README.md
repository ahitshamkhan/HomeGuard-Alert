# HomeGuard Alert - Cisco Packet Tracer

## Files

- `HomeGuard_Alert.pkt` - the full network and smart home (open with **Cisco Packet Tracer 9**)
- `sbc_alarm.py` - the Python script that runs on the SBC

## Devices

| Device | Role |
|---|---|
| R-Home (1841 + WIC-2T) | Home router, router-on-a-stick for VLAN 10 / VLAN 20, serial WAN, OSPF area 0 |
| R-Monitor (1841 + WIC-2T) | Monitoring site router, serial WAN, OSPF area 0 |
| Home-SW1 (2960) | VTP **server**, domain `SmartHome`, 802.1Q trunk to R-Home |
| Home-SW2 (2960) | VTP **client**, domain `SmartHome` |
| Mon-SW (2960) | Monitoring LAN switch |
| SBC-Home | Single Board Computer running `sbc_alarm.py` |
| Motion Detector (D0) | Detects movement |
| Siren (D1) | Turns on when an intrusion is detected |
| ARM button (D2) | Arms / disarms the system |
| Camera (D3) | Turns on when an intrusion is detected |
| Test-PC, User-PC2 | User devices in VLAN 20 |
| Server-PT | Server in the monitoring LAN |
| Monitor-PC | Monitoring PC |

## How to run the SBC script

1. Start the backend first: it must be running on port **5000** (see `../backend/README.md`).
2. Open `HomeGuard_Alert.pkt` in Cisco Packet Tracer 9.
3. Click **SBC-Home** -> **Programming** tab -> create a new project from **Empty - Python3**.
4. Paste the contents of `sbc_alarm.py` into `main.py` and press **Run**.
5. **Alt + click** the ARM button (D2) to arm the system.
6. **Alt + move** the mouse over the Motion Detector (D0).
7. The siren and camera turn on, and the SBC sends an HTTP POST to the backend. The dashboard shows **INTRUSION DETECTED**.
