import urllib.request
import json
import time

def test_time_expiry():
    print("Creating message (1s expiry)...")
    req = urllib.request.Request("http://localhost:3000/api/message", 
        data=json.dumps({"ciphertext":"test", "iv":"test", "timer":"0h 0m 2s"}).encode('utf-8'),
        headers={"Content-Type":"application/json"}
    )
    with urllib.request.urlopen(req) as response:
        res = json.loads(response.read().decode())
        msg_id = res['id']
        print(f"Created: {msg_id}")

    print("Fetching message first time (should succeed)...")
    req2 = urllib.request.Request(f"http://localhost:3000/api/message?id={msg_id}")
    with urllib.request.urlopen(req2) as response:
        res2 = json.loads(response.read().decode())
        print(f"Read 1: success")
        
    print("Waiting 3 seconds...")
    time.sleep(3)
    
    print("Fetching message second time (should fail)...")
    try:
        req3 = urllib.request.Request(f"http://localhost:3000/api/message?id={msg_id}")
        with urllib.request.urlopen(req3) as response:
            res3 = json.loads(response.read().decode())
            print("Read 2: SUCCESS?! BUG FLAGGED")
    except Exception as e:
        print(f"Read 2: FAILED expectedly ({e})")

test_time_expiry()
