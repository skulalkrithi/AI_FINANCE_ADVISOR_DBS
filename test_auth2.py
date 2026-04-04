import urllib.request
import urllib.error
import re

req = urllib.request.Request('http://localhost:8000/api/auth/login', b'{}', {'Content-Type': 'application/json'})
try:
    res = urllib.request.urlopen(req)
    print("Success")
except urllib.error.HTTPError as e:
    content = e.read().decode('utf-8')
    title_match = re.search(r'<title>(.*)</title>', content)
    if title_match:
        print(f"Exception Title: {title_match.group(1)}")
    else:
        print("No title found. First 500 chars:")
        print(content[:500])
