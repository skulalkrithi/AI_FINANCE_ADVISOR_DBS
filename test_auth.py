import urllib.request
import urllib.error

req = urllib.request.Request('http://localhost:8000/api/auth/login', b'{}', {'Content-Type': 'application/json'})
try:
    res = urllib.request.urlopen(req)
    print(res.read())
except urllib.error.HTTPError as e:
    print(f"Error code: {e.code}")
    print(e.read().decode('utf-8'))
