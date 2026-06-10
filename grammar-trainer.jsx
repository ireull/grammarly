import { useState, useEffect } from "react";

// ============================================================
// Grammar Recognition Trainer
// Узнавание, не построение: видишь предложение, отвечаешь
// на вопрос о смысле. Темы соответствуют грамматическому
// треку плана (недели 1-9).
// ============================================================

const INK = "#20242B";
const PAPER = "#F6F7F4";
const CARD = "#FFFFFF";
const PEN = "#2742D6"; // ballpoint blue, primary action
const RED = "#C03A2B"; // red pen, wrong
const GREEN = "#1F7A4D"; // green marker, right
const GRAPHITE = "#5A6170";
const LINE = "#D8DAD4";

const TOPICS = [
  { id: "pp", title: "Present Perfect vs Past Simple", week: "Недели 1-2" },
  { id: "pastperf", title: "Past Perfect", week: "Неделя 3" },
  { id: "passive", title: "Passive", week: "Недели 4-5" },
  { id: "cond", title: "Conditionals", week: "Недели 6-7" },
  { id: "reduced", title: "Reduced relative clauses", week: "Неделя 8" },
  { id: "modal", title: "Modal perfects", week: "Неделя 9" },
];

// В данных правильный ответ всегда options[0].
// Порядок вариантов перемешивается при показе.
const QUESTIONS = [
  // ---------- Present Perfect vs Past Simple ----------
  {
    id: "pp1", topic: "pp",
    sentence: "Anthropic has released a new model.",
    q: "Что это сообщает о ситуации сейчас?",
    options: [
      "Релиз актуален: модель доступна сейчас",
      "Релиз был в конкретный названный момент прошлого",
      "Релиз только планируется",
    ],
    expl: "Present Perfect (has released) связывает прошлое действие с настоящим: важен текущий результат. Конкретный момент в прошлом потребовал бы Past Simple: released the model in March.",
  },
  {
    id: "pp2", topic: "pp",
    sentence: "The company raised $50M in 2024.",
    q: "Можно ли здесь заменить raised на has raised?",
    options: [
      "Нет: in 2024 это закрытый период, нужен Past Simple",
      "Да, смысл не изменится",
      "Да, но только в британском английском",
    ],
    expl: "Указание конкретного законченного времени (in 2024, last year, yesterday) блокирует Present Perfect. has raised работает без отметки времени или с открытым периодом: this year.",
  },
  {
    id: "pp3", topic: "pp",
    sentence: "I've worked with this client for three years.",
    q: "Работа с клиентом продолжается?",
    options: [
      "Да, период тянется до сих пор",
      "Нет, сотрудничество закончено",
      "Из предложения это не понять",
    ],
    expl: "Present Perfect + for/since означает период, который дотянулся до настоящего момента. Законченные три года в прошлом звучали бы как I worked with this client for three years.",
  },
  {
    id: "pp4", topic: "pp",
    sentence: "She has been to three AI conferences this year.",
    q: "Почему здесь has been, а не was?",
    options: [
      "Период this year еще не закончился, счет открыт",
      "Конференции были очень важными",
      "После been всегда ставится has",
    ],
    expl: "Открытый период (this year, this week, today) тянет Present Perfect: счет еще может вырасти. Закрытый период (last year) переключил бы на was или went.",
  },
  {
    id: "pp5", topic: "pp",
    sentence: "Did you watch the keynote? / Have you watched the keynote?",
    q: "Какой вопрос звучит как про конкретное прошедшее событие, например вчерашнюю трансляцию?",
    options: [
      "Did you watch",
      "Have you watched",
      "Оба звучат одинаково",
    ],
    expl: "Did отсылает к конкретному моменту в прошлом: вчера, во время эфира. Have you watched спрашивает про опыт к текущему моменту: запись актуальна, посмотреть не поздно.",
  },
  {
    id: "pp6", topic: "pp",
    sentence: "We've lost two key clients.",
    q: "На чем акцент говорящего?",
    options: [
      "На текущем результате: клиентов сейчас меньше",
      "На конкретной дате потери",
      "На том, что потери точно продолжатся",
    ],
    expl: "Present Perfect подает событие через его след в настоящем: вот текущее положение дел. Когда именно ушли клиенты, говорящему неважно.",
  },
  {
    id: "pp7", topic: "pp",
    sentence: "Revenue grew 40% last quarter.",
    q: "Что сигнализирует слово last quarter?",
    options: [
      "Закрытый период: подходит только Past Simple",
      "Открытый период: можно Present Perfect",
      "Время здесь вообще не играет роли",
    ],
    expl: "last + период = закрытое окно в прошлом, твердый маркер Past Simple. Сравни: Revenue has grown 40% this quarter, квартал еще идет.",
  },
  {
    id: "pp8", topic: "pp",
    sentence: "I've trained legs twice this week.",
    q: "Неделя уже закончилась?",
    options: [
      "Нет, неделя идет, счет тренировок открыт",
      "Да, неделя позади",
      "Понять нельзя",
    ],
    expl: "Present Perfect + this week означает незакрытый период: третья тренировка ног еще возможна. Про прошлую неделю было бы I trained legs twice last week.",
  },

  // ---------- Past Perfect ----------
  {
    id: "pastperf1", topic: "pastperf",
    sentence: "By the time the competitor launched, we had captured 60% of the market.",
    q: "Что произошло раньше?",
    options: [
      "Захват 60% рынка",
      "Запуск конкурента",
      "Оба события одновременно",
    ],
    expl: "Past Perfect (had captured) маркирует более раннее из двух прошедших событий. by the time + Past Simple задает точку, к которой все уже случилось.",
  },
  {
    id: "pastperf2", topic: "pastperf",
    sentence: "When I got to the gym, the class had started.",
    q: "Говорящий успел к началу занятия?",
    options: [
      "Нет, занятие началось до его прихода",
      "Да, пришел ровно к началу",
      "Занятие еще не началось",
    ],
    expl: "had started = раньше, чем got. Сравни: When I got to the gym, the class started. Там занятие началось в момент прихода, то есть успел.",
  },
  {
    id: "pastperf3", topic: "pastperf",
    sentence: "She realized she had sent the report to the wrong client.",
    q: "Когда был отправлен отчет относительно момента осознания?",
    options: [
      "Раньше: сначала отправила, потом поняла",
      "Позже: сначала поняла, потом отправила",
      "В тот же самый момент",
    ],
    expl: "Past Perfect после глаголов realized, knew, remembered почти всегда означает: описываемое случилось до этого момента.",
  },
  {
    id: "pastperf4", topic: "pastperf",
    sentence: "They didn't buy because they had already chosen a competitor.",
    q: "Когда был выбран конкурент?",
    options: [
      "До момента отказа от покупки",
      "После отказа от покупки",
      "Из предложения не понять",
    ],
    expl: "had already chosen фиксирует: выбор состоялся раньше отказа. already внутри Past Perfect усиливает значение завершенности к тому моменту.",
  },
  {
    id: "pastperf5", topic: "pastperf",
    sentence: "He felt confident because he had prepared thoroughly.",
    q: "Что сообщает форма had prepared?",
    options: [
      "Подготовка завершилась до момента, когда он почувствовал уверенность",
      "Он готовился прямо в тот момент",
      "Он только собирался готовиться",
    ],
    expl: "Уверенность в прошлом (felt) объясняется еще более ранним действием (had prepared). Типовой паттерн причины в рассказах и кейсах.",
  },
  {
    id: "pastperf6", topic: "pastperf",
    sentence: "The meeting ended and everyone left.",
    q: "Нужен ли здесь Past Perfect (had ended)?",
    options: [
      "Нет: события идут в естественном порядке, хватает Past Simple",
      "Да, без had ended предложение неверно",
      "Да, но только в формальной речи",
    ],
    expl: "Past Perfect нужен, когда порядок событий нарушен или неочевиден. Если рассказ идет по хронологии, цепочка Past Simple это норма.",
  },
  {
    id: "pastperf7", topic: "pastperf",
    sentence: "After the round had closed, they hired five engineers.",
    q: "Что случилось первым?",
    options: [
      "Закрытие раунда",
      "Найм инженеров",
      "Понять нельзя",
    ],
    expl: "had closed = раньше. Заметь: союз after и так задает порядок, поэтому After the round closed тоже корректно. Past Perfect тут дублирует ясность.",
  },
  {
    id: "pastperf8", topic: "pastperf",
    sentence: "By 2023, the startup had pivoted twice.",
    q: "Сколько пивотов было к 2023 году?",
    options: [
      "Два, и оба до 2023",
      "Два, и оба после 2023",
      "Один до 2023, один после",
    ],
    expl: "by + дата + Past Perfect = к этой точке все уже произошло. Конструкция by [год] had [done] очень частая в бизнес-историях.",
  },

  // ---------- Passive ----------
  {
    id: "passive1", topic: "passive",
    sentence: "The model is being trained on new data.",
    q: "Что происходит с моделью?",
    options: [
      "Ее обучают прямо сейчас, процесс идет",
      "Обучение уже завершено",
      "Она сама кого-то обучает",
    ],
    expl: "is being + V3 = пассив в Present Continuous: процесс над объектом идет в данный момент. Завершенность звучала бы как has been trained.",
  },
  {
    id: "passive2", topic: "passive",
    sentence: "The feature was rolled out last week.",
    q: "Кто выкатил фичу?",
    options: [
      "Исполнитель не назван, для пассива это нормально",
      "Фича выкатилась сама",
      "Пользователи",
    ],
    expl: "Пассив используют, когда исполнитель неизвестен или неважен. Если нужно его назвать, добавляют by: was rolled out by the platform team.",
  },
  {
    id: "passive3", topic: "passive",
    sentence: "Caffeine has been shown to improve performance.",
    q: "Что значит has been shown?",
    options: [
      "Исследования это продемонстрировали, результат признан",
      "Кофеин что-то показал",
      "Это покажут в будущем",
    ],
    expl: "X has been shown to это формула научного языка: доказано исследованиями. Сам кофеин ничего не делает, он объект изучения.",
  },
  {
    id: "passive4", topic: "passive",
    sentence: "The decision will be made by the board next week.",
    q: "Кто примет решение?",
    options: [
      "Совет директоров",
      "Никто, решение уже принято",
      "Сам говорящий",
    ],
    expl: "will be made = пассив будущего времени. Исполнитель назван через by the board. Объект (решение) стоит на месте подлежащего, это и сбивает.",
  },
  {
    id: "passive5", topic: "passive",
    sentence: "Mistakes were made.",
    q: "Почему выбрана такая формулировка?",
    options: [
      "Пассив прячет виновного: кто ошибся, не сказано",
      "Ошибки совершили себя сами",
      "Это форма будущего времени",
    ],
    expl: "Классика уклончивого корпоративного языка: пассив без by убирает агента из кадра. Полезно распознавать в отчетах и пресс-релизах.",
  },
  {
    id: "passive6", topic: "passive",
    sentence: "Participants were given a placebo.",
    q: "Кто получил плацебо?",
    options: [
      "Участники: им его дали",
      "Участники раздавали плацебо другим",
      "Исследователи приняли плацебо",
    ],
    expl: "Пассив от give: подлежащее (participants) это получатель действия. Активный вариант: Researchers gave participants a placebo.",
  },
  {
    id: "passive7", topic: "passive",
    sentence: "New hires are evaluated after 90 days.",
    q: "Что делают новые сотрудники в этом предложении?",
    options: [
      "Ничего: их оценивают, они объект",
      "Они оценивают компанию",
      "Они увольняются через 90 дней",
    ],
    expl: "are evaluated = регулярный пассив в Present Simple: стандартная процедура над объектом. Кто оценивает, опущено как очевидное.",
  },
  {
    id: "passive8", topic: "passive",
    sentence: "The dataset had been cleaned before training started.",
    q: "В каком порядке шли события?",
    options: [
      "Сначала чистка данных, потом обучение",
      "Сначала обучение, потом чистка",
      "Одновременно",
    ],
    expl: "had been cleaned = Past Perfect Passive: действие над объектом, завершенное до другого прошлого события. Два слоя сразу: пассив плюс предшествование.",
  },

  // ---------- Conditionals ----------
  {
    id: "cond1", topic: "cond",
    sentence: "If we had launched earlier, we would have captured the market.",
    q: "Они запустились раньше?",
    options: [
      "Нет: это сожаление о несбывшемся",
      "Да, и захватили рынок",
      "Запуск еще впереди",
    ],
    expl: "Третий conditional (if + had done, would have done) всегда про нереальное прошлое: не запустились и не захватили. Форма утвердительная, смысл отрицательный, это главная ловушка.",
  },
  {
    id: "cond2", topic: "cond",
    sentence: "If I were the CEO, I would kill this project.",
    q: "Говорящий действительно CEO?",
    options: [
      "Нет: were сигналит воображаемую ситуацию",
      "Да, он CEO",
      "Он был CEO раньше",
    ],
    expl: "Второй conditional (if + were/Past, would do) про нереальное настоящее. If I were you, If I had more time: все это фантазия, не факт.",
  },
  {
    id: "cond3", topic: "cond",
    sentence: "If you finish the report today, we'll send it tomorrow.",
    q: "Насколько реален этот сценарий для говорящего?",
    options: [
      "Вполне реален: обычное условие на будущее",
      "Невозможен, чистая фантазия",
      "Он уже случился",
    ],
    expl: "Первый conditional (if + Present, will do) это реальный план с условием. Не путать с if + Past, который уводит в гипотетику.",
  },
  {
    id: "cond4", topic: "cond",
    sentence: "If he had slept more, he wouldn't be so tired now.",
    q: "Он выспался?",
    options: [
      "Нет, и сейчас он уставший",
      "Да, и сейчас он бодр",
      "Неизвестно",
    ],
    expl: "Смешанный conditional: условие в прошлом (had slept: на деле не спал), следствие в настоящем (wouldn't be: а на деле уставший). Обе части переворачиваются при чтении.",
  },
  {
    id: "cond5", topic: "cond",
    sentence: "Investors would have left if the metrics had dropped.",
    q: "Что произошло на самом деле?",
    options: [
      "Метрики не упали, инвесторы не ушли",
      "Метрики упали, инвесторы ушли",
      "Инвесторы ушли без причины",
    ],
    expl: "Третий conditional: оба события не случились. would have left и had dropped описывают альтернативную, несостоявшуюся ветку реальности.",
  },
  {
    id: "cond6", topic: "cond",
    sentence: "Unless we raise prices, margins will shrink.",
    q: "Что будет, если цены не поднять?",
    options: [
      "Маржа сожмется",
      "Маржа вырастет",
      "Ничего не изменится",
    ],
    expl: "unless = if not: если не поднимем. Перечитай предложение с этой заменой, и логика встанет на место. unless часто читают наоборот.",
  },
  {
    id: "cond7", topic: "cond",
    sentence: "I wouldn't have signed that contract.",
    q: "Говорящий подписывал этот контракт?",
    options: [
      "Нет: он рассуждает, как поступил бы на чужом месте",
      "Да, и теперь жалеет",
      "Подпишет завтра",
    ],
    expl: "would have + V3 без if означает скрытое условие: if I had been in that situation. Говорящий комментирует чужое прошлое решение.",
  },
  {
    id: "cond8", topic: "cond",
    sentence: "If the model overfits, accuracy on new data drops.",
    q: "О чем это предложение?",
    options: [
      "Общая закономерность: так происходит каждый раз",
      "Прогноз на один конкретный случай",
      "Сожаление о прошлом",
    ],
    expl: "Zero conditional (if + Present, Present) описывает закон: всегда когда A, происходит B. Не прогноз и не гипотеза.",
  },

  // ---------- Reduced relative clauses ----------
  {
    id: "reduced1", topic: "reduced",
    sentence: "The model trained on synthetic data outperformed the baseline.",
    q: "Какой глагол здесь главный?",
    options: [
      "outperformed",
      "trained",
      "оба главные",
    ],
    expl: "trained тут не сказуемое, а сокращенное определение: the model that was trained on. Главное действие предложения: outperformed. Это сокращение и создает эффект тяжелого предложения.",
  },
  {
    id: "reduced2", topic: "reduced",
    sentence: "Companies using AI report higher margins.",
    q: "Кто здесь report?",
    options: [
      "Компании, которые используют AI",
      "AI отчитывается перед компаниями",
      "Маржа отчитывается сама",
    ],
    expl: "using AI = which use AI: активное сокращение через -ing. Скелет предложения: Companies report margins.",
  },
  {
    id: "reduced3", topic: "reduced",
    sentence: "The candidates interviewed last week accepted our offers.",
    q: "Кандидаты сами проводили интервью?",
    options: [
      "Нет, это их интервьюировали",
      "Да, они были интервьюерами",
      "Из предложения не ясно",
    ],
    expl: "interviewed = who were interviewed: пассивное сокращение через V3. Подсказка: после candidates interviewed идет не объект, а обстоятельство времени, значит это не активный глагол.",
  },
  {
    id: "reduced4", topic: "reduced",
    sentence: "Anyone wanting access should email the admin.",
    q: "Как развернуть wanting access?",
    options: [
      "anyone who wants access",
      "anyone who is wanted",
      "anyone will want access",
    ],
    expl: "-ing сокращение всегда активное: тот, кто сам хочет. Пассивное идет через V3: anyone invited to the beta = тот, кого пригласили.",
  },
  {
    id: "reduced5", topic: "reduced",
    sentence: "The results published in the paper contradict earlier findings.",
    q: "Что делают results?",
    options: [
      "contradict: противоречат ранним данным",
      "publish: публикуют статью",
      "Ничего, они объект действия",
    ],
    expl: "published = which were published, это определение. Сказуемое: contradict. Формула чтения: существительное + V3 + хвост, настоящий глагол ищи дальше.",
  },
  {
    id: "reduced6", topic: "reduced",
    sentence: "Muscles worked to failure need more recovery.",
    q: "Какой глагол сказуемое?",
    options: [
      "need",
      "worked",
      "to failure",
    ],
    expl: "worked to failure = which are worked to failure: мышцы, которые нагрузили до отказа. Скелет: Muscles need recovery.",
  },
  {
    id: "reduced7", topic: "reduced",
    sentence: "The startup funded by Sequoia doubled its valuation.",
    q: "Что сделал стартап?",
    options: [
      "Удвоил свою оценку",
      "Профинансировал Sequoia",
      "Ничего не сделал",
    ],
    expl: "funded by Sequoia = which was funded by: слово by сразу выдает пассивное сокращение. Главный глагол: doubled.",
  },
  {
    id: "reduced8", topic: "reduced",
    sentence: "Data collected without consent can't be used.",
    q: "Как развернуть collected without consent?",
    options: [
      "data that was collected without consent",
      "data that collects consent",
      "data will collect consent",
    ],
    expl: "V3 после существительного = that was/were + V3. Дальше идет настоящее сказуемое: can't be used, кстати, тоже пассив.",
  },

  // ---------- Modal perfects ----------
  {
    id: "modal1", topic: "modal",
    sentence: "He must have been exhausted after the launch.",
    q: "Что выражает must have been?",
    options: [
      "Уверенную догадку о прошлом",
      "Обязанность устать",
      "Приказ",
    ],
    expl: "must have + V3 это не про долг, а про вывод: наверняка был вымотан. Ловушка в том, что must в настоящем (must finish) действительно про обязанность.",
  },
  {
    id: "modal2", topic: "modal",
    sentence: "We could have raised at a higher valuation.",
    q: "Они подняли раунд по более высокой оценке?",
    options: [
      "Нет: возможность была, но не использована",
      "Да, по более высокой",
      "Раунд еще впереди",
    ],
    expl: "could have + V3 = упущенная возможность: могли, но не сделали. Одна из самых частых конструкций в разборах решений.",
  },
  {
    id: "modal3", topic: "modal",
    sentence: "You should have tested the funnel first.",
    q: "Воронку протестировали до запуска?",
    options: [
      "Нет, и говорящий это критикует",
      "Да, все шло по плану",
      "Тест идет прямо сейчас",
    ],
    expl: "should have + V3 = упрек или сожаление: надо было, но не сделали. Зеркальная форма shouldn't have done: сделали зря.",
  },
  {
    id: "modal4", topic: "modal",
    sentence: "She can't have seen the email; otherwise she would have replied.",
    q: "Видела ли она письмо, по мнению говорящего?",
    options: [
      "Точно нет, он в этом уверен",
      "Точно да",
      "Он сильно сомневается",
    ],
    expl: "can't have + V3 = уверенный вывод, что этого НЕ было. Пара к must have: must have seen (точно видела) против can't have seen (точно не видела).",
  },
  {
    id: "modal5", topic: "modal",
    sentence: "The bug might have caused the churn spike.",
    q: "Насколько говорящий уверен в причине?",
    options: [
      "Не уверен: это одна из версий",
      "Полностью уверен",
      "Уверен, что баг ни при чем",
    ],
    expl: "might/may/could have + V3 = осторожная гипотеза о прошлом. Шкала: might/could have (версия) против must have и can't have (уверенный вывод).",
  },
  {
    id: "modal6", topic: "modal",
    sentence: "They needn't have hired a contractor.",
    q: "Подрядчика наняли?",
    options: [
      "Да, но это оказалось лишним",
      "Нет, обошлись без него",
      "Только собираются нанять",
    ],
    expl: "needn't have + V3 = сделали, хотя было не нужно. Контраст: didn't need to hire чаще значит, что и не нанимали. Тонкая, но частая пара.",
  },
  {
    id: "modal7", topic: "modal",
    sentence: "He must have skipped the warm-up; his form was off.",
    q: "Откуда говорящий знает про пропущенную разминку?",
    options: [
      "Ниоткуда: он делает вывод по косвенному признаку",
      "Видел своими глазами",
      "Тот сам ему сказал",
    ],
    expl: "must have + V3 маркирует дедукцию: техника развалилась, значит наверняка не размялся. Это умозаключение, не свидетельство.",
  },
  {
    id: "modal8", topic: "modal",
    sentence: "We should have automated this a year ago.",
    q: "Процесс автоматизировали год назад?",
    options: [
      "Нет: это сожаление об упущенном",
      "Да, ровно год назад",
      "Автоматизацию запретили",
    ],
    expl: "should have + V3 в первом лице = самокритика: жалеем, что не сделали. В ретроспективах встречается постоянно.",
  },
];

// Теория: оригинальные выжимки под узнавание. Полная проработка
// с упражнениями: соответствующие юниты Murphy.
const THEORY = {
  pp: {
    lead: "Решающий вопрос при чтении: окно времени закрыто или открыто. Past Simple: факт в закрытом прошлом, есть ответ на вопрос когда. Present Perfect: связь с настоящим, важен счет или результат к текущему моменту.",
    blocks: [
      { label: "Форма", text: "Past Simple: V2 или did (released, did you watch). Present Perfect: have/has + V3 (has released, have you watched)." },
      { label: "Маркеры Past Simple", text: "yesterday, last week/quarter/year, in 2024, two days ago, when I worked at X. Любая конкретная точка или закрытый период в прошлом." },
      { label: "Маркеры Present Perfect", text: "just, already, yet, ever, never, recently, so far, since 2022, for three years (если период тянется до сих пор), this week/month/year (период не закончен)." },
      { label: "Ловушка для русского", text: "В русском обе формы дают одно прошедшее время: выпустили. Категории нет, поэтому ухо ее пропускает. Тренируй один рефлекс: услышал have/has + V3, спроси себя, что это меняет в настоящем." },
    ],
    examples: [
      { en: "We've shipped three features this quarter.", ru: "Квартал идет, счет открыт: возможно, будет четвертая." },
      { en: "We shipped three features last quarter.", ru: "Квартал закрыт, это просто факт из прошлого." },
      { en: "She has worked here since 2022.", ru: "Работает до сих пор." },
    ],
    murphy: "Present perfect; Present perfect and past",
  },
  pastperf: {
    lead: "Past Perfect это прошлое до прошлого: из двух событий в прошлом он помечает более раннее. Услышал had + V3, ищи вторую точку и спрашивай: раньше чего?",
    blocks: [
      { label: "Форма", text: "had + V3 для всех лиц: had captured, had sent. Пассивный вариант: had been cleaned." },
      { label: "Маркеры", text: "by the time, by 2023, already, after, before, а также глаголы осознания в Past Simple: realized, found out, remembered. После них had + V3 почти всегда значит: это случилось раньше." },
      { label: "Когда его нет", text: "Если события рассказаны по хронологии, носители спокойно идут цепочкой Past Simple: The meeting ended and everyone left. Past Perfect появляется, когда порядок нарушен или его надо подчеркнуть." },
      { label: "Ловушка", text: "Не переводи had как просто было. Его работа: расставить два прошлых события по порядку. Нет второго события, нет и Past Perfect." },
    ],
    examples: [
      { en: "By the time the competitor launched, we had captured the segment.", ru: "Сначала захват, потом запуск конкурента." },
      { en: "She realized she had sent the wrong file.", ru: "Отправка случилась до осознания." },
    ],
    murphy: "Past perfect (I had done)",
  },
  passive: {
    lead: "В пассиве подлежащее не делает действие, а испытывает его. Кто сделал, либо неважно, либо неизвестно, либо намеренно скрыто. Формула узнавания: любая форма be + V3.",
    blocks: [
      { label: "Карта времен", text: "is trained: регулярно. is being trained: прямо сейчас. was trained: в прошлом. has been trained: результат к настоящему. had been trained: до другого прошлого события. will be trained: в будущем. can/must/should be trained: модальный пассив." },
      { label: "Кто исполнитель", text: "Если он назван, то через by: was acquired by Google. Нет by, исполнитель за кадром, и это нормальный английский, а не недосказанность." },
      { label: "Где он живет", text: "Научный, технический и корпоративный язык насыщен пассивом: has been shown to, was found to, is required, are evaluated. Уклончивые формулировки вроде mistakes were made тоже он." },
      { label: "Ловушка", text: "V3 после существительного без be может быть сокращенным определением (тема Reduced relative clauses), а не сказуемым. Сначала найди be, потом решай." },
    ],
    examples: [
      { en: "The model is being trained on new data.", ru: "Процесс идет сейчас, модель объект." },
      { en: "Participants were given a placebo.", ru: "Участники получатели: это им дали." },
    ],
    murphy: "Passive (is done / was done; be done / been done / being done)",
  },
  cond: {
    lead: "Conditionals это шкала реальности. Главный навык узнавания: по форме глаголов мгновенно понять, реальный сценарий или фантазия, и случилось это или нет.",
    blocks: [
      { label: "Четыре уровня", text: "Zero: if + Present, Present, закон процесса (if the model overfits, accuracy drops). First: if + Present, will, реальный план (if you finish today, we'll send it). Second: if + Past, would, нереальное настоящее (if I were the CEO). Third: if + had V3, would have V3, нереальное прошлое (if we had launched earlier)." },
      { label: "Mixed", text: "Условие в прошлом, следствие сейчас: If he had slept more, he wouldn't be so tired now. Не спал тогда, уставший сейчас." },
      { label: "Правило переворота", text: "Second и third читаются наоборот: форма утвердительная, факты противоположные. If we had launched значит: НЕ запустились. Услышал would have, переверни оба факта." },
      { label: "Маскировка", text: "unless = if not. would have без if несет скрытое условие: я бы на их месте. В отполированных докладах бывает инверсия: Had we launched earlier = If we had launched earlier." },
    ],
    examples: [
      { en: "If we had tested the funnel, we would have caught the bug.", ru: "Не тестировали и не поймали." },
      { en: "Unless we raise prices, margins will shrink.", ru: "Если не поднимем цены, маржа сожмется." },
    ],
    murphy: "If I do / If I did; If I knew; If I had known",
  },
  reduced: {
    lead: "Reduced relative clause это придаточное определение, из которого выбросили who/which/that и be. Главный генератор тяжелых предложений в техническом английском: глаголов как будто два, а сказуемое одно.",
    blocks: [
      { label: "Два типа", text: "V3 после существительного = пассивное сокращение: the model trained on X = the model that was trained on X. Форма -ing = активное: companies using AI = companies that use AI." },
      { label: "Алгоритм чтения", text: "Увидел сущ + V3 или сущ + -ing, не спеши считать это сказуемым. Дочитай: если дальше появляется еще один глагол, он и есть главный. Скелет: The model (trained on synthetic data) outperformed the baseline." },
      { label: "Как отличить от Past Simple", text: "У Past Simple после глагола идет объект или точка: The team trained the model. У сокращения после V3 идет хвост-обстоятельство (on X, by Y, last week), а потом настоящее сказуемое." },
      { label: "Ловушка", text: "Слово by после V3 почти всегда выдает сокращение: the startup funded by Sequoia. И помни: candidates interviewed last week это кого интервьюировали, не кто." },
    ],
    examples: [
      { en: "Data collected without consent can't be used.", ru: "= data that was collected. Сказуемое: can't be used." },
      { en: "Anyone wanting access should email the admin.", ru: "= anyone who wants access." },
    ],
    murphy: "Relative clauses; -ing and -ed clauses",
  },
  modal: {
    lead: "Modal + have + V3 это всегда взгляд в прошлое: оценка, догадка или сожаление о том, что случилось или не случилось. Не путать с теми же модальными в настоящем.",
    blocks: [
      { label: "Шкала уверенности", text: "must have done: наверняка было, вывод. can't have done: наверняка не было. may/might have done: возможно было, версия." },
      { label: "Несделанное", text: "could have done: мог, но не сделал, упущенная возможность. should have done: надо было, но не сделал, упрек или сожаление. shouldn't have done: сделал зря." },
      { label: "Тонкая пара", text: "needn't have done: сделал, хотя было не нужно. didn't need to do: чаще значит, что и не делал." },
      { label: "Ловушка", text: "must have это не обязанность. Обязанность в прошлом звучит как had to: We had to pivot. А must have pivoted значит: видимо, они пивотнулись." },
    ],
    examples: [
      { en: "He must have skipped the warm-up; his form was off.", ru: "Дедукция по косвенному признаку." },
      { en: "We could have raised at a higher valuation.", ru: "Могли, но не подняли." },
    ],
    murphy: "must have / can't have; should have; could have",
  },
};

const STORAGE_KEY = "eng-grammar-trainer-v1";
const MIX_SIZE = 12;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function loadPersisted() {
  try {
    if (typeof window === "undefined" || !window.storage) return null;
    const r = await window.storage.get(STORAGE_KEY);
    return r && r.value ? JSON.parse(r.value) : null;
  } catch {
    return null;
  }
}

async function savePersisted(state) {
  try {
    if (typeof window === "undefined" || !window.storage) return;
    await window.storage.set(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // тихий фолбэк: сессия живет в памяти
  }
}

async function clearPersisted() {
  try {
    if (typeof window === "undefined" || !window.storage) return;
    await window.storage.delete(STORAGE_KEY);
  } catch {}
}

const qById = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
const topicById = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

const EMPTY = { stats: {}, mistakes: [] };

export default function GrammarTrainer() {
  const [loaded, setLoaded] = useState(false);
  const [persisted, setPersisted] = useState(EMPTY);
  const [screen, setScreen] = useState("home"); // home | quiz | done
  const [mode, setMode] = useState(null); // topicId | "mix" | "mistakes"
  const [queue, setQueue] = useState([]);
  const [idx, setIdx] = useState(0);
  const [order, setOrder] = useState([]); // порядок показа вариантов
  const [picked, setPicked] = useState(null);
  const [session, setSession] = useState({ c: 0, t: 0 });
  const [retried, setRetried] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [theoryTopic, setTheoryTopic] = useState(null);
  const [returnTo, setReturnTo] = useState("home");

  function openTheory(topicId, from) {
    setTheoryTopic(topicId);
    setReturnTo(from);
    setScreen("theory");
  }

  useEffect(() => {
    let alive = true;
    loadPersisted().then((p) => {
      if (!alive) return;
      if (p && typeof p === "object") {
        setPersisted({
          stats: p.stats && typeof p.stats === "object" ? p.stats : {},
          mistakes: Array.isArray(p.mistakes) ? p.mistakes : [],
        });
      }
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const currentId = queue[idx];
  const current = currentId ? qById[currentId] : null;

  useEffect(() => {
    if (current) {
      setOrder(shuffle(current.options.map((_, i) => i)));
      setPicked(null);
    }
  }, [currentId]);

  function start(m) {
    let ids;
    if (m === "mix") {
      ids = shuffle(QUESTIONS.map((q) => q.id)).slice(0, MIX_SIZE);
    } else if (m === "mistakes") {
      ids = shuffle(persisted.mistakes.filter((id) => qById[id]));
      if (ids.length === 0) return;
    } else {
      ids = shuffle(QUESTIONS.filter((q) => q.topic === m).map((q) => q.id));
    }
    setMode(m);
    setQueue(ids);
    setIdx(0);
    setSession({ c: 0, t: 0 });
    setRetried({});
    setScreen("quiz");
  }

  function answer(displayIdx) {
    if (picked !== null || !current) return;
    const originalIdx = order[displayIdx];
    const correct = originalIdx === 0;
    setPicked(displayIdx);
    setSession((s) => ({ c: s.c + (correct ? 1 : 0), t: s.t + 1 }));

    const next = {
      stats: { ...persisted.stats },
      mistakes: [...persisted.mistakes],
    };
    const st = next.stats[current.topic] || { c: 0, t: 0 };
    next.stats[current.topic] = { c: st.c + (correct ? 1 : 0), t: st.t + 1 };

    if (correct) {
      if (mode === "mistakes") {
        next.mistakes = next.mistakes.filter((id) => id !== current.id);
      }
    } else {
      if (!next.mistakes.includes(current.id)) next.mistakes.push(current.id);
      if (mode !== "mistakes" && !retried[current.id]) {
        setRetried((r) => ({ ...r, [current.id]: true }));
        setQueue((q) => [...q, current.id]);
      }
    }
    setPersisted(next);
    savePersisted(next);
  }

  function next() {
    if (idx + 1 >= queue.length) {
      setScreen("done");
    } else {
      setIdx(idx + 1);
    }
  }

  function resetProgress() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setPersisted(EMPTY);
    clearPersisted();
    setConfirmReset(false);
  }

  const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" };
  const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: PAPER, color: GRAPHITE }}>
        <span className="text-xs uppercase tracking-widest" style={mono}>Загрузка</span>
      </div>
    );
  }

  // ---------- HOME ----------
  if (screen === "home") {
    const mistakesCount = persisted.mistakes.length;
    return (
      <div className="min-h-screen" style={{ background: PAPER, color: INK }}>
        <div className="max-w-xl mx-auto px-4 py-10 sm:py-14">
          <p className="text-xs uppercase tracking-widest mb-3" style={{ ...mono, color: PEN }}>
            Recognition drill
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-2" style={serif}>
            Грамматика на узнавание
          </h1>
          <p className="text-sm leading-relaxed mb-8" style={{ color: GRAPHITE }}>
            Вопросы не про формы, а про смысл: что произошло раньше, случилось ли это вообще, где главный глагол. Темы соответствуют неделям грамматического трека.
          </p>

          <div className="space-y-2 mb-6">
            {TOPICS.map((t) => {
              const st = persisted.stats[t.id];
              const acc = st && st.t > 0 ? Math.round((st.c / st.t) * 100) : null;
              return (
                <div key={t.id} className="rounded-lg border flex items-stretch overflow-hidden" style={{ background: CARD, borderColor: LINE }}>
                  <button
                    onClick={() => start(t.id)}
                    className="flex-1 text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors focus:outline-none focus:ring-2"
                  >
                    <span>
                      <span className="block font-semibold text-sm sm:text-base">{t.title}</span>
                      <span className="block text-xs mt-0.5 uppercase tracking-wide" style={{ ...mono, color: GRAPHITE }}>
                        {t.week}
                      </span>
                    </span>
                    <span className="text-sm shrink-0" style={{ ...mono, color: acc === null ? GRAPHITE : acc >= 85 ? GREEN : acc >= 60 ? INK : RED }}>
                      {acc === null ? "·" : acc + "%"}
                    </span>
                  </button>
                  <button
                    onClick={() => openTheory(t.id, "home")}
                    className="px-3 text-xs uppercase tracking-wide border-l transition-colors focus:outline-none focus:ring-2"
                    style={{ ...mono, color: PEN, borderColor: LINE }}
                    aria-label={"Теория: " + t.title}
                  >
                    Теория
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mb-10">
            <button
              onClick={() => start("mix")}
              className="flex-1 px-4 py-3 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 focus:outline-none focus:ring-2"
              style={{ background: PEN }}
            >
              Микс: {MIX_SIZE} случайных вопросов
            </button>
            <button
              onClick={() => start("mistakes")}
              disabled={mistakesCount === 0}
              className="flex-1 px-4 py-3 rounded-lg text-sm font-semibold border transition-colors focus:outline-none focus:ring-2"
              style={{
                background: CARD,
                borderColor: mistakesCount === 0 ? LINE : RED,
                color: mistakesCount === 0 ? GRAPHITE : RED,
                opacity: mistakesCount === 0 ? 0.6 : 1,
                cursor: mistakesCount === 0 ? "not-allowed" : "pointer",
              }}
            >
              Работа над ошибками{mistakesCount > 0 ? ": " + mistakesCount : ""}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs" style={{ ...mono, color: GRAPHITE }}>
            <span className="uppercase tracking-wide">Прогресс сохраняется автоматически</span>
            <button
              onClick={resetProgress}
              onBlur={() => setConfirmReset(false)}
              className="underline underline-offset-2 focus:outline-none"
              style={{ color: confirmReset ? RED : GRAPHITE }}
            >
              {confirmReset ? "Точно сбросить?" : "Сбросить прогресс"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- DONE ----------
  if (screen === "done") {
    const pct = session.t > 0 ? Math.round((session.c / session.t) * 100) : 0;
    const verdict =
      pct >= 85
        ? "Тема под контролем. Бери следующую."
        : pct >= 60
        ? "Рабочая зона. Прогони ошибки и соответствующий юнит Murphy."
        : "Сначала юнит в Murphy, потом сюда.";
    const modeTitle = mode === "mix" ? "Микс" : mode === "mistakes" ? "Работа над ошибками" : topicById[mode]?.title;
    return (
      <div className="min-h-screen" style={{ background: PAPER, color: INK }}>
        <div className="max-w-xl mx-auto px-4 py-14">
          <p className="text-xs uppercase tracking-widest mb-3" style={{ ...mono, color: GRAPHITE }}>
            {modeTitle}: итог
          </p>
          <div className="text-6xl font-bold mb-2" style={{ ...mono, color: pct >= 60 ? INK : RED }}>
            {pct}%
          </div>
          <p className="text-sm mb-1" style={{ ...mono, color: GRAPHITE }}>
            {session.c} из {session.t} верно
          </p>
          <p className="text-base leading-relaxed mt-4 mb-10">{verdict}</p>
          <div className="flex gap-2">
            <button
              onClick={() => start(mode)}
              disabled={mode === "mistakes" && persisted.mistakes.length === 0}
              className="px-5 py-3 rounded-lg text-sm font-semibold text-white focus:outline-none focus:ring-2"
              style={{ background: PEN, opacity: mode === "mistakes" && persisted.mistakes.length === 0 ? 0.5 : 1 }}
            >
              Еще раз
            </button>
            <button
              onClick={() => setScreen("home")}
              className="px-5 py-3 rounded-lg text-sm font-semibold border focus:outline-none focus:ring-2"
              style={{ background: CARD, borderColor: LINE }}
            >
              К темам
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- THEORY ----------
  if (screen === "theory" && theoryTopic) {
    const t = topicById[theoryTopic];
    const th = THEORY[theoryTopic];
    if (!t || !th) {
      setScreen("home");
      return null;
    }
    return (
      <div className="min-h-screen" style={{ background: PAPER, color: INK }}>
        <div className="max-w-xl mx-auto px-4 py-8 sm:py-12">
          <div className="flex items-center justify-between mb-6 text-xs uppercase tracking-wide" style={{ ...mono, color: GRAPHITE }}>
            <button onClick={() => setScreen(returnTo)} className="underline underline-offset-2 focus:outline-none">
              {returnTo === "quiz" ? "Назад к вопросу" : "К темам"}
            </button>
            <span>{t.week}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={serif}>{t.title}</h2>
          <p className="text-sm leading-relaxed mb-6">{th.lead}</p>

          <div className="space-y-3 mb-3">
            {th.blocks.map((b, i) => (
              <div key={i} className="rounded-xl border p-4 sm:p-5" style={{ background: CARD, borderColor: LINE }}>
                <p className="text-xs uppercase tracking-widest mb-2" style={{ ...mono, color: PEN }}>{b.label}</p>
                <p className="text-sm leading-relaxed">{b.text}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border p-4 sm:p-5 mb-5" style={{ background: CARD, borderColor: LINE }}>
            <p className="text-xs uppercase tracking-widest mb-3" style={{ ...mono, color: PEN }}>Примеры</p>
            <div className="space-y-3">
              {th.examples.map((ex, i) => (
                <div key={i}>
                  <p className="text-base leading-relaxed" style={serif}>{ex.en}</p>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: GRAPHITE }}>{ex.ru}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs leading-relaxed mb-6" style={{ ...mono, color: GRAPHITE }}>
            Полная проработка с упражнениями: Murphy, English Grammar in Use. Ищи в оглавлении: {th.murphy}. Номера юнитов различаются между изданиями.
          </p>

          <button
            onClick={() => (returnTo === "quiz" ? setScreen("quiz") : start(theoryTopic))}
            className="w-full px-4 py-3 rounded-lg text-sm font-semibold text-white focus:outline-none focus:ring-2"
            style={{ background: PEN }}
          >
            {returnTo === "quiz" ? "Вернуться к вопросу" : "К вопросам темы"}
          </button>
        </div>
      </div>
    );
  }

  // ---------- QUIZ ----------
  if (!current) {
    setScreen("home");
    return null;
  }
  const topic = topicById[current.topic];
  const answered = picked !== null;
  const pickedCorrect = answered && order[picked] === 0;

  return (
    <div className="min-h-screen" style={{ background: PAPER, color: INK }}>
      <div className="max-w-xl mx-auto px-4 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-6 text-xs uppercase tracking-wide" style={{ ...mono, color: GRAPHITE }}>
          <span className="flex items-center gap-3">
            <button onClick={() => setScreen("home")} className="underline underline-offset-2 focus:outline-none">
              К темам
            </button>
            <button onClick={() => openTheory(current.topic, "quiz")} className="underline underline-offset-2 focus:outline-none" style={{ color: PEN }}>
              Теория
            </button>
          </span>
          <span>
            {topic.title} · {String(idx + 1).padStart(2, "0")}/{String(queue.length).padStart(2, "0")}
          </span>
        </div>

        <div className="rounded-xl border p-5 sm:p-7 mb-4" style={{ background: CARD, borderColor: LINE }}>
          <p className="text-xl sm:text-2xl leading-relaxed mb-5" style={serif}>
            {current.sentence}
          </p>
          <p className="text-sm font-semibold mb-4" style={{ color: GRAPHITE }}>
            {current.q}
          </p>

          <div className="space-y-2">
            {order.map((origIdx, displayIdx) => {
              const isCorrectOption = origIdx === 0;
              const isPicked = picked === displayIdx;
              let borderColor = LINE;
              let bg = CARD;
              let color = INK;
              if (answered) {
                if (isCorrectOption) {
                  borderColor = GREEN;
                  color = GREEN;
                } else if (isPicked) {
                  borderColor = RED;
                  color = RED;
                } else {
                  color = GRAPHITE;
                }
              }
              return (
                <button
                  key={displayIdx}
                  onClick={() => answer(displayIdx)}
                  disabled={answered}
                  className="w-full text-left px-4 py-3 rounded-lg border text-sm sm:text-base leading-snug transition-colors focus:outline-none focus:ring-2"
                  style={{
                    background: bg,
                    borderColor,
                    color,
                    cursor: answered ? "default" : "pointer",
                    fontWeight: answered && isCorrectOption ? 600 : 400,
                  }}
                >
                  {current.options[origIdx]}
                </button>
              );
            })}
          </div>
        </div>

        {answered && (
          <div
            className="rounded-xl border p-5 sm:p-6 mb-4 relative"
            style={{ background: CARD, borderColor: pickedCorrect ? GREEN : RED, borderLeftWidth: "4px" }}
          >
            <span
              className="inline-block text-xs font-bold uppercase tracking-widest border-2 rounded px-2 py-1 mb-3"
              style={{
                ...mono,
                color: pickedCorrect ? GREEN : RED,
                borderColor: pickedCorrect ? GREEN : RED,
                transform: "rotate(-4deg)",
              }}
            >
              {pickedCorrect ? "Верно" : "Мимо"}
            </span>
            <p className="text-sm leading-relaxed">{current.expl}</p>
            {!pickedCorrect && (
              <button
                onClick={() => openTheory(current.topic, "quiz")}
                className="text-xs uppercase tracking-wide underline underline-offset-2 mt-3 block focus:outline-none"
                style={{ ...mono, color: PEN }}
              >
                Открыть теорию темы
              </button>
            )}
            {!pickedCorrect && mode !== "mistakes" && (
              <p className="text-xs mt-3 uppercase tracking-wide" style={{ ...mono, color: GRAPHITE }}>
                Вопрос вернется в конце сессии и попал в работу над ошибками
              </p>
            )}
          </div>
        )}

        {answered && (
          <button
            onClick={next}
            className="w-full px-4 py-3 rounded-lg text-sm font-semibold text-white focus:outline-none focus:ring-2"
            style={{ background: PEN }}
          >
            {idx + 1 >= queue.length ? "Завершить" : "Дальше"}
          </button>
        )}
      </div>
    </div>
  );
}
