# برنامج حساب الجفر (Jafr Calculator)

A mobile-friendly Arabic web app for abjad (حساب الجمل) calculations: name partnership, horoscopes, calendar conversion, name values and lucky/unlucky days. It is a JavaScript port of a Python console program. It has no dependencies and no build step, and it works offline once the files are on the device (the Amiri font loads from Google Fonts when online and falls back to a system font).

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell (right-to-left, Arabic) |
| `style.css` | Layout and light/dark theme |
| `main.js` | All logic and screens |

## Run it

Put the three files in one folder and open `index.html` in a browser. To use it on a phone, upload the folder to any static host (GitHub Pages, Netlify, etc.), open the link in Chrome and choose **Add to Home screen**.

## Tools

| Tool | What it does |
|---|---|
| حساب الشراكة | Partnership result for 2 or more names (one name per line) |
| الأبراج حسب الاسم | Sign from your name and your mother's name |
| الأبراج حسب تاريخ الميلاد | Western zodiac sign from a Gregorian birth date |
| برج السنة الشمسية | Year animal from the 12-year cycle |
| تحويل بين التقاويم | Converts between Gregorian, Jalali (Persian) and Hijri in any direction |
| تحويل الاسم إلى رقم | Abjad value of a name |
| حساب الأيام | Good / neutral / bad day from a weekday, a name and the mother's name |
| أيام ملفتة للنظر | Hijri day and weekday of a Gregorian date, with the day's rating |

Dates are typed as digits and the dots are added automatically, for example `8121977` becomes `8.12.1977`. Day and month do not need two digits: after a day starting with 4–9 or a month starting with 2–9 the dot comes at once, and otherwise type any separator (`.`, `/`, space) to end a one-digit part, as in `1.5.2000`. Latin, Arabic-Indic and Persian digits all work.

## How it calculates

**Abjad values.** ا=1 … ي=10, then ك=20 … ص=90, ق=100 … ث=500 … غ=1000, in the order ا ب ج د ه و ز ح ط ي ك ل م ن س ع ف ص ق ر ش ت ث خ ذ ض ظ غ. Before counting, names are normalized: diacritics and spaces are removed, `أ إ آ ء ى` count as ا, `ة` as ه, `ئ` as ي, `ؤ` as و, and the Persian letters `پ چ گ ی ژ` map to ب ج ك ي ز. Any other character is rejected.

**Partnership.** `(sum of all name values + 7) mod 9`, where 0 counts as 9. The result 1–9 is shown with its saying.

**Name horoscope.** `(value of name + value of mother's name) mod 12` gives the sign number: 1 is الحمل, 2 الثور, 3 الجوزاء … 12 حوت, and a remainder of 0 counts as 12. For example عاتكه (496) + نيره (265) = 761, remainder 5, which is الأسد.

**Birth horoscope.** The standard Western date ranges (الحمل starts 21 March, and so on).

**Year zodiac.** `year mod 12` indexes القرد, الديك, الكلب … الخروف. Dates before 21 March use the previous year.

**Day check.** `(name + mother's name + weekday) mod 3`: 0 is a bad day, 1 is a good day, 2 means wait and review. The weekday is counted as its Arabic word, with the week starting on Saturday.

**Notable days.** The Hijri day number decides the rating:

- Good days (مبارك): 1, 4, 7, 10, 12, 14
- Bad days (غير جيد): 3, 5, 13, 16, 21, 24, 25
- Disliked days (غير محبب): 29, 30
- Any other day is a normal day, so you can add the two names to rate it by weekday.

## Hijri dates

Hijri dates come from the browser's Umm al-Qura calendar. Moon-sighting dates in some countries are one day earlier, so the app subtracts a correction. The default is 1 day. Change it (0, 1 or 2) in the setting at the bottom of the main menu. The choice is saved in the browser. If a Hijri date is off by a day for your country, change this setting first. Sighting-based dates can differ from month to month, so a fixed correction is only an approximation.

## Not included

Option 5 of the original Python program (توافق الايام) was still "coming soon" there, so it is not in the web app.

## Browser support

Any current Chrome, Edge, Safari or Firefox. The Jalali and Hijri conversions use the browser's built-in `Intl` support for the `persian` and `islamic-umalqura` calendars, so very old browsers may not work.
