# justaxiom

Source code for the Just Axiom website.

- `public/` holds the website. Only this folder is uploaded to Hostinger.
- Every push to `main` runs `.github/workflows/deploy.yml`, which uploads it over encrypted FTP.
- Files deleted from `public/` are not deleted from Hostinger automatically.

The upload needs three repository secrets: `HOSTINGER_FTP_SERVER`, `HOSTINGER_FTP_USERNAME` and `HOSTINGER_FTP_PASSWORD`. Use an FTP account whose directory is the site's `public_html`. This repository is public, so never commit passwords.
