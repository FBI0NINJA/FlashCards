# بطاقات — FlashCards

A small flash card reviewer for Android. Paste a deck, review it card by card, and keep the ones you
have not learned in the round until you know them all.

**إنشاء أحمد سيد**

![Review screen](screenshots/screenshot-study.png)

## What it does

- **Paste a deck** — one card per line, `question = answer`. A `|` works too.
- **Tap the card** to turn it over and see the answer.
- **أعرفها / أعيدها** — a card you do not know goes to the back of the round, so it comes back later in
  the same session instead of being lost.
- **Shuffle** if you want a random order.
- **Progress** — the counter and the bar show where you are in the round, and the end screen shows how
  many cards you mastered.
- Arabic and English, right to left layout, and your deck is remembered between launches.
- **No permissions and no internet.** The deck never leaves the phone.

![Deck screen](screenshots/screenshot-setup.png)

## Install

1. Download `FlashCards.apk` from the [latest release](https://github.com/FBI0NINJA/FlashCards/releases/latest).
2. Open it on the phone and allow installing from this source when Android asks.
3. Android 7.0 (API 24) or newer.

## Build

The APK is built by GitHub Actions: run the **build** workflow and it publishes a release with the APK
attached. Locally you need JDK 17, Gradle 8.7 and the Android SDK:

```
gradle assembleDebug
```

The interface is in `app/src/main/assets` and the card logic is in `app.js` with no dependencies.

## Tests

`tests/test.html` runs the deck checks in a browser: parsing (both separators, blank lines, an empty
answer, `=` inside an answer), shuffling, advancing through the round, the "again" card returning to the
back of the queue, and finishing the deck.

```
google-chrome --headless=new --dump-dom tests/test.html
```

## What was tested

- 22 deck checks pass in Chrome.
- The interface was rendered in Chrome at phone width and the screenshots above come from that run.
- The APK was built by GitHub Actions and the file was checked after download, but **it was not installed
  or run on a physical Android phone**. The back gesture and the launcher icon on a real device are untested.

## Licence

MIT, see [LICENSE](LICENSE).

---

## بالعربية

**بطاقات** تطبيق أندرويد بسيط للمراجعة بالبطاقات: الصق البطاقات في سطر لكل بطاقة بالشكل «سؤال = جواب»،
ثم راجعها واحدة واحدة. البطاقة التي لا تعرفها تعود إلى آخر الدور حتى تثبتها، مع عدّاد وتقدم وشاشة
نتيجة في النهاية. يعمل بدون إنترنت ولا يطلب أي صلاحيات.

**إنشاء أحمد سيد**
