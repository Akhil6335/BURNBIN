import urllib.request
import json
import time

def test_api():
    print("Creating message (1 read)...")
    req = urllib.request.Request("http://localhost:3000/api/message", 
        data=json.dumps({"ciphertext":"test", "iv":"test", "timer":"burn"}).encode('utf-8'),
        headers={"Content-Type":"application/json"}
    )
    with urllib.request.urlopen(req) as response:
        res = json.loads(response.read().decode())
        msg_id = res['id']
        print(f"Created: {msg_id}")

    print("Fetching message first time...")
    req2 = urllib.request.Request(f"http://localhost:3000/api/message?id={msg_id}")
    with urllib.request.urlopen(req2) as response:
        res2 = json.loads(response.read().decode())
        print(f"Read 1: success, isOneTimeRead={res2.get('isOneTimeRead')}")
        
    print("Fetching message second time...")
    try:
        req3 = urllib.request.Request(f"http://localhost:3000/api/message?id={msg_id}")
        with urllib.request.urlopen(req3) as response:
            res3 = json.loads(response.read().decode())
            print("Read 2: SUCCESS?! BUG FLAGGED")
    except Exception as e:
        print(f"Read 2: FAILED expectedly ({e})")

test_api()
