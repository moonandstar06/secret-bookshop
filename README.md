# The Secret Bookshop

A private book club app. `index.html` is the app, `Code.gs` is the Google Apps Script that saves to a Google Sheet.

Setup
1. Go to script.google.com, make a new project, and replace everything in it with `Code.gs`. Save.
2. Choose `setup` in the toolbar and click Run. Allow access. The log shows your club code and a link to your Sheet.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the link that ends in `/exec`.
4. Put that link in `SHOP_URL` in `index.html` (and `src/app.js`).
5. Join first. The first person in becomes the shopkeeper, the only one who sees real names.



Forgotten PIN: in the Sheet, open Members and clear that person's `pinHash` cell. The next PIN they type becomes their new one.

To change the app, edit `src/` and run `python3 build.py`.
