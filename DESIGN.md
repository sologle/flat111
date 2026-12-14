---
name: Квартира 111
description: Трёхмерная прогулка от входной двери до любой комнаты.
colors:
  accent: '#fae3ac'
  position: '#357061'
  focus: '#ecae56'
  ink: '#252722'
  paper: '#fffdf6'
  panel: 'rgba(30, 30, 26, 0.88)'
  room: '#272722e8'
typography:
  title:
    fontFamily: "'Trebuchet MS', Arial, sans-serif"
    fontSize: '21px'
    fontWeight: 700
    letterSpacing: '-0.03em'
  body:
    fontFamily: "'Trebuchet MS', Arial, sans-serif"
    fontSize: '16px'
    lineHeight: 1.45
  action:
    fontFamily: "'Trebuchet MS', Arial, sans-serif"
    fontSize: '17px'
    fontWeight: 600
    letterSpacing: '-0.012em'
  label:
    fontFamily: "'Trebuchet MS', Arial, sans-serif"
    fontSize: '15px'
    fontWeight: 600
    letterSpacing: '-0.012em'
rounded:
  dialog: '21px'
  button: '26px'
  panel: '34px'
  action: '40px'
spacing:
  panel: '4px'
  icon: '10px'
  dialog: '24px'
components:
  enter:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.action}'
    rounded: '{rounded.action}'
    padding: '0 27px 0 30px'
  back:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
    typography: '{typography.label}'
    rounded: '{rounded.action}'
    padding: '0 27px 0 30px'
  navigation:
    backgroundColor: '{colors.panel}'
    textColor: '{colors.paper}'
    typography: '{typography.label}'
    rounded: '{rounded.panel}'
    padding: '{spacing.panel}'
  room:
    backgroundColor: '{colors.room}'
    textColor: '{colors.paper}'
    rounded: '{rounded.button}'
    padding: '5px 13px'
  room-current:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.ink}'
    rounded: '{rounded.button}'
    padding: '5px 13px'
  dialog:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.dialog}'
    padding: '{spacing.dialog}'
---

# Design System: Квартира 111

## Overview

**Creative North Star: «С порога»**

Квартира занимает весь экран. На площадке взгляд ведут свет бра, тёплая фактура ореха и рельефные цифры 111 на двери.

Во время прогулки управление остаётся по краям. На плане та же модель видна сверху, поэтому знакомая мебель помогает узнать комнаты.

**Key Characteristics**

- Один светлый вход по центру внизу.
- Компактные тёмные панели поверх интерьера.
- Названия комнат прямо на плане.

## Colors

Тёплые оттенки интерфейса повторяют цвет света и металла на двери.

- **Основной акцент.** Светлое золото выделяет текущую комнату, включённый свет и действие под указателем.
- **Ориентиры.** Зелёная точка с белой обводкой показывает положение человека. Янтарная рамка показывает фокус клавиатуры.
- **Нейтральные цвета.** Молочный фон и тёмный текст обозначают вход и окна справки. На полупрозрачных угольных панелях и метках комнат текст светлый.

## Typography

Основной шрифт Trebuchet MS с заменой на Arial и шрифт без засечек. Цифры одинаковой ширины помогают сравнивать площади.

Заголовок окна крупнее названия комнаты (21 и 18 px). Подписи на плане меняются от 11 до 15 px в зависимости от ширины экрана.

## Layout

Название находится слева вверху, навигация справа вверху, управление светом и предметами справа внизу. Поля растут вместе с шириной окна (3vw, от 16 до 42 px). Сверху и снизу учитываются системные отступы.

- При управлении пальцем или ширине до 760 px слева внизу появляется круг движения. Нижняя панель оставляет только значки.
- При ширине до 620 px скрываются площадь, подпись «План» и кнопка полноэкранного режима.
- При высоте до 500 px поля уменьшаются до 10 px, круг движения до 94 px.

## Elevation & Depth

На площадке края кадра мягко затемнены. Рассеянная тень отделяет кнопки входа и возврата от пола и плана. На плане затемнение краёв исчезает.

## Shapes

Кнопки и панели имеют скруглённые торцы. Значки нарисованы линиями с круглыми концами. В окне справки тонкие линии разделяют действия.

## Components

- **Вход.** При наведении стрелка сдвигается на 5 px. Дверь открывается, камера непрерывно проходит в прихожую за 2,95 с. При системном ограничении движения переход мгновенный.
- **Навигация.** Кнопки на панели занимают минимум 46 × 46 px. При наведении фон светлеет. При нажатии кнопка слегка сжимается.
- **План.** Выбор комнаты или её названия переносит человека внутрь. Возврат сохраняет прежнюю точку обзора. Метка положения видна при переходе из прогулки.
- **Справка и предметы.** Светлое окно сохраняет заголовок и кнопку закрытия при прокрутке.

## Do's and Don'ts

- **Да.** Оставляйте центр кадра свободным для обзора и выбора предметов.
- **Да.** Сохраняйте доступные названия кнопок, когда видны только значки.
- **Нет.** Не перекрывайте номер двери и ручку подсказками.
- **Нет.** Не показывайте положение человека в комнате, пока он на площадке.
