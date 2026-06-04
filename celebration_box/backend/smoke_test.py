import json, urllib.request, urllib.error

BASE = 'http://127.0.0.1:8000'

def post(path, payload):
    url = BASE + path
    data = json.dumps(payload).encode()
    req = urllib.request.Request(url, data=data, headers={'Content-Type':'application/json'})
    try:
        resp = urllib.request.urlopen(req, timeout=10)
        return resp.read().decode(), resp.getcode()
    except urllib.error.HTTPError as e:
        return e.read().decode(), e.code
    except Exception as e:
        return str(e), None

# Register
reg_payload = {"email":"smoketest+user@example.com","password":"Secret123!","full_name":"Smoke Test"}
reg_body, reg_code = post('/api/auth/register', reg_payload)
print('REGISTER:', reg_code)
print(reg_body)

# Login
login_payload = {"email":"smoketest+user@example.com","password":"Secret123!"}
login_body, login_code = post('/api/auth/login-json', login_payload)
print('\nLOGIN:', login_code)
print(login_body)

# Try to parse token
try:
    token = json.loads(login_body).get('access_token')
except Exception:
    token = None

if token:
    req = urllib.request.Request(BASE + '/api/auth/coupons', headers={'Authorization': f'Bearer {token}'})
    try:
        resp = urllib.request.urlopen(req, timeout=10)
        print('\nCOUPONS:', resp.getcode())
        print(resp.read().decode())
    except urllib.error.HTTPError as e:
        print('\nCOUPONS HTTP ERROR:', e.code)
        print(e.read().decode())
    except Exception as e:
        print('\nCOUPONS ERROR:', e)
else:
    print('\nNo token obtained; skipping coupons list')
