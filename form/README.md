# AI farm questionnaire

A form in Farsi and English that saves the customer's answers as one row in a Google Sheet.

    form page (GitHub Pages)  ->  Google Apps Script  ->  Google Sheet

## Connect the Google Sheet (once)

1. Create a new Google Sheet.
2. Open **Extensions > Apps Script**, delete what is there, paste all of `Code.gs`, and save.
3. Click **Deploy > New deployment** and choose the type **Web app**.
4. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy** and allow access.
5. Copy the Web app URL (it ends in `/exec`) into `config.js`.

If you change `Code.gs` later: **Deploy > Manage deployments > Edit > New version**. The URL stays the same.

## Change the questions

Edit `questions.md` (in the folder above this repository). Each question has two lines, English then Farsi:

    - **Users:** How many users?
      - **کاربران:** چند کاربر؟

Then run:

    python3 form/build.py

This makes both pages: `index.html` (the form) and `questions.html` (only the questions, in English, to read or print).

The form links to `AI-Infrastructure-Questions-EN.pdf`, which does not update by itself. After changing the questions, open `questions.html`, print it with "Save as PDF", and replace that file.

The sheet's columns use the English topics. A new topic gets a new column in the sheet. A renamed topic also counts as new. Old columns stay.
