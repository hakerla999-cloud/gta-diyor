# Google Play

Игра в Google Play ещё не опубликована. Всё нужное подготовлено, дальше решения и оплата за владельцем.

## Сначала важное

- **Название.** GTA и Grand Theft Auto принадлежат Take-Two и Rockstar Games. С этим названием Google почти наверняка отклонит игру или удалит её по жалобе. Для магазина лучше взять своё имя, например «Diyor City». Поменять: `app_name` в `apps/android/app/src/main/res/values/strings.xml`.
- **Аккаунт разработчика** платный: 25 долларов один раз, с проверкой личности. Если тебе нет 18 лет, аккаунт оформляет взрослый.
- **Закрытый тест.** Для новых личных аккаунтов Google требует минимум 12 тестировщиков, которые участвуют 14 дней подряд. Только потом откроется публикация для всех: https://support.google.com/googleplay/android-developer/answer/14151465
- **Версия Android.** С 31 августа 2026 года новые игры должны быть рассчитаны на Android 16 (API 36). В проекте это уже стоит.

## Шаги

1. Собери файл AAB: GitHub → Actions → Programs → Run workflow. В результатах будет `GTA-DIYOR-GooglePlay.aab`. Или Android Studio → Build → Generate Signed App Bundle.
2. Для подписи добавь в GitHub секреты `KEYSTORE_BASE64` (файл ключа в base64), `KEYSTORE_PASSWORD`, `KEY_ALIAS`.
3. Открой https://play.google.com/console → Создать приложение → Игра → Бесплатно.
4. Заполни страницу: тексты ниже, значок `public/icon-512.png`, картинки из папки `art/store`.
5. Политика конфиденциальности: `адрес-игры/privacy.html`.
6. Загрузи AAB в «Закрытое тестирование», пригласи тестировщиков.
7. Через 14 дней подай заявку на публикацию.

## Ответы для анкет

- **Категория:** Гонки или Симуляторы.
- **Реклама:** нет. **Покупки за настоящие деньги:** нет.
- **Возраст:** насилия, крови, азартных игр, наркотиков нет. Есть общение игроков в чате: отметь это. Жалобы, отключение чата и блокировка есть.
- **Данные:** имя игрока, почта по желанию, сообщения чата, игровой прогресс. Передаются по шифрованному соединению. Удалить аккаунт можно в игре: Настройки → Сеть → Удалить аккаунт.
- **Местоположение, камера, микрофон, контакты:** не используются.

## Тексты

**Русский**

Название: `Diyor City: машины и друзья`

Коротко: `Открытый 3D-город: машины с живым салоном, 20 профессий, свой дом и онлайн.`

Полно:

> Большой 3D-город ждёт. Садись за руль: приборы, зеркала, экран и камера заднего вида в машине работают по-настоящему. Паркуйся по камере и датчикам, участвуй в гонках, проходи сложные парковочные испытания. По городу можно ездить и на метро, и на автобусе.
>
> Выбери дело: таксист, курьер, водитель автобуса, дальнобойщик, пожарный, врач, дорожная служба, повар, строитель, репортёр и другие. Зарабатывай, открой счёт в банке, купи квартиру, дом или участок и построй всё сам: стены, крышу, мебель, шлагбаум.
>
> Играй с друзьями: компьютер и телефон в одном городе. Поезжай пассажиром, ходи в гости, придумывай задания для других.
>
> Есть и одиночная игра без интернета. Рекламы и платных покупок нет.

**O‘zbekcha**

Nomi: `Diyor City: mashina, do‘stlar`

Qisqa: `Ochiq 3D shahar: jonli salonli mashinalar, 20 kasb, o‘z uying va onlayn.`

To‘liq:

> Katta 3D shahar seni kutmoqda. Rulga o‘tir: asboblar, oynalar, ekran va orqa kamera haqiqiydek ishlaydi. Kamera va datchiklar bilan parkovka qil, poygalarda qatnash. Shaharda metro va avtobus ham bor.
>
> Kasb tanla: taksichi, kuryer, avtobus haydovchisi, yuk mashinasi haydovchisi, o‘t o‘chiruvchi, shifokor, oshpaz, quruvchi, muxbir va boshqalar. Pul ishla, bankda hisob och, kvartira, uy yoki yer ol va hammasini o‘zing qur.
>
> Do‘stlar bilan o‘yna: kompyuter va telefon bitta shaharda. Internetsiz yolg‘iz o‘yin ham bor. Reklama va pulli xaridlar yo‘q.

**English**

Title: `Diyor City: Cars & Friends`

Short: `Open 3D city: cars with living cabins, 20 jobs, your own home and online play.`

Full:

> A big 3D city is waiting. Get behind the wheel: gauges, mirrors, the touch screen and the rear camera all work. Park by camera and sensors, race, and beat tricky parking trials. The metro and city buses run too.
>
> Pick a job: taxi driver, courier, bus or truck driver, firefighter, medic, road service, cook, builder, reporter and more. Earn money, open a bank account, buy a flat, a house or a plot and build it yourself: walls, roof, furniture, a barrier.
>
> Play with friends: PC and phone share one city. Ride along, visit homes, make quests for others. Solo play works offline. No ads, no paid items.
