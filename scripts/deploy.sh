#!/usr/bin/env bash
# Uploads public/ to the folder the FTP account opens in.
# Existing files on the server that are not in public/ are left alone.
# The connection must be encrypted and the server certificate must be valid;
# otherwise nothing is sent, including the password.
set -euo pipefail

for name in FTP_SERVER FTP_USERNAME LFTP_PASSWORD; do
  if [[ -z "${!name:-}" ]]; then
    echo "::error::$name is empty. Add the HOSTINGER_FTP_* repository secrets."
    exit 1
  fi
done

# The server may be pasted as ftp://host or host/.
server="${FTP_SERVER#ftp://}"
server="${server%/}"
if [[ ! "$server" =~ ^[A-Za-z0-9.-]+$ || ! "$FTP_USERNAME" =~ ^[A-Za-z0-9._@-]+$ ]]; then
  echo "::error::The FTP server or username contains unexpected characters."
  exit 1
fi
if [[ ! -f public/index.html && ! -f public/index.php ]]; then
  echo "::error::public/ has no index page, so nothing was uploaded."
  exit 1
fi

# Hostinger's certificate covers *.hstgr.io, not customer domains. Connect to the
# same server under a hstgr.io name so the certificate is still fully checked.
if [[ -n "${FTP_CERT_NAME:-}" ]]; then
  ip="$(getent ahostsv4 "$server" | awk 'NR == 1 { print $1 }' || true)"
  if [[ -z "$ip" ]]; then
    echo "::error::The FTP server name could not be found."
    exit 1
  fi
  echo "$ip $FTP_CERT_NAME" | sudo tee -a /etc/hosts >/dev/null
  server="$FTP_CERT_NAME"
fi

export LFTP_PASSWORD
if ! lftp --norc -c "
  set cmd:fail-exit true
  set ftp:ssl-force true
  set ftp:ssl-protect-data true
  set ssl:verify-certificate true
  set net:timeout 30
  set net:max-retries 3
  open --env-password --user $FTP_USERNAME -p ${FTP_PORT:-21} ftp://$server
  mirror --reverse --no-perms --verbose=1 public/ ./
"; then
  echo "::error::Upload failed. The certificate details below help if it was a certificate problem."
  timeout 20 openssl s_client -connect "$server:${FTP_PORT:-21}" -starttls ftp </dev/null 2>/dev/null |
    openssl x509 -noout -subject -issuer -enddate -ext subjectAltName || true
  exit 1
fi
echo "Upload finished."
